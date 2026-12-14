import { useMemo, useState } from "react";
import { Activity, AlertTriangle, ArrowRight, BedDouble, CheckCircle2, ClipboardList, Clock3, LayoutDashboard, ShieldAlert, Users, Workflow } from "lucide-react";
import { getDepartmentPulse, getOperationsSummary, operationalDepartments, operationsSnapshot, type OperationalDepartment } from "./providers/operations-overview-provider";

interface OperationsWorkspaceProps { onNavigate: (workspace: string) => void; }
const percent = (value: number, total: number) => total ? Math.round(value / total * 100) : 0;

export function OperationsWorkspace({ onNavigate }: OperationsWorkspaceProps) {
  const [department, setDepartment] = useState<OperationalDepartment>("All departments");
  const summary = useMemo(() => getOperationsSummary(department), [department]);
  const pulse = useMemo(() => getDepartmentPulse(), []);
  const attentionItems = [
    ...(summary.urgent ? [{ id: "urgent", title: "Urgent queue entries", detail: summary.urgent + " urgent visit(s) require attention in the selected view.", action: "Smart queue", icon: AlertTriangle }] : []),
    ...(summary.lateOrAbsent ? [{ id: "attendance", title: "Staffing exceptions", detail: summary.lateOrAbsent + " late or absent attendance record(s) in the sample roster.", action: "Workforce", icon: Users }] : []),
    ...(summary.unavailableBeds ? [{ id: "beds", title: "Bed capacity constraints", detail: summary.unavailableBeds + " beds are reserved, cleaning or under maintenance.", action: "Admission & beds", icon: BedDouble }] : []),
    ...(summary.dischargePending ? [{ id: "discharge", title: "Discharges awaiting completion", detail: summary.dischargePending + " discharge(s) are pending in the ADT preview.", action: "Admission & beds", icon: ClipboardList }] : []),
  ];
  return <div className="operations-workspace">
    <section className="operations-hero">
      <div><span className="operations-eyebrow"><i/> HOSPITAL OPERATIONS · COMMAND CENTRE</span><h1>Every department,<br/><em>one operational view.</em></h1><p>Coordinate patient flow, capacity and workforce readiness from one place—without duplicating the systems that own each workflow.</p><div className="operations-hero-meta"><span><LayoutDashboard size={14}/> Hospital-wide overview</span><span><Clock3 size={14}/> Daily operational snapshot</span></div></div>
      <div className="operations-hero-card"><span>OPERATIONAL READINESS</span><b>{attentionItems.length ? "Attention required" : "Within preview thresholds"}</b><small>Derived from the connected sample workspaces</small><div className="operations-readiness-track"><i style={{width: percent(4-Math.min(attentionItems.length,4),4)+"%"}}/></div><small>{attentionItems.length} coordination signal(s) to review</small></div>
    </section>

    <div className="operations-preview-notice" role="note"><ShieldAlert size={16}/><span><b>Fictional operations preview.</b> This command centre reads the existing queue, admission/bed and workforce sample catalogues. It does not create a second queue, ADT, bed, notification, inventory or asset system. Counts are illustrative and are not live hospital telemetry.</span></div>

    <section className="operations-toolbar"><div><span className="operations-kicker">OPERATING SNAPSHOT</span><h2>Hospital performance at a glance</h2><p>Summary indicators are derived from the existing workspace providers.</p></div><label>Department view<select aria-label="Filter operations by department" value={department} onChange={event=>setDepartment(event.target.value as OperationalDepartment)}>{operationalDepartments.map(item=><option key={item}>{item}</option>)}</select></label></section>

    <section className="operations-metrics">
      <article><span><Activity size={16}/> Active patient flow</span><b>{summary.queueTotal}</b><small>{summary.waiting} waiting or checked in</small><button onClick={()=>onNavigate("Smart queue")}>Open queue <ArrowRight size={13}/></button></article>
      <article><span><BedDouble size={16}/> Bed occupancy</span><b>{percent(summary.occupiedBeds,summary.totalBeds)}%</b><small>{summary.occupiedBeds} occupied of {summary.totalBeds} sample beds</small><button onClick={()=>onNavigate("Admission & beds")}>Open ADT & beds <ArrowRight size={13}/></button></article>
      <article><span><Users size={16}/> Workforce present</span><b>{summary.staffPresent}/{summary.staffScheduled}</b><small>{summary.lateOrAbsent} late or absent records</small><button onClick={()=>onNavigate("Workforce")}>Open workforce <ArrowRight size={13}/></button></article>
      <article><span><Workflow size={16}/> Inpatient census</span><b>{summary.admissions}</b><small>{summary.dischargePending} discharge(s) pending</small><button onClick={()=>onNavigate("Admission & beds")}>Review admissions <ArrowRight size={13}/></button></article>
    </section>

    <section className="operations-panels">
      <article className="operations-panel"><div className="operations-panel-heading"><div><span className="operations-kicker">DEPARTMENT COORDINATION</span><h3>Patient flow pulse</h3><p>Queue indicators from the existing Smart Queue workspace</p></div><button onClick={()=>onNavigate("Smart queue")}>View queue <ArrowRight size={13}/></button></div>
        <div className="operations-department-list">{pulse.map(item=><div className="operations-department" key={item.name}><div><b>{item.name}</b><small>{item.total} sample entries · {item.waiting} waiting</small></div><div className="operations-bar"><i style={{width:percent(item.waiting,Math.max(item.total,1))+"%"}}/></div><strong>{item.urgent ? item.urgent+" urgent" : "Routine"}</strong></div>)}</div>
      </article>
      <article className="operations-panel"><div className="operations-panel-heading"><div><span className="operations-kicker">COORDINATION DESK</span><h3>Items needing attention</h3><p>Signals derived from the existing operational modules</p></div><AlertTriangle size={18}/></div>
        <div className="operations-attention-list">{attentionItems.map(item=>{const Icon=item.icon;return <div className="operations-attention" key={item.id}><span><Icon size={16}/></span><div><b>{item.title}</b><small>{item.detail}</small></div><button aria-label={"Open "+item.action} onClick={()=>onNavigate(item.action)}><ArrowRight size={14}/></button></div>;})}{attentionItems.length===0&&<div className="operations-empty"><CheckCircle2 size={18}/> No sample coordination exceptions.</div>}</div>
      </article>
    </section>

    <section className="operations-system-boundaries"><div><span className="operations-kicker">SYSTEM OWNERSHIP</span><h3>One source of truth per operational domain</h3><p>Operations brings the picture together; specialist workspaces continue to own their transactions.</p></div><div className="operations-domain-grid"><button onClick={()=>onNavigate("Smart queue")}><Activity size={17}/><span><b>Patient flow</b><small>Smart Queue owns tokens and status</small></span></button><button onClick={()=>onNavigate("Admission & beds")}><BedDouble size={17}/><span><b>ADT & capacity</b><small>Admission owns bed placement and discharge</small></span></button><button onClick={()=>onNavigate("Workforce")}><Users size={17}/><span><b>Workforce</b><small>Workforce owns shifts and attendance</small></span></button><button onClick={()=>onNavigate("Patient safety")}><ShieldAlert size={17}/><span><b>Safety & quality</b><small>Patient Safety owns incident review</small></span></button></div></section>
    <p className="operations-footnote">Asset management, inventory, facilities maintenance, blood bank, emergency department, insurance operations and enterprise notifications require their own approved backend contracts. They are not simulated here as if live. Operational actions must be completed in their owning module.</p>
  </div>;
}
