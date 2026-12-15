import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CheckCircle2, PackageCheck, Plus, RefreshCw, ShieldAlert, Truck } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import { createProcurementApi, type GoodsReceipt, type ProcurementVendor, type PurchaseOrder, type PurchaseRequisition } from "./providers/procurement-api";
import { SupplierInvoicesPanel } from "./SupplierInvoicesPanel";
import "./procurement-workspace.css";

type Props = { onNavigate: (page: string) => void };
type Tab = "Vendors" | "Requisitions" | "Purchase orders" | "Goods receipts" | "Supplier invoices";
const today = () => new Date().toISOString().slice(0, 10);
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value);
const key = () => globalThis.crypto?.randomUUID?.() ?? `proc-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function ProcurementWorkspace({ onNavigate }: Props) {
  const auth = useAuth();
  const organizationId = auth.selectedOrganization?.organizationId ?? "";
  const branchId = auth.selectedBranch?.branchId ?? "";
  const permissions = auth.selectedOrganization?.permissions ?? [];
  const currentIdentityId = auth.identity?.identityId ?? "";
  const canRead = ["PROCUREMENT.READ","PROCUREMENT.MANAGE","VENDOR.REVIEW","REQUISITION.CREATE","REQUISITION.SUBMIT","REQUISITION.REVIEW","PURCHASE_ORDER.CREATE","PURCHASE_ORDER.ISSUE","GOODS_RECEIPT.RECORD"].some(p => permissions.includes(p));
  const canVendorManage = permissions.includes("PROCUREMENT.MANAGE");
  const canVendorReview = permissions.includes("VENDOR.REVIEW");
  const canReqCreate = permissions.includes("REQUISITION.CREATE");
  const canReqSubmit = permissions.includes("REQUISITION.SUBMIT");
  const canReqReview = permissions.includes("REQUISITION.REVIEW") && permissions.includes("PROCUREMENT.READ");
  const canPoCreate = permissions.includes("PURCHASE_ORDER.CREATE");
  const canPoIssue = permissions.includes("PURCHASE_ORDER.ISSUE");
  const canReceive = permissions.includes("GOODS_RECEIPT.RECORD");
  const api = useMemo(() => organizationId && branchId ? createProcurementApi({ organizationId, branchId }) : null,
    [organizationId, branchId]);

  const [tab, setTab] = useState<Tab>("Requisitions");
  const [vendors, setVendors] = useState<ProcurementVendor[]>([]);
  const [requisitions, setRequisitions] = useState<PurchaseRequisition[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [receipts, setReceipts] = useState<GoodsReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [vendorForm, setVendorForm] = useState(false);
  const [reqForm, setReqForm] = useState(false);
  const [poForm, setPoForm] = useState(false);
  const [receiptTarget, setReceiptTarget] = useState<PurchaseOrder | null>(null);
  const [reviewReasons, setReviewReasons] = useState<Record<string, string>>({});

  const [vendorCode, setVendorCode] = useState("");
  const [vendorName, setVendorName] = useState("");
  const [vendorCategory, setVendorCategory] = useState("MEDICAL");
  const [vendorContact, setVendorContact] = useState("");
  const [vendorEmail, setVendorEmail] = useState("");
  const [vendorPhone, setVendorPhone] = useState("");

  const [reqNumber, setReqNumber] = useState("");
  const [departmentCode, setDepartmentCode] = useState("");
  const [purpose, setPurpose] = useState("");
  const [requiredBy, setRequiredBy] = useState(today());
  const [itemDescription, setItemDescription] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitCode, setUnitCode] = useState("EACH");
  const [unitPrice, setUnitPrice] = useState("0.00");

  const [poRequisitionId, setPoRequisitionId] = useState("");
  const [poVendorId, setPoVendorId] = useState("");
  const [poNumber, setPoNumber] = useState("");
  const [expectedDelivery, setExpectedDelivery] = useState(today());

  const [receiptNumber, setReceiptNumber] = useState("");
  const [receiptDate, setReceiptDate] = useState(today());
  const [receiptLineId, setReceiptLineId] = useState("");
  const [receiptQuantity, setReceiptQuantity] = useState("1");

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!api || !canRead) { setLoading(false); setError("Select an authorized organization and branch with procurement access."); return; }
    setLoading(true); setError(""); setVendors([]); setRequisitions([]); setOrders([]); setReceipts([]);
    try {
      const [v, r, p, g] = await Promise.all([
        api.listVendors(signal), api.listRequisitions(signal), api.listPurchaseOrders(signal), api.listGoodsReceipts(signal),
      ]);
      if (!signal?.aborted) { setVendors(v); setRequisitions(r); setOrders(p); setReceipts(g); }
    } catch (cause) {
      if (!signal?.aborted) setError(cause instanceof Error ? cause.message : "Procurement records could not be loaded.");
    } finally { if (!signal?.aborted) setLoading(false); }
  }, [api, canRead]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const activeVendors = vendors.filter(vendor => vendor.statusCode === "ACTIVE");
  const approvedReqs = requisitions.filter(req => req.statusCode === "APPROVED");
  const openReqs = requisitions.filter(req => ["DRAFT","SUBMITTED","APPROVED"].includes(req.statusCode));
  const committedValue = orders.reduce((sum, order) => sum + order.lines.reduce((lineSum,line) => lineSum + line.orderedQuantity * line.unitPrice, 0), 0);

  const run = async (action: () => Promise<unknown>, message: string) => {
    setBusy(true); setError(""); setNotice("");
    try { await action(); await load(); setNotice(message); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Procurement action could not be completed."); }
    finally { setBusy(false); }
  };

  const createVendor = () => {
    if (!api || !vendorCode.trim() || !vendorName.trim() || !vendorCategory.trim()) return;
    void run(() => api.createVendor({ vendorCode: vendorCode.trim(), legalName: vendorName.trim(),
      categoryCode: vendorCategory.trim(), contactName: vendorContact.trim() || undefined,
      email: vendorEmail.trim() || undefined, phone: vendorPhone.trim() || undefined }),
      "Vendor created and placed under review.");
    setVendorForm(false); setVendorCode(""); setVendorName(""); setVendorContact(""); setVendorEmail(""); setVendorPhone("");
  };

  const createRequisition = () => {
    const qty = Number(quantity), price = Number(unitPrice);
    if (!api || !reqNumber.trim() || !departmentCode.trim() || !purpose.trim() || !itemDescription.trim() ||
        !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price <= 0) return;
    void run(() => api.createRequisition({ requisitionNumber: reqNumber.trim(), departmentCode: departmentCode.trim(),
      purpose: purpose.trim(), requiredBy, lines: [{ itemDescription: itemDescription.trim(),
        quantity: qty, unitCode: unitCode.trim(), estimatedUnitPrice: price }] }, key()),
      "Requisition draft created.");
    setReqForm(false); setReqNumber(""); setPurpose(""); setItemDescription("");
  };

  const reviewVendor = (vendor: ProcurementVendor, approve: boolean) => {
    const reason = reviewReasons[vendor.id]?.trim();
    if (!api || !reason) return;
    void run(() => api.reviewVendor(vendor.id, approve, reason), approve ? "Vendor approved." : "Vendor blocked.");
  };
  const reviewRequisition = (req: PurchaseRequisition, approve: boolean) => {
    const reason = reviewReasons[req.id]?.trim();
    if (!api || !reason) return;
    void run(() => api.reviewRequisition(req.id, approve, reason), approve ? "Requisition approved." : "Requisition rejected.");
  };
  const createPurchaseOrder = () => {
    if (!api || !poRequisitionId || !poVendorId || !poNumber.trim()) return;
    void run(() => api.createPurchaseOrder({ requisitionId: poRequisitionId, vendorId: poVendorId,
      purchaseOrderNumber: poNumber.trim(), expectedDeliveryDate: expectedDelivery }, key()),
      "Purchase order draft created.");
    setPoForm(false); setPoNumber("");
  };
  const openReceipt = (order: PurchaseOrder) => {
    const available = order.lines.find(line => line.remainingQuantity > 0);
    if (!available) return;
    setReceiptTarget(order); setReceiptLineId(available.id); setReceiptQuantity(String(available.remainingQuantity));
    setReceiptNumber(""); setReceiptDate(today());
  };
  const createReceipt = () => {
    const qty = Number(receiptQuantity);
    if (!api || !receiptTarget || !receiptLineId || !receiptNumber.trim() || !Number.isFinite(qty) || qty <= 0) return;
    void run(() => api.createGoodsReceipt({ purchaseOrderId: receiptTarget.id, receiptNumber: receiptNumber.trim(),
      receivedOn: receiptDate, lines: [{ purchaseOrderLineId: receiptLineId, receivedQuantity: qty }] }, key()),
      "Goods receipt recorded. Inventory was not automatically adjusted.");
    setReceiptTarget(null);
  };

  return <main className="enterprise-workspace procurement-remote">
    <section className="enterprise-hero procurement-hero"><div><span className="enterprise-eyebrow">SUPPLY CHAIN · PROCUREMENT</span><h1>Source wisely.<br/><em>Keep care moving.</em></h1><p>Manage branch vendor approval, departmental requisitions, purchase orders and goods receipt records.</p></div><aside><Truck size={25}/><b>Procurement desk</b><small>Live branch purchasing records</small><button onClick={() => onNavigate("Pharmacy")}>Open pharmacy stock <ArrowUpRight size={14}/></button></aside></section>
    <div className="enterprise-safety" role="note"><ShieldAlert size={17}/><span><b>Controlled procurement workflow.</b> Vendors require separate review, requisitions require approval before ordering, and receipts cannot exceed outstanding quantities. Goods receipt records do not update Pharmacy inventory; no supplier RFQ, payment, contract or stock posting integration is claimed.</span></div>
    {error && <div className="enterprise-safety" role="alert"><span>{error}</span><button onClick={() => void load()}><RefreshCw size={14}/> Retry</button></div>}
    {notice && <div className="enterprise-safety"><CheckCircle2 size={16}/><span>{notice}</span></div>}
    <section className="enterprise-metrics"><article><span>Active vendors</span><b>{activeVendors.length}</b><small>Approved branch suppliers</small></article><article><span>Open requisitions</span><b>{openReqs.length}</b><small>Draft, submitted or approved</small></article><article><span>Purchase orders</span><b>{orders.length}</b><small>Persisted branch orders</small></article><article><span>Ordered value</span><b>{money(committedValue)}</b><small>Not a paid or invoiced amount</small></article></section>
    <nav className="enterprise-tabs">{(["Vendors","Requisitions","Purchase orders","Goods receipts","Supplier invoices"] as Tab[]).map(item => <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item}</button>)}</nav>
    {loading && <p className="enterprise-empty">Loading branch procurement records…</p>}
    {tab === "Vendors" && <section className="enterprise-panel"><header><div><span className="enterprise-kicker">SUPPLIER REGISTER</span><h2>Vendors</h2><p>New suppliers remain under review until an authorized reviewer approves them.</p></div>{canVendorManage && <button onClick={() => setVendorForm(true)}><Plus size={14}/> Add vendor</button>}</header><div className="enterprise-vendors">{vendors.map(vendor => <article key={vendor.id}><div><b>{vendor.legalName}</b><small>{vendor.vendorCode} · {vendor.categoryCode}</small><small>{vendor.email ?? "No contact email recorded"}</small></div><span className="enterprise-state">{vendor.statusCode}</span>{vendor.statusCode === "UNDER_REVIEW" && canVendorReview && vendor.createdByIdentityId !== currentIdentityId && <div className="proc-review"><input aria-label={"Vendor review reason " + vendor.id} value={reviewReasons[vendor.id] ?? ""} onChange={e => setReviewReasons(current => ({ ...current, [vendor.id]: e.target.value }))} placeholder="Required due-diligence reason"/><button disabled={busy || !reviewReasons[vendor.id]?.trim()} onClick={() => reviewVendor(vendor,true)}>Approve</button><button disabled={busy || !reviewReasons[vendor.id]?.trim()} onClick={() => reviewVendor(vendor,false)}>Block</button></div>}</article>)}{!vendors.length && <p className="enterprise-empty">No vendors have been registered for this branch.</p>}</div></section>}
    {tab === "Requisitions" && <section className="enterprise-panel"><header><div><span className="enterprise-kicker">DEPARTMENT REQUESTS</span><h2>Purchase requisitions</h2><p>Submit requests for separate approval before a purchase order can be created.</p></div>{canReqCreate && <button onClick={() => setReqForm(true)}><Plus size={14}/> New requisition</button>}</header><div className="enterprise-table-wrap"><table className="enterprise-table"><thead><tr><th>Reference</th><th>Department</th><th>Items</th><th>Estimate</th><th>Required by</th><th>Status</th><th>Actions</th></tr></thead><tbody>{requisitions.map(req => <tr key={req.id}><td><b>{req.requisitionNumber}</b><small>{req.purpose}</small></td><td>{req.departmentCode}</td><td>{req.lines.map(line => line.itemDescription).join(", ")}</td><td>{money(req.estimatedTotal)}</td><td>{req.requiredBy}</td><td><span className="enterprise-state">{req.statusCode}</span></td><td><div className="proc-actions">{req.statusCode === "DRAFT" && canReqSubmit && <button disabled={busy} onClick={() => void run(() => api!.submitRequisition(req.id), "Requisition submitted for review.")}>Submit</button>}{req.statusCode === "SUBMITTED" && canReqReview && req.requestedByIdentityId !== currentIdentityId && <><input aria-label={"Requisition review reason " + req.id} value={reviewReasons[req.id] ?? ""} onChange={e => setReviewReasons(current => ({ ...current, [req.id]: e.target.value }))} placeholder="Review reason"/><button disabled={busy || !reviewReasons[req.id]?.trim()} onClick={() => reviewRequisition(req,true)}>Approve</button><button disabled={busy || !reviewReasons[req.id]?.trim()} onClick={() => reviewRequisition(req,false)}>Reject</button></>}</div></td></tr>)}</tbody></table>{!requisitions.length && <p className="enterprise-empty">No purchase requisitions have been created.</p>}</div></section>}
    {tab === "Purchase orders" && <section className="enterprise-panel"><header><div><span className="enterprise-kicker">PURCHASING</span><h2>Purchase orders</h2><p>Only approved requisitions and active vendors can be converted into purchase orders.</p></div>{canPoCreate && <button disabled={!approvedReqs.length || !activeVendors.length} onClick={() => { setPoRequisitionId(approvedReqs[0]?.id ?? ""); setPoVendorId(activeVendors[0]?.id ?? ""); setPoForm(true); }}><Plus size={14}/> Create order</button>}</header><div className="enterprise-table-wrap"><table className="enterprise-table"><thead><tr><th>PO reference</th><th>Vendor</th><th>Expected delivery</th><th>Items</th><th>Status</th><th>Actions</th></tr></thead><tbody>{orders.map(order => <tr key={order.id}><td><b>{order.purchaseOrderNumber}</b></td><td>{order.vendorName ?? "Vendor"}</td><td>{order.expectedDeliveryDate}</td><td>{order.lines.map(line => `${line.itemDescription} (${line.receivedQuantity}/${line.orderedQuantity})`).join(", ")}</td><td><span className="enterprise-state">{order.statusCode}</span></td><td><div className="proc-actions">{order.statusCode === "DRAFT" && canPoIssue && order.createdByIdentityId !== currentIdentityId && <button disabled={busy} onClick={() => void run(() => api!.issuePurchaseOrder(order.id), "Purchase order issued.")}>Issue</button>}{["ISSUED","PARTIALLY_RECEIVED"].includes(order.statusCode) && canReceive && order.lines.some(line => line.remainingQuantity > 0) && <button disabled={busy} onClick={() => openReceipt(order)}>Record receipt</button>}</div></td></tr>)}</tbody></table>{!orders.length && <p className="enterprise-empty">No purchase orders have been created.</p>}</div></section>}
    {tab === "Supplier invoices" && <SupplierInvoicesPanel/>}
    {tab === "Goods receipts" && <section className="enterprise-panel"><header><div><span className="enterprise-kicker">RECEIVING LOG</span><h2>Goods receipts</h2><p>Append-only receipt records are linked to issued purchase order lines.</p></div></header><div className="enterprise-table-wrap"><table className="enterprise-table"><thead><tr><th>Receipt</th><th>Purchase order</th><th>Received on</th><th>Lines</th></tr></thead><tbody>{receipts.map(receipt => <tr key={receipt.id}><td><b>{receipt.receiptNumber}</b></td><td>{orders.find(order => order.id === receipt.purchaseOrderId)?.purchaseOrderNumber ?? receipt.purchaseOrderId}</td><td>{receipt.receivedOn}</td><td>{receipt.lines.map(line => `${line.receivedQuantity} received`).join(", ")}</td></tr>)}</tbody></table>{!receipts.length && <p className="enterprise-empty">No goods receipts have been recorded.</p>}</div></section>}
    <div className="enterprise-shortcuts"><button onClick={() => onNavigate("Pharmacy")}><PackageCheck size={17}/> Pharmacy inventory <ArrowUpRight size={14}/></button><span>Procurement owns sourcing and purchasing records. Pharmacy remains the owner of stock, batches and dispensing; goods receipt does not silently create inventory.</span></div>

    {vendorForm && <div className="enterprise-backdrop"><section className="enterprise-modal" role="dialog" aria-modal="true" aria-labelledby="vendor-form-title"><header><div><span className="enterprise-kicker">SUPPLIER REGISTER</span><h2 id="vendor-form-title">Create vendor</h2></div><button onClick={() => setVendorForm(false)}>×</button></header><label>Vendor code<input value={vendorCode} onChange={e => setVendorCode(e.target.value)}/></label><label>Legal name<input value={vendorName} onChange={e => setVendorName(e.target.value)}/></label><label>Category code<input value={vendorCategory} onChange={e => setVendorCategory(e.target.value)}/></label><label>Contact name<input value={vendorContact} onChange={e => setVendorContact(e.target.value)}/></label><label>Email<input type="email" value={vendorEmail} onChange={e => setVendorEmail(e.target.value)}/></label><label>Phone<input value={vendorPhone} onChange={e => setVendorPhone(e.target.value)}/></label><p className="enterprise-note">New vendor records are not orderable until a separate authorized review approves them.</p><footer><button onClick={() => setVendorForm(false)}>Cancel</button><button disabled={busy || !vendorCode.trim() || !vendorName.trim()} onClick={createVendor}>Save vendor</button></footer></section></div>}
    {reqForm && <div className="enterprise-backdrop"><section className="enterprise-modal" role="dialog" aria-modal="true" aria-labelledby="req-form-title"><header><div><span className="enterprise-kicker">DEPARTMENT REQUEST</span><h2 id="req-form-title">New requisition</h2></div><button onClick={() => setReqForm(false)}>×</button></header><label>Requisition number<input value={reqNumber} onChange={e => setReqNumber(e.target.value)}/></label><label>Department code<input value={departmentCode} onChange={e => setDepartmentCode(e.target.value.toUpperCase())} placeholder="Existing active branch department"/></label><label>Purpose<input value={purpose} onChange={e => setPurpose(e.target.value)}/></label><label>Required by<input type="date" value={requiredBy} onChange={e => setRequiredBy(e.target.value)}/></label><label>Item description<input value={itemDescription} onChange={e => setItemDescription(e.target.value)}/></label><div className="proc-form-grid"><label>Quantity<input type="number" min="0.001" step="0.001" value={quantity} onChange={e => setQuantity(e.target.value)}/></label><label>Unit<input value={unitCode} onChange={e => setUnitCode(e.target.value.toUpperCase())}/></label></div><label>Estimated unit price (INR)<input type="number" min="0" step="0.01" value={unitPrice} onChange={e => setUnitPrice(e.target.value)}/></label><p className="enterprise-note">This creates a draft request. A separate reviewer must approve it before a purchase order can be created.</p><footer><button onClick={() => setReqForm(false)}>Cancel</button><button disabled={busy || !reqNumber.trim() || !departmentCode.trim() || !purpose.trim() || !itemDescription.trim() || Number(unitPrice) <= 0 || Number(quantity) <= 0} onClick={createRequisition}>Create draft</button></footer></section></div>}
    {poForm && <div className="enterprise-backdrop"><section className="enterprise-modal" role="dialog" aria-modal="true" aria-labelledby="po-form-title"><header><div><span className="enterprise-kicker">PURCHASING</span><h2 id="po-form-title">Create purchase order</h2></div><button onClick={() => setPoForm(false)}>×</button></header><label>Approved requisition<select value={poRequisitionId} onChange={e => setPoRequisitionId(e.target.value)}>{approvedReqs.map(req => <option key={req.id} value={req.id}>{req.requisitionNumber} · {req.departmentCode}</option>)}</select></label><label>Active vendor<select value={poVendorId} onChange={e => setPoVendorId(e.target.value)}>{activeVendors.map(vendor => <option key={vendor.id} value={vendor.id}>{vendor.vendorCode} · {vendor.legalName}</option>)}</select></label><label>Purchase order number<input value={poNumber} onChange={e => setPoNumber(e.target.value)}/></label><label>Expected delivery<input type="date" value={expectedDelivery} onChange={e => setExpectedDelivery(e.target.value)}/></label><p className="enterprise-note">A purchase order is created as a draft and must be separately issued.</p><footer><button onClick={() => setPoForm(false)}>Cancel</button><button disabled={busy || !poRequisitionId || !poVendorId || !poNumber.trim()} onClick={createPurchaseOrder}>Create draft order</button></footer></section></div>}
    {receiptTarget && <div className="enterprise-backdrop"><section className="enterprise-modal" role="dialog" aria-modal="true" aria-labelledby="receipt-form-title"><header><div><span className="enterprise-kicker">GOODS RECEIPT</span><h2 id="receipt-form-title">Receive {receiptTarget.purchaseOrderNumber}</h2></div><button onClick={() => setReceiptTarget(null)}>×</button></header><label>Receipt number<input value={receiptNumber} onChange={e => setReceiptNumber(e.target.value)}/></label><label>Received on<input type="date" value={receiptDate} onChange={e => setReceiptDate(e.target.value)}/></label><label>Purchase order line<select value={receiptLineId} onChange={e => { setReceiptLineId(e.target.value); const line = receiptTarget.lines.find(item => item.id === e.target.value); setReceiptQuantity(String(line?.remainingQuantity ?? 0)); }}>{receiptTarget.lines.filter(line => line.remainingQuantity > 0).map(line => <option key={line.id} value={line.id}>{line.itemDescription} · remaining {line.remainingQuantity} {line.unitCode}</option>)}</select></label><label>Quantity received<input type="number" min="0.001" step="0.001" value={receiptQuantity} onChange={e => setReceiptQuantity(e.target.value)}/></label><p className="enterprise-note">Backend rejects quantities above the remaining ordered quantity. This receipt is not posted to Pharmacy inventory.</p><footer><button onClick={() => setReceiptTarget(null)}>Cancel</button><button disabled={busy || !receiptNumber.trim() || Number(receiptQuantity) <= 0} onClick={createReceipt}>Record receipt</button></footer></section></div>}
  </main>;
}
