import { useMemo, useState } from "react";
import { ArrowUpRight, FileCheck2, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { getCoverageUsage, insuranceClaims, insurancePolicies } from "./providers/insurance-provider";

type Props = { onNavigate: (page: string) => void };
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export function InsuranceWorkspace({ onNavigate }: Props) {
  const [query, setQuery] = useState("");
  const [coverage, setCoverage] = useState("All coverage");
  const policies = useMemo(() => insurancePolicies.filter((policy) =>
    (coverage === "All coverage" || policy.coverageType === coverage) &&
    (policy.patientName + " " + policy.patientId + " " + policy.payer + " " + policy.familyId).toLowerCase().includes(query.toLowerCase())), [coverage, query]);
  const claims = insuranceClaims.filter((claim) => (claim.patientName + " " + claim.payer + " " + claim.id).toLowerCase().includes(query.toLowerCase()));
  const pending = insuranceClaims.filter((claim) => ["Draft", "Submitted", "Under review"].includes(claim.status));
  const totalLimit = insurancePolicies.reduce((sum, policy) => sum + policy.annualLimit, 0);
  const totalUsed = insurancePolicies.reduce((sum, policy) => sum + policy.usedAmount, 0);

  return <main className="insurance-workspace">
    <section className="insurance-hero"><div><span className="insurance-eyebrow"><i /> COVERAGE & PAYER SERVICES</span><h1>Coverage with<br/><em>clarity and confidence.</em></h1><p>Review policy membership, coverage utilisation and payer claim progress alongside the patient financial record.</p></div><div className="insurance-hero-card"><ShieldCheck size={26}/><b>Insurance services</b><small>Read-only coordination view</small><button onClick={() => onNavigate("Billing")} >Open billing & claims <ArrowUpRight size={14}/></button></div></section>
    <div className="insurance-safety" role="note"><ShieldAlert size={17}/><span><b>Preview data — not an eligibility or coverage determination.</b> Policy and claim records are fictional, masked sample data. No payer, TPA, eligibility, pre-authorisation or claims network is connected. Confirm coverage directly with the insurer before care or financial decisions.</span></div>
    <section className="insurance-metrics"><article><span>Policy members</span><b>{insurancePolicies.length}</b><small>Sample membership records</small></article><article><span>Illustrative coverage limits</span><b>{money(totalLimit)}</b><small>Not a verified benefit</small></article><article><span>Recorded utilisation</span><b>{money(totalUsed)}</b><small>Sample values only</small></article><article><span>Claims in progress</span><b>{pending.length}</b><small>Draft, submitted or review</small></article></section>
    <section className="insurance-panel"><header><div><span className="insurance-kicker">MEMBERSHIP DIRECTORY</span><h2>Policy & member coverage</h2><p>Search by member, patient, payer or family reference.</p></div><div className="insurance-controls"><label><Search size={15}/><input aria-label="Search insurance records" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search member or payer"/></label><select aria-label="Filter coverage type" value={coverage} onChange={(event) => setCoverage(event.target.value)}><option>All coverage</option><option>Individual</option><option>Family</option></select></div></header>
      <div className="insurance-policy-grid">{policies.map((policy) => <article key={policy.id}><div className="insurance-policy-top"><span><ShieldCheck size={16}/>{policy.coverageType} plan</span><small>{policy.id}</small></div><h3>{policy.payer}</h3><p>{policy.patientName} · {policy.patientId}</p><div className="insurance-member-id">Member reference <b>{policy.memberIdMasked}</b></div><div className="insurance-usage"><div><span>Illustrative annual utilisation</span><b>{getCoverageUsage(policy)}%</b></div><i><span style={{ width: getCoverageUsage(policy) + "%" }}/></i></div><footer><span>Used {money(policy.usedAmount)}</span><b>Limit {money(policy.annualLimit)}</b></footer><small>Family reference: {policy.familyId}</small></article>)}</div>
      {policies.length === 0 && <p className="insurance-empty">No policy members match these filters.</p>}
    </section>
    <section className="insurance-panel"><header><div><span className="insurance-kicker">PAYER COORDINATION</span><h2>Claim status overview</h2><p>Read-only summary of the billing-owned claim lifecycle.</p></div><button className="insurance-link" onClick={() => onNavigate("Billing")}>Manage in Billing <ArrowUpRight size={14}/></button></header>
      <div className="insurance-claims">{claims.map((claim) => <article key={claim.id}><FileCheck2 size={18}/><div><b>{claim.id} · {claim.patientName}</b><small>{claim.payer} · {claim.submittedOn} · {claim.preauthorization}</small></div><div><b>{money(claim.requested)}</b><small>Requested · {money(claim.approved)} approved</small></div><span className={"insurance-status " + claim.status.toLowerCase().replaceAll(" ", "-")}>{claim.status}</span></article>)}{claims.length === 0 && <p className="insurance-empty">No claims match your search.</p>}</div>
    </section>
    <p className="insurance-footnote">Policy and claim records are sourced from the existing Billing provider. This workspace does not create a second payer ledger or claim engine. Eligibility, benefit rules, exclusions, pre-authorisation, documents and adjudication require an authenticated insurer integration.</p>
  </main>;
}
