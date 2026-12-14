import { useCallback, useEffect, useMemo, useState } from "react";
import { FileCheck2, Plus, RefreshCw } from "lucide-react";
import {
  createClinicalOrdersApi, type ClinicalOrder, type ClinicalOrderResult,
  type CreateClinicalOrderResultInput, type ClinicalOrderResultAcknowledgement,
} from "./providers/clinical-orders-api";

type Props = {
  organizationId: string; branchId: string; order: ClinicalOrder;
  canRead: boolean; canExecute: boolean; canReview: boolean; onUpdated: () => void;
};

export function ClinicalOrderResultsPanel({ organizationId, branchId, order, canRead, canExecute, canReview, onUpdated }: Props) {
  const api = useMemo(() => createClinicalOrdersApi({ organizationId, branchId }), [organizationId, branchId]);
  const [results, setResults] = useState<ClinicalOrderResult[]>([]);
  const [acknowledgements, setAcknowledgements] = useState<ClinicalOrderResultAcknowledgement[]>([]);
  const [acknowledgementNote, setAcknowledgementNote] = useState("");
  const [resultTypeCode, setResultTypeCode] = useState<CreateClinicalOrderResultInput["resultTypeCode"]>("VALUE");
  const [statusCode, setStatusCode] = useState<"PRELIMINARY" | "FINAL">("FINAL");
  const [display, setDisplay] = useState("");
  const [resultCode, setResultCode] = useState("");
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState("");
  const [interpretationCode, setInterpretationCode] = useState("NORMAL");
  const [summary, setSummary] = useState("");
  const [sourceReference, setSourceReference] = useState("");
  const [amendTarget, setAmendTarget] = useState<ClinicalOrderResult | null>(null);
  const [amendValue, setAmendValue] = useState("");
  const [amendSummary, setAmendSummary] = useState("");
  const [amendmentReason, setAmendmentReason] = useState("");
  const [entryInErrorReason, setEntryInErrorReason] = useState("");
  const [errorTarget, setErrorTarget] = useState<ClinicalOrderResult | null>(null);
  const [errorReason, setErrorReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    if (!canRead) return;
    setLoading(true); setError("");
    try {
      const rows = await api.listResults(order.id);
      setResults(rows);
      const current = [...rows].reverse().find(result =>
        ["FINAL", "AMENDED"].includes(result.statusCode) &&
        !rows.some(next => next.supersedesResultId === result.id),
      );
      setAcknowledgements(current ? await api.listResultAcknowledgements(order.id, current.id) : []);
    }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load order results."); }
    finally { setLoading(false); }
  }, [api, order.id, canRead]);

  useEffect(() => { void load(); }, [load]);

  const currentResult = [...results].reverse().find(result => !results.some(next => next.supersedesResultId === result.id));
  const currentFinal = currentResult && ["FINAL", "AMENDED"].includes(currentResult.statusCode) ? currentResult : undefined;

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); setNotice(message); setAmendTarget(null); setErrorTarget(null); await load(); onUpdated(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The result action failed."); }
    finally { setBusy(false); }
  }

  if (!canRead) return null;
  return <div className="clinical-order-results">
    <div className="clinical-section-title"><div><span className="clinical-kicker">RESULT RECORDS</span><h4>Results & amendments</h4></div>
      <button className="clinical-refresh" disabled={loading || busy} onClick={() => void load()}><RefreshCw size={14}/></button>
    </div>
    {error && <div className="clinical-notice clinical-error" role="alert">{error}</div>}
    {notice && <div className="clinical-notice">{notice}</div>}
    <div className="clinical-record-list">{results.map(result => <article key={result.id}>
      <div className="clinical-encounter-top"><b>{result.display}</b><span className="encounter-status">{result.statusCode.replaceAll("_"," ")}</span></div>
      <strong>{result.resultCode ?? result.resultTypeCode}{result.value ? ` · ${result.value}${result.unit ? " " + result.unit : ""}` : ""}</strong>
      {result.summary && <p>{result.summary}</p>}
      <small>{result.sourceCode} · {new Date(result.recordedAtUtc).toLocaleString()}{result.supersedesResultId ? " · Corrects " + result.supersedesResultId : ""}</small>
      {canExecute && result.id === currentFinal?.id && order.statusCode !== "CANCELLED" && order.statusCode !== "REJECTED" && (
        <>
          <button disabled={busy} onClick={() => {
            setAmendTarget(result); setAmendValue(result.value ?? ""); setAmendSummary(result.summary ?? "");
            setAmendmentReason("");
          }}>Amend result</button>
          <div className="clinical-create-grid">
            <label>Enter-in-error reason<input value={entryInErrorReason} onChange={e => setEntryInErrorReason(e.target.value)} placeholder="Required reason to invalidate this result"/></label>
            <button disabled={busy || !entryInErrorReason.trim()} onClick={() => void run(async () => {
              await api.markResultEnteredInError(order.id, result.id, entryInErrorReason.trim());
              setEntryInErrorReason("");
            }, "Result retained and marked entered in error; order reopened for correction.")}>Mark result entered in error</button>
          </div>
        </>
      )}
      {canExecute && result.id === currentResult?.id && result.statusCode !== "ENTERED_IN_ERROR" &&
        order.statusCode !== "CANCELLED" && order.statusCode !== "REJECTED" &&
        <button disabled={busy} onClick={() => { setAmendTarget(null); setErrorTarget(result); setErrorReason(""); }}>Enter in error</button>}
      {errorTarget?.id === result.id && <div className="clinical-create-grid">
        <label>Reason for entering in error<input value={errorReason} onChange={e => setErrorReason(e.target.value)} placeholder="Required reason"/></label>
        <button disabled={busy || !errorReason.trim()} onClick={() => void run(
          () => api.markResultEnteredInError(order.id, result.id, errorReason.trim()),
          "Result entered in error. A completed order was reopened when required.",
        )}>Confirm entry in error</button>
      </div>}
      {amendTarget?.id === result.id && <div className="clinical-create-grid">
        <label>Corrected value<input value={amendValue} onChange={e => setAmendValue(e.target.value)} placeholder="Updated result value"/></label>
        <label>Corrected summary<input value={amendSummary} onChange={e => setAmendSummary(e.target.value)} placeholder="Updated interpretation or report summary"/></label>
        <label>Amendment reason<input value={amendmentReason} onChange={e => setAmendmentReason(e.target.value)} placeholder="Required correction reason"/></label>
        <button disabled={busy || !amendmentReason.trim()} onClick={() => void run(() => api.amendResult(order.id, result.id, {
          resultTypeCode: result.resultTypeCode, display: result.display, resultCode: result.resultCode,
          value: amendValue.trim() || null, unit: result.unit, interpretationCode: result.interpretationCode,
          summary: amendSummary.trim() || null, sourceCode: result.sourceCode, sourceReference: result.sourceReference,
          observedAtUtc: result.observedAtUtc, amendmentReason: amendmentReason.trim(),
        }), "Result amendment recorded.")}>Save amendment</button>
      </div>}
    </article>)}{!results.length && <p className="clinical-empty">No result records have been recorded for this order.</p>}</div>

    {order.statusCode === "IN_PROGRESS" && canExecute && <div className="clinical-create-grid">
      <label>Result type<select value={resultTypeCode} onChange={e => setResultTypeCode(e.target.value as CreateClinicalOrderResultInput["resultTypeCode"])}>
        <option value="VALUE">Value</option><option value="REPORT">Report</option>
        <option value="IMAGE_REFERENCE">Image reference</option><option value="NOTE">Note</option>
      </select></label>
      <label>Result status<select value={statusCode} onChange={e => setStatusCode(e.target.value as "PRELIMINARY" | "FINAL")}>
        <option value="PRELIMINARY">Preliminary</option><option value="FINAL">Final</option>
      </select></label>
      <label>Display<input value={display} onChange={e => setDisplay(e.target.value)} placeholder="e.g. Haemoglobin"/></label>
      <label>Result code<input value={resultCode} onChange={e => setResultCode(e.target.value)} placeholder="Optional coded result"/></label>
      <label>Value<input value={value} onChange={e => setValue(e.target.value)} placeholder="Result value"/></label>
      <label>Unit<input value={unit} onChange={e => setUnit(e.target.value)} placeholder="Unit"/></label>
      <label>Interpretation<select value={interpretationCode} onChange={e => setInterpretationCode(e.target.value)}>
        <option value="NORMAL">Normal</option><option value="ABNORMAL">Abnormal</option>
        <option value="CRITICAL">Critical</option><option value="INDETERMINATE">Indeterminate</option>
      </select></label>
      <label>Summary<input value={summary} onChange={e => setSummary(e.target.value)} placeholder="Result summary or report conclusion"/></label>
      <label>Source reference<input value={sourceReference} onChange={e => setSourceReference(e.target.value)} placeholder="Required for image references"/></label>
      <button disabled={busy || !display.trim() || (resultTypeCode === "VALUE" && !value.trim()) || (resultTypeCode === "IMAGE_REFERENCE" && !sourceReference.trim()) || ((resultTypeCode === "REPORT" || resultTypeCode === "NOTE") && !summary.trim())} onClick={() => void run(() => api.createResult(order.id, {
        resultTypeCode, statusCode, display: display.trim(), resultCode: resultCode.trim() || null,
        value: value.trim() || null, unit: unit.trim() || null, interpretationCode,
        summary: summary.trim() || null, sourceCode: "MANUAL", sourceReference: sourceReference.trim() || null,
        observedAtUtc: new Date().toISOString(),
      }), "Clinical result recorded.")}><Plus size={14}/> Record result</button>
    </div>}
    {order.statusCode === "IN_PROGRESS" && canExecute && <>
      {currentFinal ? <button disabled={busy} onClick={() => void run(() => api.complete(order.id, currentFinal.id), "Order completed with the current final result.")}><FileCheck2 size={14}/> Complete with final result</button>
        : <p className="clinical-form-hint">A current final result is required before this laboratory or imaging order can be completed.</p>}
    </>}
    {order.statusCode === "COMPLETED" && currentFinal && <p className="clinical-form-hint">Current result: {currentFinal.id}. Corrections create a new result and update the order reference.</p>}
    {currentFinal && <section className="clinical-section">
      <div className="clinical-section-title"><div><span className="clinical-kicker">DEPARTMENT HANDOFF</span><h4>Result acknowledgements</h4></div></div>
      <p className="clinical-form-hint">Acknowledgement records receipt by a department member. It is not a clinical interpretation, verification or sign-off.</p>
      <div className="clinical-record-list">{acknowledgements.map(item => <article key={item.id}>
        <b>Acknowledged</b><small>{item.acknowledgedByIdentityId} · {new Date(item.acknowledgedAtUtc).toLocaleString()}</small>
        {item.note && <p>{item.note}</p>}
      </article>)}{!acknowledgements.length && <p className="clinical-empty">No department acknowledgement has been recorded for this current result.</p>}</div>
      {canReview && <div className="clinical-create-grid">
        <label>Acknowledgement note<input value={acknowledgementNote} onChange={e => setAcknowledgementNote(e.target.value)} placeholder="Optional handoff note"/></label>
        <button disabled={busy} onClick={() => void run(async () => {
          await api.acknowledgeResult(order.id, currentFinal.id, acknowledgementNote.trim() || null);
          setAcknowledgementNote("");
        }, "Department receipt acknowledgement recorded.")}>Acknowledge receipt</button>
      </div>}
    </section>}
    <p className="clinical-form-hint">Manual result entry only. No LIS or PACS connection is claimed by this workflow.</p>
  </div>;
}
