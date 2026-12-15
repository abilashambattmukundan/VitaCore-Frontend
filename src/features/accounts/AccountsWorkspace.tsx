import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, CheckCircle2, Plus, RefreshCw, ShieldCheck, Wallet } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import "./accounts-workspace.css";
import { createAccountingApi, type FiscalPeriod, type JournalEntry, type LedgerAccount, type TrialBalance, type AccountingBaseCurrency } from "./providers/accounting-api";

type Props = { onNavigate: (page: string) => void };
type Tab = "Accounts" | "Periods" | "Journals";

const today = () => new Date().toISOString().slice(0, 10);
const idempotencyKey = () => globalThis.crypto?.randomUUID?.() ?? `journal-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function AccountsWorkspace({ onNavigate }: Props) {
  const auth = useAuth();
  const organizationId = auth.selectedOrganization?.organizationId ?? "";
  const branchId = auth.selectedBranch?.branchId ?? "";
  const permissions = auth.selectedOrganization?.permissions ?? [];
  const canAccountRead = permissions.includes("ACCOUNT.READ") || permissions.includes("ACCOUNT.MANAGE");
  const canAccountManage = permissions.includes("ACCOUNT.MANAGE");
  const canPeriodRead = permissions.includes("PERIOD.READ") || permissions.includes("PERIOD.MANAGE");
  const canPeriodManage = permissions.includes("PERIOD.MANAGE");
  const canJournalRead = ["JOURNAL.READ", "JOURNAL.CREATE", "JOURNAL.POST", "JOURNAL.REVERSE"].some(p => permissions.includes(p));
  const canJournalCreate = permissions.includes("JOURNAL.CREATE");
  const canJournalPost = permissions.includes("JOURNAL.POST");
  const canJournalReverse = permissions.includes("JOURNAL.REVERSE");
  const canTrialBalance = permissions.includes("TRIAL_BALANCE.READ") && permissions.includes("ACCOUNT.READ") && permissions.includes("JOURNAL.READ");
  const api = useMemo(() => organizationId && branchId ? createAccountingApi({ organizationId, branchId }) : null,
    [organizationId, branchId]);

  const [tab, setTab] = useState<Tab>("Accounts");
  const [accounts, setAccounts] = useState<LedgerAccount[]>([]);
  const [baseCurrency, setBaseCurrency] = useState<AccountingBaseCurrency | null>(null);
  const [baseCurrencyInput, setBaseCurrencyInput] = useState("");
  const [periods, setPeriods] = useState<FiscalPeriod[]>([]);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [trialPeriodId, setTrialPeriodId] = useState("");
  const [trialBalance, setTrialBalance] = useState<TrialBalance | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [accountForm, setAccountForm] = useState(false);
  const [periodForm, setPeriodForm] = useState(false);
  const [journalForm, setJournalForm] = useState(false);
  const [reverseTarget, setReverseTarget] = useState<JournalEntry | null>(null);
  const [accountCode, setAccountCode] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountType, setAccountType] = useState<LedgerAccount["accountTypeCode"]>("ASSET");
  const [periodCode, setPeriodCode] = useState("");
  const [periodStart, setPeriodStart] = useState(today());
  const [periodEnd, setPeriodEnd] = useState(today());
  const [journalPeriodId, setJournalPeriodId] = useState("");
  const [journalNumber, setJournalNumber] = useState("");
  const [journalDate, setJournalDate] = useState(today());
  const [journalDescription, setJournalDescription] = useState("");
  const [debitAccountId, setDebitAccountId] = useState("");
  const [creditAccountId, setCreditAccountId] = useState("");
  const [journalAmount, setJournalAmount] = useState("0.00");
  const [journalMemo, setJournalMemo] = useState("");
  const [periodCloseReasons, setPeriodCloseReasons] = useState<Record<string, string>>({});
  const [reversalReason, setReversalReason] = useState("");
  const [reversalNumber, setReversalNumber] = useState("");

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!api) { setLoading(false); setError("Select an authorized organization and branch to access accounting."); return; }
    setLoading(true); setError("");
    setAccounts([]); setPeriods([]); setJournals([]);
    const jobs: Promise<void>[] = [];
    const safely = async <T,>(request: Promise<T>, setter: (value: T) => void) => {
      try { setter(await request); }
      catch (cause) { if (!signal?.aborted) setError(cause instanceof Error ? cause.message : "An accounting service could not be loaded."); }
    };
    if (canAccountRead) { jobs.push(safely(api.listAccounts(signal), setAccounts)); jobs.push(safely(api.getBaseCurrency(signal), setBaseCurrency)); }
    if (canPeriodRead) jobs.push(safely(api.listPeriods(signal), setPeriods));
    if (canJournalRead) jobs.push(safely(api.listJournals(undefined, signal), setJournals));
    await Promise.all(jobs);
    if (!signal?.aborted) setLoading(false);
  }, [api, canAccountRead, canPeriodRead, canJournalRead]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const formatMoney = (value: number) => baseCurrency?.baseCurrencyCode
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: baseCurrency.baseCurrencyCode, minimumFractionDigits: 2 }).format(value)
    : new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  const activeAccounts = accounts.filter(account => account.isActive);
  const openPeriods = periods.filter(period => period.statusCode === "OPEN");
  const postedCount = journals.filter(journal => journal.statusCode === "POSTED").length;
  const draftCount = journals.filter(journal => journal.statusCode === "DRAFT").length;
  const balanced = journals.filter(journal => journal.statusCode === "POSTED" && journal.debitTotal === journal.creditTotal);

  const run = async (action: () => Promise<unknown>, message: string) => {
    setBusy(true); setError(""); setNotice("");
    try { await action(); await load(); setNotice(message); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "The accounting action could not be completed."); }
    finally { setBusy(false); }
  };

  const configureBaseCurrency = () => {
    const code = baseCurrencyInput.trim().toUpperCase();
    if (!api || !/^[A-Z]{3}$/.test(code)) return;
    void run(() => api.setBaseCurrency(code), "Organization base currency configured. It is immutable after setup.");
    setBaseCurrencyInput("");
  };

  const createAccount = () => {
    if (!api || !accountCode.trim() || !accountName.trim()) return;
    const normalBalanceCode = accountType === "ASSET" || accountType === "EXPENSE" ? "DEBIT" : "CREDIT";
    void run(() => api.createAccount({ code: accountCode.trim(), name: accountName.trim(),
      accountTypeCode: accountType, normalBalanceCode }), "Ledger account created.");
    setAccountForm(false); setAccountCode(""); setAccountName("");
  };
  const createPeriod = () => {
    if (!api || !periodCode.trim() || periodEnd < periodStart) return;
    void run(() => api.createPeriod({ periodCode: periodCode.trim(), startsOn: periodStart, endsOn: periodEnd }),
      "Fiscal period created.");
    setPeriodForm(false); setPeriodCode("");
  };
  const createJournal = () => {
    if (!api || !journalPeriodId || !debitAccountId || !creditAccountId || debitAccountId === creditAccountId ||
        !journalNumber.trim() || !journalDescription.trim()) return;
    const amount = Number(journalAmount);
    if (!Number.isFinite(amount) || amount <= 0 || Math.round(amount * 100) !== amount * 100) return;
    void run(() => api.createJournal({
      fiscalPeriodId: journalPeriodId, journalNumber: journalNumber.trim(), journalDate,
      description: journalDescription.trim(),
      lines: [
        { ledgerAccountId: debitAccountId, debitAmount: amount, creditAmount: 0, memo: journalMemo.trim() || null },
        { ledgerAccountId: creditAccountId, debitAmount: 0, creditAmount: amount, memo: journalMemo.trim() || null },
      ],
    }, idempotencyKey()), "Balanced journal draft created.");
    setJournalForm(false); setJournalNumber(""); setJournalDescription(""); setJournalMemo(""); setJournalAmount("0.00");
  };
  const closePeriod = (period: FiscalPeriod) => {
    const reason = periodCloseReasons[period.id]?.trim();
    if (!api || !reason) return;
    void run(() => api.closePeriod(period.id, reason), "Fiscal period closed.");
  };
  const reverseJournal = () => {
    if (!api || !reverseTarget || !reversalReason.trim() || !reversalNumber.trim()) return;
    const period = openPeriods.find(item => item.startsOn <= journalDate && item.endsOn >= journalDate) ?? openPeriods[0];
    if (!period) { setError("An open fiscal period is required for the reversal date."); return; }
    const effectiveDate = journalDate < period.startsOn || journalDate > period.endsOn ? period.startsOn : journalDate;
    void run(() => api.reverseJournal(reverseTarget.id, {
      fiscalPeriodId: period.id, journalNumber: reversalNumber.trim(),
      journalDate: effectiveDate, reason: reversalReason.trim(),
    }, idempotencyKey()), "Reversing journal posted.");
    setReverseTarget(null); setReversalReason(""); setReversalNumber("");
  };

  return <main className="enterprise-workspace accounts-remote">
    <section className="enterprise-hero accounts-hero"><div><span className="enterprise-eyebrow">FINANCE & CONTROL · ACCOUNTS</span><h1>Clarity in every<br/><em>financial decision.</em></h1><p>Manage the branch chart of accounts, fiscal periods and double-entry journal lifecycle.</p></div><aside><Wallet size={25}/><b>General ledger</b><small>Live branch accounting records</small><button onClick={() => onNavigate("Billing")}>Open patient billing <ArrowUpRight size={14}/></button></aside></section>
    <div className="enterprise-safety" role="note"><ShieldCheck size={17}/><span><b>Controlled ledger foundation.</b> Journal posting requires equal debit/credit totals and an open fiscal period. Reversals are separate posted journals. This is not a bank reconciliation, tax filing, statutory accounts or audited financial statement service.</span></div>
    <section className="enterprise-panel accounting-currency-panel"><header><div><span className="enterprise-kicker">ORGANIZATION ACCOUNTING</span><h2>Base currency</h2><p>Set the immutable accounting currency used for ledger journals. Foreign-currency invoice handoff remains blocked until an approved FX workflow exists.</p></div></header>
      {baseCurrency?.baseCurrencyCode ? <div className="accounting-currency-value"><b>{baseCurrency.baseCurrencyCode}</b><small>Configured by {baseCurrency.configuredByIdentityId ?? "authorized administrator"} · {baseCurrency.configuredAtUtc ?? ""}</small></div>
        : canAccountManage ? <div className="accounting-currency-form"><label>Three-letter ISO currency code<input maxLength={3} value={baseCurrencyInput} onChange={e => setBaseCurrencyInput(e.target.value.toUpperCase())} placeholder="Enter organization base currency"/></label><button disabled={busy || !/^[A-Z]{3}$/.test(baseCurrencyInput.trim())} onClick={configureBaseCurrency}>Configure base currency</button></div>
        : <p className="enterprise-note">Base currency is not configured. An account administrator must set it before supplier invoice journal handoff.</p>}
    </section>

    {error && <div className="enterprise-safety" role="alert"><span>{error}</span><button onClick={() => void load()}><RefreshCw size={14}/> Retry</button></div>}
    {notice && <div className="enterprise-safety"><CheckCircle2 size={16}/><span>{notice}</span></div>}
    <section className="enterprise-metrics"><article><span>Ledger accounts</span><b>{activeAccounts.length}</b><small>Active branch accounts</small></article><article><span>Open fiscal periods</span><b>{openPeriods.length}</b><small>Posting windows</small></article><article><span>Posted journals</span><b>{postedCount}</b><small>Immutable posted entries</small></article><article><span>Draft journals</span><b>{draftCount}</b><small>Awaiting validation and posting</small></article></section>
    <nav className="enterprise-tabs">{(["Accounts","Periods","Journals"] as Tab[]).map(item => <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item}</button>)}</nav>
    {loading && <p className="enterprise-empty">Loading branch accounting records…</p>}
    {tab === "Accounts" && <section className="enterprise-panel"><header><div><span className="enterprise-kicker">CHART OF ACCOUNTS</span><h2>Ledger accounts</h2><p>Branch-scoped account codes and normal balances.</p></div>{canAccountManage && <button onClick={() => setAccountForm(true)}><Plus size={14}/> Add account</button>}</header><div className="enterprise-table-wrap"><table className="enterprise-table"><thead><tr><th>Code</th><th>Account</th><th>Type</th><th>Normal balance</th><th>Status</th></tr></thead><tbody>{accounts.map(account => <tr key={account.id}><td>{account.code}</td><td><b>{account.name}</b></td><td>{account.accountTypeCode}</td><td>{account.normalBalanceCode}</td><td><span className="enterprise-state">{account.isActive ? "Active" : "Inactive"}</span></td></tr>)}</tbody></table>{!accounts.length && <p className="enterprise-empty">No ledger accounts have been configured for this branch.</p>}</div></section>}
    {tab === "Periods" && <section className="enterprise-panel"><header><div><span className="enterprise-kicker">PERIOD CONTROL</span><h2>Fiscal periods</h2><p>Overlapping periods are rejected. Periods with draft journals cannot be closed.</p></div>{canPeriodManage && <button onClick={() => setPeriodForm(true)}><Plus size={14}/> Add period</button>}</header><div className="enterprise-table-wrap"><table className="enterprise-table"><thead><tr><th>Period</th><th>Start</th><th>End</th><th>Status</th><th>Close reason / action</th></tr></thead><tbody>{periods.map(period => <tr key={period.id}><td><b>{period.periodCode}</b></td><td>{period.startsOn}</td><td>{period.endsOn}</td><td><span className="enterprise-state">{period.statusCode}</span></td><td>{period.statusCode === "OPEN" && canPeriodManage ? <div className="account-close-cell"><input aria-label={"Close reason " + period.id} value={periodCloseReasons[period.id] ?? ""} onChange={e => setPeriodCloseReasons(current => ({ ...current, [period.id]: e.target.value }))} placeholder="Required close reason"/><button disabled={busy || !periodCloseReasons[period.id]?.trim()} onClick={() => closePeriod(period)}>Close period</button></div> : period.closeReason ?? "—"}</td></tr>)}</tbody></table>{!periods.length && <p className="enterprise-empty">No fiscal periods have been configured.</p>}</div></section>}
    {tab === "Journals" && <section className="enterprise-panel"><header><div><span className="enterprise-kicker">DOUBLE-ENTRY CONTROL</span><h2>Journal entries</h2><p>Drafts can be posted only after balance and period validation. Posted journals are not edited in place.</p></div>{canJournalCreate && <button disabled={!openPeriods.length || activeAccounts.length < 2} onClick={() => { const period = openPeriods.find(item => item.startsOn <= today() && item.endsOn >= today()) ?? openPeriods[0]; setJournalPeriodId(period?.id ?? ""); setJournalDate(period && (today() < period.startsOn || today() > period.endsOn) ? period.startsOn : today()); setDebitAccountId(activeAccounts[0]?.id ?? ""); setCreditAccountId(activeAccounts[1]?.id ?? ""); setJournalForm(true); }}><Plus size={14}/> New journal</button>}</header><div className="enterprise-table-wrap"><table className="enterprise-table"><thead><tr><th>Reference</th><th>Date</th><th>Description</th><th>Debit</th><th>Credit</th><th>Status</th><th>Actions</th></tr></thead><tbody>{journals.map(journal => <tr key={journal.id}><td><b>{journal.journalNumber}</b></td><td>{journal.journalDate}</td><td>{journal.description}</td><td>{formatMoney(journal.debitTotal)}</td><td>{formatMoney(journal.creditTotal)}</td><td><span className="enterprise-state">{journal.statusCode}</span></td><td><div className="account-actions">{canJournalPost && journal.statusCode === "DRAFT" && <button disabled={busy} onClick={() => void run(() => api!.postJournal(journal.id), "Journal posted to the ledger.")}>Post</button>}{canJournalReverse && journal.statusCode === "POSTED" && !journal.reversedByJournalId && <button disabled={busy} onClick={() => { setReverseTarget(journal); setReversalNumber(`REV-${journal.journalNumber}`); setJournalDate(today()); }}>Reverse</button>}</div></td></tr>)}</tbody></table>{!journals.length && <p className="enterprise-empty">No journal entries have been created.</p>}</div><p className="enterprise-note">{balanced.length} posted journals currently balance. Billing invoice/payment data remains owned by the Billing module and is not automatically posted into this ledger.</p>
      {canTrialBalance && <section className="account-trial-balance"><header><div><span className="enterprise-kicker">LEDGER REPORT</span><h2>Trial balance</h2><p>Posted journal totals for one selected fiscal period.</p></div><div className="account-trial-controls"><select aria-label="Trial balance period" value={trialPeriodId || periods[0]?.id || ""} onChange={e => { setTrialPeriodId(e.target.value); setTrialBalance(null); }}><option value="">Select fiscal period</option>{periods.map(period => <option key={period.id} value={period.id}>{period.periodCode}</option>)}</select><button disabled={busy || !periods.length} onClick={() => { const selected = trialPeriodId || periods[0]?.id; if (selected) void run(async () => setTrialBalance(await api!.getTrialBalance(selected)), "Trial balance loaded."); }}>View trial balance</button></div></header>
        {trialBalance && <><div className="account-trial-summary"><span>Period <b>{trialBalance.periodCode}</b></span><span>Debits <b>{formatMoney(trialBalance.debitTotal)}</b></span><span>Credits <b>{formatMoney(trialBalance.creditTotal)}</b></span><span className={trialBalance.isBalanced ? "balanced" : "unbalanced"}>{trialBalance.isBalanced ? "Balanced" : "Out of balance"}</span></div><div className="enterprise-table-wrap"><table className="enterprise-table"><thead><tr><th>Code</th><th>Account</th><th>Type</th><th>Debit</th><th>Credit</th><th>Balance</th></tr></thead><tbody>{trialBalance.accounts.map(account => <tr key={account.id}><td>{account.code}</td><td>{account.name}</td><td>{account.accountTypeCode}</td><td>{formatMoney(account.debitTotal)}</td><td>{formatMoney(account.creditTotal)}</td><td>{formatMoney(account.balance)}</td></tr>)}</tbody></table></div></>}
      </section>}
    </section>}
    <div className="enterprise-shortcuts"><button onClick={() => onNavigate("Billing")}><BookOpen size={17}/> Patient billing & claims <ArrowUpRight size={14}/></button><span>Accounts is now a live general-ledger foundation. Bank reconciliation, AP/AR automation, tax and statutory reporting remain separate workstreams.</span></div>

    {accountForm && <div className="enterprise-backdrop"><section className="enterprise-modal" role="dialog" aria-modal="true" aria-labelledby="account-form-title"><header><div><span className="enterprise-kicker">CHART OF ACCOUNTS</span><h2 id="account-form-title">Create ledger account</h2></div><button onClick={() => setAccountForm(false)}>×</button></header><label>Account code<input value={accountCode} onChange={e => setAccountCode(e.target.value)}/></label><label>Account name<input value={accountName} onChange={e => setAccountName(e.target.value)}/></label><label>Account type<select value={accountType} onChange={e => setAccountType(e.target.value as LedgerAccount["accountTypeCode"])}>{(["ASSET","LIABILITY","EQUITY","INCOME","EXPENSE"] as const).map(type => <option key={type} value={type}>{type}</option>)}</select></label><p className="enterprise-note">Normal balance is derived from the selected account type and enforced by the backend.</p><footer><button onClick={() => setAccountForm(false)}>Cancel</button><button disabled={busy || !accountCode.trim() || !accountName.trim()} onClick={createAccount}>Save account</button></footer></section></div>}
    {periodForm && <div className="enterprise-backdrop"><section className="enterprise-modal" role="dialog" aria-modal="true" aria-labelledby="period-form-title"><header><div><span className="enterprise-kicker">PERIOD CONTROL</span><h2 id="period-form-title">Create fiscal period</h2></div><button onClick={() => setPeriodForm(false)}>×</button></header><label>Period code<input value={periodCode} onChange={e => setPeriodCode(e.target.value)}/></label><div className="account-form-grid"><label>Starts on<input type="date" value={periodStart} onChange={e => setPeriodStart(e.target.value)}/></label><label>Ends on<input type="date" value={periodEnd} onChange={e => setPeriodEnd(e.target.value)}/></label></div><footer><button onClick={() => setPeriodForm(false)}>Cancel</button><button disabled={busy || !periodCode.trim() || periodEnd < periodStart} onClick={createPeriod}>Save period</button></footer></section></div>}
    {journalForm && <div className="enterprise-backdrop"><section className="enterprise-modal" role="dialog" aria-modal="true" aria-labelledby="journal-form-title"><header><div><span className="enterprise-kicker">DOUBLE-ENTRY CONTROL</span><h2 id="journal-form-title">Create journal draft</h2></div><button onClick={() => setJournalForm(false)}>×</button></header><label>Fiscal period<select value={journalPeriodId} onChange={e => setJournalPeriodId(e.target.value)}>{openPeriods.map(period => <option key={period.id} value={period.id}>{period.periodCode}</option>)}</select></label><label>Journal number<input value={journalNumber} onChange={e => setJournalNumber(e.target.value)}/></label><label>Journal date<input type="date" value={journalDate} onChange={e => setJournalDate(e.target.value)}/></label><label>Description<input value={journalDescription} onChange={e => setJournalDescription(e.target.value)}/></label><div className="account-form-grid"><label>Debit account<select value={debitAccountId} onChange={e => setDebitAccountId(e.target.value)}>{activeAccounts.map(account => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}</select></label><label>Credit account<select value={creditAccountId} onChange={e => setCreditAccountId(e.target.value)}>{activeAccounts.map(account => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}</select></label></div><label>Amount (INR)<input type="number" min="0.01" step="0.01" value={journalAmount} onChange={e => setJournalAmount(e.target.value)}/></label><label>Line memo<input value={journalMemo} onChange={e => setJournalMemo(e.target.value)}/></label><p className="enterprise-note">This form creates a balanced two-line draft. Posting remains a separate permission-controlled action.</p><footer><button onClick={() => setJournalForm(false)}>Cancel</button><button disabled={busy || !journalNumber.trim() || !journalDescription.trim() || debitAccountId === creditAccountId || Number(journalAmount) <= 0} onClick={createJournal}>Create draft</button></footer></section></div>}
    {reverseTarget && <div className="enterprise-backdrop"><section className="enterprise-modal" role="dialog" aria-modal="true" aria-labelledby="reverse-form-title"><header><div><span className="enterprise-kicker">REVERSAL WORKFLOW</span><h2 id="reverse-form-title">Reverse {reverseTarget.journalNumber}</h2></div><button onClick={() => setReverseTarget(null)}>×</button></header><label>Reversal journal number<input value={reversalNumber} onChange={e => setReversalNumber(e.target.value)}/></label><label>Reversal date<input type="date" value={journalDate} onChange={e => setJournalDate(e.target.value)}/></label><label>Reason<input value={reversalReason} onChange={e => setReversalReason(e.target.value)}/></label><p className="enterprise-note">A separate reversing journal is created. The original posted entry is retained.</p><footer><button onClick={() => setReverseTarget(null)}>Cancel</button><button disabled={busy || !reversalNumber.trim() || !reversalReason.trim()} onClick={reverseJournal}>Post reversal</button></footer></section></div>}
  </main>;
}
