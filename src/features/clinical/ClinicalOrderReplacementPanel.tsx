import { useMemo, useState } from "react";
import { GitBranch, Replace } from "lucide-react";
import { createClinicalOrdersApi, type ClinicalOrder } from "./providers/clinical-orders-api";

type Props = { organizationId: string; branchId: string; order: ClinicalOrder; canReplace: boolean; onUpdated: () => void };

export function ClinicalOrderReplacementPanel({ organizationId, branchId, order, canReplace, onUpdated }: Props) {
  const api = useMemo(() => createClinicalOrdersApi({ organizationId, branchId }), [organizationId, branchId]);
  const [open, setOpen] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const eligible = ["DRAFT", "SUBMITTED", "ACCEPTED", "IN_PROGRESS"].includes(order.statusCode);

  async function replaceOrder() {
    setBusy(true); setError(""); setNotice("");
    try {
      const replacement = await api.replace(order.id, orderNumber.trim(), reason.trim());
      setNotice(`Replacement order ${replacement.orderNumber} created.`);
      setOpen(false); setOrderNumber(""); setReason(""); onUpdated();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to replace this order.");
    } finally { setBusy(false); }
  }

  return <div className="clinical-order-replacement">
    {order.supersedesOrderId && <p className="clinical-form-hint"><GitBranch size={13}/> Replaces order {order.supersedesOrderId}. Reason: {order.replacementReason}</p>}
    {canReplace && eligible && <button disabled={busy} onClick={() => setOpen(value => !value)}><Replace size={14}/> Replace order</button>}
    {open && <div className="clinical-create-grid">
      <label>New order number<input value={orderNumber} onChange={e => setOrderNumber(e.target.value)} placeholder="New unique order number"/></label>
      <label>Replacement reason<input value={reason} onChange={e => setReason(e.target.value)} placeholder="Why this order must be replaced"/></label>
      <button disabled={busy || !orderNumber.trim() || !reason.trim()} onClick={() => void replaceOrder()}>Confirm replacement</button>
      <button disabled={busy} onClick={() => setOpen(false)}>Keep original order</button>
    </div>}
    {error && <div className="clinical-notice clinical-error" role="alert">{error}</div>}
    {notice && <div className="clinical-notice">{notice}</div>}
  </div>;
}
