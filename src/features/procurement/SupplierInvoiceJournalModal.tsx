import { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpenCheck, RefreshCw, ShieldAlert } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import { createAccountingApi, type FiscalPeriod, type LedgerAccount } from "../accounts/providers/accounting-api";
import { createProcurementApi, type SupplierInvoice } from "./providers/procurement-api";

type Props = { invoice: SupplierInvoice; onClose: () => void; onCreated: () => void };
const key = () => globalThis.crypto?.randomUUID?.() ?? `ap-journal-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const today = () => new Date().toISOString().slice(0, 10);

export function SupplierInvoiceJournalModal({ invoice, onClose, onCreated }: Props) {
  const auth = useAuth();
  const organizationId = auth.selectedOrganization?.organizationId ?? "";
  const branchId = auth.selectedBranch?.branchId ?? "";
  const accountingApi = useMemo(() => organizationId && branchId
    ? createAccountingApi({ organizationId, branchId }) : null, [organizationId, branchId]);
  const procurementApi = useMemo(() => organizationId && branchId
    ? createProcurementApi({ organizationId, branchId }) : null, [organizationId, branchId]);
  const [accounts, setAccounts] = useState<LedgerAccount[]>([]);
  const [periods, setPeriods] = useState<FiscalPeriod[]>([]);
  const [periodId, setPeriodId] = useState("");
  const [journalNumber, setJournalNumber] = useState("");
  const [journalDate, setJournalDate] = useState(invoice.invoiceDate || today());
  const [payableAccountId, setPayableAccountId] = useState("");
  const [debitAccounts, setDebitAccounts] = useState<Record<string, string>>({});
  const [taxAccounts, setTaxAccounts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!accountingApi) { setLoading(false); setError("Select an authorized branch."); return; }
    setLoading(true); setError("");
    try {
      const [a, p] = await Promise.all([accountingApi.listAccounts(signal), accountingApi.listPeriods(signal)]);
      if (!signal?.aborted) {
        const active = a.filter(x => x.isActive);
        const open = p.filter(x => x.statusCode === "OPEN");
        setAccounts(active); setPeriods(open);
        setPeriodId(current => current || open[0]?.id || "");
        setPayableAccountId(current => current || active.find(x => x.accountTypeCode === "LIABILITY")?.id || "");
        setDebitAccounts(current => {
          const next = { ...current };
          for (const line of invoice.lines) if (!next[line.id])
            next[line.id] = active.find(x => x.accountTypeCode === "EXPENSE" || x.accountTypeCode === "ASSET")?.id ?? "";
          return next;
        });
        setTaxAccounts(current => {
          const next = { ...current };
          for (const line of invoice.lines) if (line.taxAmount > 0 && !next[line.id])
            next[line.id] = active.find(x => x.accountTypeCode === "ASSET")?.id ?? "";
          return next;
        });
      }
    } catch (cause) { if (!signal?.aborted) setError(cause instanceof Error ? cause.message : "Accounting mappings could not be loaded."); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [accountingApi, invoice.lines]);

  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  const payableAccounts = accounts.filter(x => x.accountTypeCode === "LIABILITY" && x.normalBalanceCode === "CREDIT");
  const debitChoices = accounts.filter(x => x.accountTypeCode === "ASSET" || x.accountTypeCode === "EXPENSE");
  const canSubmit = !!periodId && !!journalNumber.trim() && !!payableAccountId &&
    invoice.lines.every(line => !!debitAccounts[line.id] && (line.taxAmount <= 0 || !!taxAccounts[line.id]));

  const submit = async () => {
    if (!procurementApi || !canSubmit) return;
    setBusy(true); setError("");
    try {
      await procurementApi.createSupplierInvoiceJournal(invoice.id, {
        fiscalPeriodId: periodId, journalNumber: journalNumber.trim(), journalDate,
        payableLedgerAccountId: payableAccountId,
        lines: invoice.lines.map(line => ({
          invoiceLineId: line.id, debitLedgerAccountId: debitAccounts[line.id],
          taxLedgerAccountId: line.taxAmount > 0 ? taxAccounts[line.id] : null,
        })),
      }, key());
      onCreated();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Journal handoff failed."); }
    finally { setBusy(false); }
  };

  return <div className="enterprise-backdrop"><section className="enterprise-modal ap-journal-modal" role="dialog" aria-modal="true" aria-labelledby="ap-journal-title">
    <header><div><span className="enterprise-kicker">ACCOUNTING HANDOFF</span><h2 id="ap-journal-title">Create draft journal</h2><p>{invoice.invoiceNumber} · {invoice.currencyCode} {invoice.invoiceTotal.toFixed(2)}</p></div><button onClick={onClose}>×</button></header>
    <div className="enterprise-safety" role="note"><ShieldAlert size={15}/><span>Account choices are explicit. This creates a draft journal only; it does not post or pay the invoice, and it does not infer tax treatment.</span></div>
    {error && <div className="enterprise-safety" role="alert">{error}<button onClick={() => void load() }><RefreshCw size={14}/> Retry</button></div>}
    {loading ? <p className="enterprise-empty">Loading branch ledger accounts and open periods…</p> : <>
      <label>Open fiscal period<select value={periodId} onChange={e => setPeriodId(e.target.value)}>{periods.map(p => <option key={p.id} value={p.id}>{p.periodCode} · {p.startsOn} – {p.endsOn}</option>)}</select></label>
      <div className="proc-form-grid"><label>Journal number<input value={journalNumber} onChange={e => setJournalNumber(e.target.value)}/></label><label>Journal date<input type="date" value={journalDate} onChange={e => setJournalDate(e.target.value)}/></label></div>
      <label>Accounts payable credit account<select value={payableAccountId} onChange={e => setPayableAccountId(e.target.value)}><option value="">Select liability account</option>{payableAccounts.map(a => <option key={a.id} value={a.id}>{a.code} · {a.name}</option>)}</select></label>
      <div className="ap-journal-lines"><b>Invoice line debit mappings</b>{invoice.lines.map(line => <article key={line.id}>
        <div><b>{line.description}</b><small>{line.quantity} {line.unitCode} × {line.unitPrice.toFixed(2)} · subtotal {line.lineSubtotal.toFixed(2)} · tax {line.taxAmount.toFixed(2)}</small></div>
        <label>Expense / inventory debit<select value={debitAccounts[line.id] ?? ""} onChange={e => setDebitAccounts(x => ({ ...x, [line.id]: e.target.value }))}><option value="">Select account</option>{debitChoices.map(a => <option key={a.id} value={a.id}>{a.code} · {a.name}</option>)}</select></label>
        {line.taxAmount > 0 && <label>Tax debit account<select value={taxAccounts[line.id] ?? ""} onChange={e => setTaxAccounts(x => ({ ...x, [line.id]: e.target.value }))}><option value="">Select tax account</option>{debitChoices.map(a => <option key={a.id} value={a.id}>{a.code} · {a.name}</option>)}</select></label>}
      </article>)}</div>
    </>}
    <footer><button onClick={onClose}>Cancel</button><button disabled={busy || loading || !canSubmit || !periods.length || !payableAccounts.length} onClick={() => void submit()}><BookOpenCheck size={14}/> Create draft journal</button></footer>
  </section></div>;
}
