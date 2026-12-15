import { useEffect, useMemo, useState } from "react";
import { GitBranch, Replace } from "lucide-react";
import { createClinicalOrdersApi, type ClinicalOrder, type ClinicalOrderReplacementChain } from "./providers/clinical-orders-api";

type Props = { organizationId: string; branchId: string; order: ClinicalOrder; canReplace: boolean; onUpdated: () => void };

export function ClinicalOrderReplacementPanel({ organizationId, branchId, order, canReplace, onUpdated }: Props) {
  const api = useMemo(() => createClinicalOrdersApi({ organizationId, branchId }), [organizationId, branchId]);
  const [open, setOpen] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [chain, setChain] = useState<ClinicalOrderReplacementChain | null>(null);
  const [chainError, setChainError] = useState("");
  const [chainLoading, setChainLoading] = useState(false);
  const eligible = ["DRAFT", "SUBMITTED", "ACCEPTED", "IN_PROGRESS"].includes(order.statusCode);

  useEffect(() => {
    let active = true;
    setChainLoading(true);
    setChainError("");
    api.getReplacementChain(order.id)
      .then(value => { if (active) setChain(value); })
      .catch(cause => { if (active) setChainError(cause instanceof Error ? cause.message : "Unable to load replacement history."); })
      .finally(() => { if (active) setChainLoading(false); });
    return () => { active = false; };
  }, [api, order.id]);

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
    <section className="clinical-section" aria-label="Order replacement history">
      <div className="clinical-section-title"><div><span className="clinical-kicker">AUDIT TRAIL</span><h4>Replacement history</h4></div></div>
      {chainLoading && <p className="clinical-form-hint">Loading replacement history…</p>}
      {chainError && <div className="clinical-notice clinical-error" role="alert">{chainError}</div>}
      {chain && <div className="clinical-record-list">
        {chain.orders.map((item, index) => <article key={item.id}>
          <div className="clinical-encounter-top"><b>{index === 0 ? "Original order" : index === chain.orders.length - 1 ? "Current replacement" : "Previous replacement"}</b><span className="encounter-status">{item.statusCode.replaceAll("_", " ")}</span></div>
          <strong>{item.orderNumber} · {item.display}</strong>
          <small>{item.id} · {new Date(item.createdAtUtc).toLocaleString()}</small>
          {item.replacementReason && <p>Replacement reason: {item.replacementReason}</p>}
        </article>)}
        {chain.history.map(event => <article key={event.id}>
          <b>{event.actionCode.replaceAll("_", " ")}</b>
          <small>{event.fromStatusCode} → {event.toStatusCode} · v{event.orderVersion} · {new Date(event.occurredAtUtc).toLocaleString()}</small>
          {event.reason && <p>{event.reason}</p>}
          <small>Actor: {event.actorIdentityId}</small>
        </article>)}
      </div>}
    </section>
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
