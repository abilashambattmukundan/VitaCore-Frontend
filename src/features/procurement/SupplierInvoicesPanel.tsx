import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, FilePlus2, RefreshCw, ShieldAlert } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import { createProcurementApi, type PurchaseOrder, type SupplierInvoice } from "./providers/procurement-api";
import { SupplierInvoiceJournalModal } from "./SupplierInvoiceJournalModal";

const today = () => new Date().toISOString().slice(0, 10);
const idempotencyKey = () => globalThis.crypto?.randomUUID?.() ?? `invoice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const money = (value: number, currency: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
type InvoiceLineDraft = { purchaseOrderLineId: string; description: string; quantity: string; unitPrice: string; taxAmount: string };
const blankLine = (purchaseOrderLineId = ""): InvoiceLineDraft => ({ purchaseOrderLineId, description: "", quantity: "1", unitPrice: "0.00", taxAmount: "0.00" });

export function SupplierInvoicesPanel() {
  const auth = useAuth();
  const organizationId = auth.selectedOrganization?.organizationId ?? "";
  const branchId = auth.selectedBranch?.branchId ?? "";
  const permissions = auth.selectedOrganization?.permissions ?? [];
  const identityId = auth.identity?.identityId ?? "";
  const canRead = ["PROCUREMENT.READ", "PROCUREMENT.MANAGE", "SUPPLIER_INVOICE.READ", "SUPPLIER_INVOICE.CAPTURE", "SUPPLIER_INVOICE.MATCH", "SUPPLIER_INVOICE.APPROVE"].some(x => permissions.includes(x));
  const canCapture = permissions.includes("SUPPLIER_INVOICE.CAPTURE");
  const canMatch = permissions.includes("SUPPLIER_INVOICE.MATCH");
  const canApprove = permissions.includes("SUPPLIER_INVOICE.APPROVE") && permissions.includes("PROCUREMENT.READ");
  const canJournal = permissions.includes("SUPPLIER_INVOICE.JOURNAL_HANDOFF") && permissions.includes("JOURNAL.CREATE") && permissions.includes("ACCOUNT.READ");
  const api = useMemo(() => organizationId && branchId ? createProcurementApi({ organizationId, branchId }) : null, [organizationId, branchId]);
  const [invoices, setInvoices] = useState<SupplierInvoice[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);
  const [journalTarget, setJournalTarget] = useState<SupplierInvoice | null>(null);
  const [orderId, setOrderId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(today());
  const [dueDate, setDueDate] = useState(today());
  const [currency, setCurrency] = useState("");
  const [draftLines, setDraftLines] = useState<InvoiceLineDraft[]>([blankLine()]);
  const [approvalReasons, setApprovalReasons] = useState<Record<string, string>>({});

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!api || !canRead) { setLoading(false); setError("Select an authorized organization and branch with accounts payable access."); return; }
    setLoading(true); setError("");
    try {
      const [i, p] = await Promise.all([api.listSupplierInvoices(signal), api.listPurchaseOrders(signal)]);
      if (!signal?.aborted) { setInvoices(i); setOrders(p); }
    } catch (cause) {
      if (!signal?.aborted) setError(cause instanceof Error ? cause.message : "Supplier invoices could not be loaded.");
    } finally { if (!signal?.aborted) setLoading(false); }
  }, [api, canRead]);

  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  const selectedOrder = orders.find(x => x.id === orderId);
  const openOrders = orders.filter(x => ["ISSUED", "PARTIALLY_RECEIVED", "RECEIVED"].includes(x.statusCode));
  const updateDraftLine = (index: number, patch: Partial<InvoiceLineDraft>) =>
    setDraftLines(current => current.map((line, i) => i === index ? { ...line, ...patch } : line));
  const addDraftLine = () => {
    const used = new Set(draftLines.map(x => x.purchaseOrderLineId));
    const next = selectedOrder?.lines.find(x => !used.has(x.id));
    if (next) setDraftLines(current => [...current, blankLine(next.id)]);
  };
  const submit = async () => {
    if (!api || !selectedOrder || !invoiceNumber.trim() || !/^[A-Z]{3}$/.test(currency.trim().toUpperCase()) || draftLines.length < 1) return;
    const lineInputs = draftLines.map(line => {
      const poLine = selectedOrder.lines.find(x => x.id === line.purchaseOrderLineId);
      return { poLine, input: { purchaseOrderLineId: line.purchaseOrderLineId,
        description: line.description.trim() || poLine?.itemDescription || "",
        quantity: Number(line.quantity), unitCode: poLine?.unitCode ?? "",
        unitPrice: Number(line.unitPrice), taxAmount: Number(line.taxAmount) } };
    });
    if (lineInputs.some(x => !x.poLine || !x.input.description || x.input.quantity <= 0 ||
      !Number.isFinite(x.input.quantity) || x.input.unitPrice < 0 || !Number.isFinite(x.input.unitPrice) ||
      x.input.taxAmount < 0 || !Number.isFinite(x.input.taxAmount)) ||
      new Set(lineInputs.map(x => x.input.purchaseOrderLineId)).size !== lineInputs.length) return;
    const input = { lines: lineInputs.map(x => x.input) };
    setBusy(true); setError(""); setNotice("");
    try {
      if (editingInvoiceId) await api.replaceSupplierInvoiceLines(editingInvoiceId, input);
      else await api.createSupplierInvoice({ purchaseOrderId: selectedOrder.id, invoiceNumber: invoiceNumber.trim(),
        invoiceDate, dueDate, currencyCode: currency.trim().toUpperCase(), ...input }, idempotencyKey());
      setShowForm(false); setEditingInvoiceId(null); setInvoiceNumber(""); setDraftLines([blankLine()]); await load();
      setNotice(editingInvoiceId ? "Invoice corrected and returned to draft for a fresh match." : "Invoice captured. It must pass three-way matching before approval.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Invoice capture failed."); }
    finally { setBusy(false); }
  };

  const matchInvoice = async (invoice: SupplierInvoice) => {
    if (!api) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await api.matchSupplierInvoice(invoice.id);
      await load();
      setNotice(result.hasExceptions
        ? result.exceptions.map(x => x.message).join(" ")
        : result.message);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Invoice matching failed."); }
    finally { setBusy(false); }
  };

  const revise = (invoice: SupplierInvoice) => {
    const order = orders.find(x => x.id === invoice.purchaseOrderId);
    if (!order || !invoice.lines.length) return;
    setEditingInvoiceId(invoice.id); setOrderId(order.id);
    setDraftLines(invoice.lines.map(line => ({ purchaseOrderLineId: line.purchaseOrderLineId,
      description: line.description, quantity: String(line.quantity), unitPrice: String(line.unitPrice), taxAmount: String(line.taxAmount) })));
    setInvoiceNumber(invoice.invoiceNumber); setInvoiceDate(invoice.invoiceDate); setDueDate(invoice.dueDate);
    setCurrency(invoice.currencyCode); setShowForm(true);
  };

  const run = async (action: () => Promise<unknown>, message: string) => {
    setBusy(true); setError(""); setNotice("");
    try { await action(); await load(); setNotice(message); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Invoice action failed."); }
    finally { setBusy(false); }
  };

  return <section className="enterprise-panel supplier-invoices">
    <header><div><span className="enterprise-kicker">ACCOUNTS PAYABLE · STAGE 6C</span><h2>Supplier invoices</h2><p>Capture supplier invoices, match them to purchase orders and accepted receipts, then route them for independent approval.</p></div>
      {canCapture && <button disabled={!openOrders.length || busy} onClick={() => { setEditingInvoiceId(null); setOrderId(openOrders[0]?.id ?? ""); setCurrency(openOrders[0]?.currencyCode ?? ""); setDraftLines([blankLine(openOrders[0]?.lines[0]?.id ?? "")]); setShowForm(true); }}><FilePlus2 size={14}/> Capture invoice</button>}
    </header>
    <div className="enterprise-safety" role="note"><ShieldAlert size={16}/><span>Invoice matching is not payment processing. No bank transfer, tax interpretation, inventory posting or automatic journal posting is performed.</span></div>
    {error && <div className="enterprise-safety" role="alert">{error}<button onClick={() => void load()}><RefreshCw size={14}/> Retry</button></div>}
    {notice && <div className="enterprise-safety"><CheckCircle2 size={16}/><span>{notice}</span></div>}
    {loading ? <p className="enterprise-empty">Loading supplier invoices…</p> : <div className="enterprise-table-wrap"><table className="enterprise-table"><thead><tr><th>Invoice</th><th>Supplier</th><th>PO</th><th>Date</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {invoices.map(invoice => <tr key={invoice.id}><td><b>{invoice.invoiceNumber}</b></td><td>{invoice.vendorName ?? invoice.vendorId}</td><td>{orders.find(x => x.id === invoice.purchaseOrderId)?.purchaseOrderNumber ?? invoice.purchaseOrderId}</td><td>{invoice.invoiceDate}</td><td>{money(invoice.invoiceTotal, invoice.currencyCode)}</td><td><span className="enterprise-state">{invoice.statusCode}</span></td><td><div className="proc-actions">
        {invoice.statusCode === "EXCEPTION" && invoice.lines.length > 0 && canCapture && invoice.createdByIdentityId === identityId && <button disabled={busy} onClick={() => revise(invoice)}>Revise</button>}
        {["DRAFT", "EXCEPTION"].includes(invoice.statusCode) && canMatch && <button disabled={busy} onClick={() => void (async () => {
          setBusy(true); setError(""); setNotice("");
          try {
            const result = await api!.matchSupplierInvoice(invoice.id);
            await load();
            if (result.hasExceptions) setError(result.message);
            else setNotice("Three-way match passed.");
          } catch (cause) { setError(cause instanceof Error ? cause.message : "Invoice matching failed."); }
          finally { setBusy(false); }
        })()}>Run match</button>}
        {invoice.statusCode === "APPROVED" && canJournal && <button disabled={busy} onClick={() => setJournalTarget(invoice)}>Create journal</button>}
        {invoice.statusCode === "JOURNAL_READY" && invoice.journalEntryId && <span className="enterprise-state">Journal {invoice.journalEntryId.slice(0,8)}</span>}
        {invoice.statusCode === "MATCHED" && canApprove && invoice.createdByIdentityId !== identityId && invoice.matchedByIdentityId !== identityId && <><input aria-label={"Approval reason " + invoice.id} placeholder="Approval reason" value={approvalReasons[invoice.id] ?? ""} onChange={e => setApprovalReasons(x => ({ ...x, [invoice.id]: e.target.value }))}/><button disabled={busy || !approvalReasons[invoice.id]?.trim()} onClick={() => void run(() => api!.approveSupplierInvoice(invoice.id, approvalReasons[invoice.id].trim()), "Invoice approved for accounting handoff.")}>Approve</button></>}
      </div></td></tr>)}
    </tbody></table>{!invoices.length && <p className="enterprise-empty">No supplier invoices have been captured for this branch.</p>}</div>}
    <p className="enterprise-note">A match exception remains blocked from approval until corrected and re-matched. Approved invoices can be handed to accounting as balanced draft journals; journal posting and payment remain separate workflows.</p>
    {journalTarget && <SupplierInvoiceJournalModal invoice={journalTarget} onClose={() => setJournalTarget(null)} onCreated={() => { setJournalTarget(null); void load(); setNotice("Balanced draft journal created and linked. Posting remains a separate permissioned action."); }}/ >}
    {showForm && <div className="enterprise-backdrop"><section className="enterprise-modal" role="dialog" aria-modal="true" aria-labelledby="invoice-form-title"><header><div><span className="enterprise-kicker">SUPPLIER INVOICE</span><h2 id="invoice-form-title">{editingInvoiceId ? "Revise invoice" : "Capture invoice"}</h2></div><button onClick={() => { setShowForm(false); setEditingInvoiceId(null); }}>×</button></header>
      <label>Issued purchase order<select value={orderId} disabled={!!editingInvoiceId} onChange={e => { const order = openOrders.find(x => x.id === e.target.value); setOrderId(e.target.value); setCurrency(order?.currencyCode ?? ""); setDraftLines([blankLine(order?.lines[0]?.id ?? "")]); }}>{openOrders.map(order => <option key={order.id} value={order.id}>{order.purchaseOrderNumber} · {order.vendorName}</option>)}</select></label>
      <label>Supplier invoice number<input value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} readOnly={!!editingInvoiceId}/></label>
      <div className="proc-form-grid"><label>Invoice date<input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)}/></label><label>Due date<input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}/></label></div>
      <label>Currency code<input maxLength={3} value={currency} onChange={e => setCurrency(e.target.value.toUpperCase())} placeholder="Three-letter code"/></label>
      <div className="ap-invoice-lines"><header><b>Invoice lines</b><button type="button" disabled={!selectedOrder || draftLines.length >= selectedOrder.lines.length} onClick={addDraftLine}>Add line</button></header>
        {draftLines.map((line, index) => {
          const poLine = selectedOrder?.lines.find(x => x.id === line.purchaseOrderLineId);
          const used = new Set(draftLines.filter((_, i) => i !== index).map(x => x.purchaseOrderLineId));
          return <article key={index}>
            <div className="ap-invoice-line-heading"><b>Line {index + 1}</b>{draftLines.length > 1 && <button type="button" onClick={() => setDraftLines(current => current.filter((_, i) => i !== index))}>Remove</button>}</div>
            <label>Purchase order line<select value={line.purchaseOrderLineId} onChange={e => updateDraftLine(index, { purchaseOrderLineId: e.target.value, description: "" })}>{selectedOrder?.lines.filter(x => !used.has(x.id)).map(x => <option key={x.id} value={x.id}>{x.itemDescription} · ordered {x.orderedQuantity} {x.unitCode}</option>)}</select></label>
            <label>Description<input value={line.description} onChange={e => updateDraftLine(index, { description: e.target.value })} placeholder={poLine?.itemDescription}/></label>
            <div className="proc-form-grid"><label>Quantity<input type="number" min="0.001" step="0.001" value={line.quantity} onChange={e => updateDraftLine(index, { quantity: e.target.value })}/></label><label>Unit price<input type="number" min="0" step="0.01" value={line.unitPrice} onChange={e => updateDraftLine(index, { unitPrice: e.target.value })}/></label></div>
            <label>Tax amount<input type="number" min="0" step="0.01" value={line.taxAmount} onChange={e => updateDraftLine(index, { taxAmount: e.target.value })}/></label>
            <small>Unit: {poLine?.unitCode ?? "Select a purchase-order line"}</small>
          </article>;
        })}
      </div>
      <p className="enterprise-note">{editingInvoiceId ? "Correct captured lines and submit for a fresh three-way match. Invoice identity and purchase order remain fixed." : "The server recalculates totals and verifies that every line belongs to the selected purchase order."} Tax amounts are recorded as supplied; no tax treatment is inferred.</p>
      <footer><button onClick={() => { setShowForm(false); setEditingInvoiceId(null); }}>Cancel</button><button disabled={busy || !invoiceNumber.trim() || !selectedOrder || !draftLines.length || !/^[A-Z]{3}$/.test(currency.trim().toUpperCase()) || draftLines.some(x => !x.purchaseOrderLineId || Number(x.quantity) <= 0 || Number(x.unitPrice) < 0 || Number(x.taxAmount) < 0)} onClick={() => void submit()}>{editingInvoiceId ? "Save correction" : "Save invoice"}</button></footer>
    </section></div>}
  </section>;
}
