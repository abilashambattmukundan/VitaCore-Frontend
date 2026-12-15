import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, FilePlus2, RefreshCw, ShieldAlert } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import { createProcurementApi, type PurchaseOrder, type SupplierInvoice } from "./providers/procurement-api";
import { SupplierInvoiceJournalModal } from "./SupplierInvoiceJournalModal";

const today = () => new Date().toISOString().slice(0, 10);
const idempotencyKey = () => globalThis.crypto?.randomUUID?.() ?? `invoice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const money = (value: number, currency: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);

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
  const [currency, setCurrency] = useState("INR");
  const [lineId, setLineId] = useState("");
  const [description, setDescription] = useState("");
  const [qty, setQty] = useState("1");
  const [unitPrice, setUnitPrice] = useState("0.00");
  const [tax, setTax] = useState("0.00");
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
  const selectedLine = selectedOrder?.lines.find(x => x.id === lineId);
  const openOrders = orders.filter(x => ["ISSUED", "PARTIALLY_RECEIVED", "RECEIVED"].includes(x.statusCode));
  const submit = async () => {
    const quantity = Number(qty), price = Number(unitPrice), taxAmount = Number(tax);
    if (!api || !selectedOrder || !selectedLine || !invoiceNumber.trim() || quantity <= 0 || price < 0 || taxAmount < 0) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const input = { lines: [{ purchaseOrderLineId: selectedLine.id, description: description.trim() || selectedLine.itemDescription,
        quantity, unitCode: selectedLine.unitCode, unitPrice: price, taxAmount }] };
      if (editingInvoiceId) {
        await api.replaceSupplierInvoiceLines(editingInvoiceId, input);
      } else {
        await api.createSupplierInvoice({ purchaseOrderId: selectedOrder.id, invoiceNumber: invoiceNumber.trim(),
          invoiceDate, dueDate, currencyCode: currency.trim().toUpperCase(), ...input }, idempotencyKey());
      }
      setShowForm(false); setEditingInvoiceId(null); setInvoiceNumber(""); await load();
      setNotice(editingInvoiceId ? "Invoice corrected and returned to draft for a fresh match." : "Invoice captured. It must pass three-way matching before approval.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Invoice capture failed."); }
    finally { setBusy(false); }
  };
  const revise = (invoice: SupplierInvoice) => {
    const order = orders.find(x => x.id === invoice.purchaseOrderId);
    const line = invoice.lines[0];
    if (!order || !line) return;
    setEditingInvoiceId(invoice.id); setOrderId(order.id); setLineId(line.purchaseOrderLineId);
    setInvoiceNumber(invoice.invoiceNumber); setInvoiceDate(invoice.invoiceDate); setDueDate(invoice.dueDate);
    setCurrency(invoice.currencyCode); setDescription(line.description); setQty(String(line.quantity));
    setUnitPrice(String(line.unitPrice)); setTax(String(line.taxAmount)); setShowForm(true);
  };

  const run = async (action: () => Promise<unknown>, message: string) => {
    setBusy(true); setError(""); setNotice("");
    try { await action(); await load(); setNotice(message); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Invoice action failed."); }
    finally { setBusy(false); }
  };

  return <section className="enterprise-panel supplier-invoices">
    <header><div><span className="enterprise-kicker">ACCOUNTS PAYABLE · STAGE 6C</span><h2>Supplier invoices</h2><p>Capture supplier invoices, match them to purchase orders and accepted receipts, then route them for independent approval.</p></div>
      {canCapture && <button disabled={!openOrders.length || busy} onClick={() => { setEditingInvoiceId(null); setOrderId(openOrders[0]?.id ?? ""); setLineId(openOrders[0]?.lines[0]?.id ?? ""); setShowForm(true); }}><FilePlus2 size={14}/> Capture invoice</button>}
    </header>
    <div className="enterprise-safety" role="note"><ShieldAlert size={16}/><span>Invoice matching is not payment processing. No bank transfer, tax interpretation, inventory posting or automatic journal posting is performed.</span></div>
    {error && <div className="enterprise-safety" role="alert">{error}<button onClick={() => void load()}><RefreshCw size={14}/> Retry</button></div>}
    {notice && <div className="enterprise-safety"><CheckCircle2 size={16}/><span>{notice}</span></div>}
    {loading ? <p className="enterprise-empty">Loading supplier invoices…</p> : <div className="enterprise-table-wrap"><table className="enterprise-table"><thead><tr><th>Invoice</th><th>Supplier</th><th>PO</th><th>Date</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {invoices.map(invoice => <tr key={invoice.id}><td><b>{invoice.invoiceNumber}</b></td><td>{invoice.vendorName ?? invoice.vendorId}</td><td>{orders.find(x => x.id === invoice.purchaseOrderId)?.purchaseOrderNumber ?? invoice.purchaseOrderId}</td><td>{invoice.invoiceDate}</td><td>{money(invoice.invoiceTotal, invoice.currencyCode)}</td><td><span className="enterprise-state">{invoice.statusCode}</span></td><td><div className="proc-actions">
        {invoice.statusCode === "EXCEPTION" && invoice.lines.length === 1 && canCapture && invoice.createdByIdentityId === identityId && <button disabled={busy} onClick={() => revise(invoice)}>Revise</button>}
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
    {showForm && <div className="enterprise-backdrop"><section className="enterprise-modal" role="dialog" aria-modal="true" aria-labelledby="invoice-form-title"><header><div><span className="enterprise-kicker">SUPPLIER INVOICE</span><h2 id="invoice-form-title">{editingInvoiceId ? "Revise invoice" : "Capture invoice"}</h2></div><button onClick={() => setShowForm(false)}>×</button></header>
      <label>Issued purchase order<select value={orderId} onChange={e => { const order = openOrders.find(x => x.id === e.target.value); setOrderId(e.target.value); setLineId(order?.lines[0]?.id ?? ""); }}>{openOrders.map(order => <option key={order.id} value={order.id}>{order.purchaseOrderNumber} · {order.vendorName}</option>)}</select></label>
      <label>Purchase order line<select value={lineId} onChange={e => setLineId(e.target.value)}>{selectedOrder?.lines.map(line => <option key={line.id} value={line.id}>{line.itemDescription} · ordered {line.orderedQuantity} {line.unitCode}</option>)}</select></label>
      <label>Supplier invoice number<input value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} readOnly={!!editingInvoiceId}/></label>
      <div className="proc-form-grid"><label>Invoice date<input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)}/></label><label>Due date<input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}/></label></div>
      <div className="proc-form-grid"><label>Currency code<input maxLength={3} value={currency} onChange={e => setCurrency(e.target.value.toUpperCase())}/></label><label>Quantity<input type="number" min="0.001" step="0.001" value={qty} onChange={e => setQty(e.target.value)}/></label></div>
      <label>Description<input value={description} onChange={e => setDescription(e.target.value)} placeholder={selectedLine?.itemDescription}/></label>
      <div className="proc-form-grid"><label>Unit price<input type="number" min="0" step="0.01" value={unitPrice} onChange={e => setUnitPrice(e.target.value)}/></label><label>Tax amount<input type="number" min="0" step="0.01" value={tax} onChange={e => setTax(e.target.value)}/></label></div>
      <p className="enterprise-note">{editingInvoiceId ? "Correct the captured line and submit it for a fresh three-way match. Invoice identity and purchase order remain fixed." : "The server recalculates totals and verifies that each line belongs to the selected purchase order."} Tax amount is recorded as supplied; no tax treatment is inferred.</p>
      <footer><button onClick={() => { setShowForm(false); setEditingInvoiceId(null); }}>Cancel</button><button disabled={busy || !invoiceNumber.trim() || !selectedLine || Number(qty) <= 0 || !/^[A-Z]{3}$/.test(currency)} onClick={() => void submit()}>{editingInvoiceId ? "Save correction" : "Save invoice"}</button></footer>
    </section></div>}
  </section>;
}
