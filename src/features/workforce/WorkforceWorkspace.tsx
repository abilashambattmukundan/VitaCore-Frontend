import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, Clock3, Plus, RefreshCw, Search, ShieldCheck, Users, X } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import {
  createWorkforceApi, type AttendanceRecord, type ShiftAssignment, type ShiftTemplate,
  type WorkforceLeaveRequest, type WorkforceOrganizationUser, type WorkforceStaff,
} from "./providers/workforce-provider";

type Tab = "People" | "Attendance" | "Shifts" | "Leave";
const today = () => new Date().toISOString().slice(0, 10);
const key = () => globalThis.crypto?.randomUUID?.() ?? `attendance-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const statusLabel = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/^./, x => x.toUpperCase());

export function WorkforceWorkspace() {
  const auth = useAuth();
  const organizationId = auth.selectedOrganization?.organizationId ?? "";
  const branchId = auth.selectedBranch?.branchId ?? "";
  const permissions = auth.selectedOrganization?.permissions ?? [];
  const canStaffRead = permissions.includes("STAFF.READ") || permissions.includes("STAFF.MANAGE");
  const canStaffManage = permissions.includes("STAFF.MANAGE");
  const canUserRead = permissions.includes("IDENTITY.USER_READ") || permissions.includes("IDENTITY.USER_MANAGE");
  const canShiftRead = permissions.includes("SHIFT.READ") || permissions.includes("SHIFT.MANAGE");
  const canShiftManage = permissions.includes("SHIFT.MANAGE");
  const canAttendanceRead = permissions.includes("ATTENDANCE.READ") || permissions.includes("ATTENDANCE.MANAGE");
  const canAttendanceManage = permissions.includes("ATTENDANCE.MANAGE");
  const canLeaveReview = permissions.includes("WORKFORCE.LEAVE_REVIEW") && canStaffRead;
  const api = useMemo(() => organizationId && branchId ? createWorkforceApi({ organizationId, branchId }) : null,
    [organizationId, branchId]);

  const [tab, setTab] = useState<Tab>("People");
  const [staff, setStaff] = useState<WorkforceStaff[]>([]);
  const [users, setUsers] = useState<WorkforceOrganizationUser[]>([]);
  const [shifts, setShifts] = useState<ShiftTemplate[]>([]);
  const [assignments, setAssignments] = useState<ShiftAssignment[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leave, setLeave] = useState<WorkforceLeaveRequest[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [staffDialog, setStaffDialog] = useState(false);
  const [shiftDialog, setShiftDialog] = useState(false);
  const [assignmentDialog, setAssignmentDialog] = useState(false);
  const [leaveDialog, setLeaveDialog] = useState(false);
  const [identityId, setIdentityId] = useState("");
  const [employeeNumber, setEmployeeNumber] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [employmentType, setEmploymentType] = useState<WorkforceStaff["employmentType"]>("FULL_TIME");
  const [joinedOn, setJoinedOn] = useState(today());
  const [shiftCode, setShiftCode] = useState("");
  const [shiftName, setShiftName] = useState("");
  const [startsAt, setStartsAt] = useState("08:00");
  const [endsAt, setEndsAt] = useState("16:00");
  const [departmentCode, setDepartmentCode] = useState("");
  const [assignmentStaff, setAssignmentStaff] = useState("");
  const [assignmentShift, setAssignmentShift] = useState("");
  const [assignmentDate, setAssignmentDate] = useState(today());
  const [cancelReasons, setCancelReasons] = useState<Record<string, string>>({});
  const [leaveStaff, setLeaveStaff] = useState("");
  const [leaveType, setLeaveType] = useState("ANNUAL");
  const [leaveStart, setLeaveStart] = useState(today());
  const [leaveEnd, setLeaveEnd] = useState(today());
  const [leaveReason, setLeaveReason] = useState("");
  const [reviewReason, setReviewReason] = useState("");

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!api) { setLoading(false); setError("Select an authorized organization and branch to access workforce records."); return; }
    setLoading(true); setError("");
    setStaff([]); setUsers([]); setShifts([]); setAssignments([]); setAttendance([]); setLeave([]);
    const jobs: Promise<void>[] = [];
    const safely = async <T,>(request: Promise<T>, setter: (value: T) => void) => {
      try { setter(await request); }
      catch (cause) { if (!signal?.aborted) setError(cause instanceof Error ? cause.message : "A workforce service could not be loaded."); }
    };
    if (canStaffRead) jobs.push(safely(api.listStaff(signal), setStaff));
    if (canUserRead && canStaffManage) jobs.push(safely(api.listOrganizationUsers(signal), setUsers));
    if (canShiftRead) {
      jobs.push(safely(api.listShifts(signal), setShifts));
      jobs.push(safely(api.listAssignments(undefined, undefined, signal), setAssignments));
    }
    if (canAttendanceRead) jobs.push(safely(api.listAttendance(today(), signal), setAttendance));
    if (canStaffRead) jobs.push(safely(api.listLeaveRequests(signal), setLeave));
    await Promise.all(jobs);
    if (!signal?.aborted) setLoading(false);
  }, [api, canStaffRead, canStaffManage, canUserRead, canShiftRead, canAttendanceRead]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const staffMap = useMemo(() => new Map(staff.map(x => [x.id, x])), [staff]);
  const shiftMap = useMemo(() => new Map(shifts.map(x => [x.id, x])), [shifts]);
  const activeStaff = staff.filter(x => x.statusCode === "ACTIVE");
  const availableUsers = users.filter(user => user.isActive && user.branches.some(branch => branch.branchId === branchId) &&
    !staff.some(profile => profile.externalIdentityId === user.identityId));
  const filteredStaff = staff.filter(x => [x.employeeNumber, x.displayName, x.jobTitle, x.employmentType]
    .join(" ").toLowerCase().includes(query.toLowerCase()));
  const presentCount = attendance.filter(x => x.statusCode === "PRESENT" || x.statusCode === "LATE").length;
  const pendingLeave = leave.filter(x => x.statusCode === "PENDING").length;
  const assignedToday = assignments.filter(x => x.shiftDate === today() && x.statusCode === "SCHEDULED").length;

  const run = async (action: () => Promise<unknown>, message: string) => {
    setBusy(true); setError(""); setNotice("");
    try { await action(); await load(); setNotice(message); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "The workforce action could not be completed."); }
    finally { setBusy(false); }
  };

  const addStaff = () => {
    if (!api || !identityId || !employeeNumber.trim() || !displayName.trim() || !jobTitle.trim()) return;
    void run(() => api.createStaff({ externalIdentityId: identityId, employeeNumber: employeeNumber.trim(),
      displayName: displayName.trim(), jobTitle: jobTitle.trim(), employmentType, joinedOn }),
      "Staff profile created and linked to the existing organization identity.");
    setStaffDialog(false); setIdentityId(""); setEmployeeNumber(""); setDisplayName(""); setJobTitle("");
  };
  const addShift = () => {
    if (!api || !shiftCode.trim() || !shiftName.trim() || startsAt === endsAt) return;
    void run(() => api.createShift({ shiftCode: shiftCode.trim(), displayName: shiftName.trim(),
      startsAt, endsAt, departmentCode: departmentCode.trim() || null }), "Shift template created.");
    setShiftDialog(false); setShiftCode(""); setShiftName(""); setDepartmentCode("");
  };
  const addAssignment = () => {
    if (!api || !assignmentStaff || !assignmentShift) return;
    void run(() => api.createAssignment({ staffProfileId: assignmentStaff, shiftTemplateId: assignmentShift, shiftDate: assignmentDate }),
      "Shift assigned to the staff member.");
    setAssignmentDialog(false); setAssignmentStaff(""); setAssignmentShift("");
  };
  const addLeave = () => {
    if (!api || !leaveStaff || !leaveReason.trim() || leaveEnd < leaveStart) return;
    void run(() => api.createLeaveRequest({ staffProfileId: leaveStaff, leaveTypeCode: leaveType,
      startsOn: leaveStart, endsOn: leaveEnd, reason: leaveReason.trim() }), "Leave request submitted for review.");
    setLeaveDialog(false); setLeaveReason("");
  };
  const attendanceFor = (assignmentId: string) => attendance.find(x => x.shiftAssignmentId === assignmentId);

  return <div className="workforce-workspace">
    <section className="wf-hero"><div><span className="wf-eyebrow"><i/> PEOPLE OPERATIONS · WORKFORCE</span><h1>People make<br/><em>care happen.</em></h1><p>Manage branch staff profiles, roster assignments, attendance and leave through authorized workforce services.</p></div><aside><Users size={26}/><b>Workforce operations</b><small>Live branch records</small>{canStaffManage && <button onClick={() => setStaffDialog(true)}><Plus size={15}/> Add staff profile</button>}</aside></section>
    <div className="wf-safety"><ShieldCheck size={17}/><span><b>Operational controls.</b> Attendance in this stage is manually recorded and audited; no biometric device, payroll engine, statutory filing or professional licence verification is connected.</span></div>
    {error && <div className="wf-notice"><AlertTriangle size={15}/><span>{error}</span><button onClick={() => void load()} aria-label="Retry"><RefreshCw size={14}/></button></div>}
    {notice && <div className="wf-notice"><Check size={15}/><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss"><X size={14}/></button></div>}
    <section className="wf-metrics"><article><span>Active staff</span><b>{staff.filter(x => x.statusCode === "ACTIVE").length}</b><small>Registered for this branch</small></article><article><span>Attendance today</span><b>{presentCount}</b><small>Manual check-in records</small></article><article><span>Scheduled today</span><b>{assignedToday}</b><small>Active shift assignments</small></article><article><span>Pending leave</span><b>{pendingLeave}</b><small>Awaiting authorized review</small></article></section>
    <nav className="wf-tabs">{(["People","Attendance","Shifts","Leave"] as Tab[]).map(item => <button key={item} className={tab === item ? "active" : ""} onClick={() => { setTab(item); setNotice(""); }}>{item}</button>)}</nav>
    {loading && <p className="wf-muted">Loading authorized workforce records…</p>}
    {tab === "People" && <section className="wf-panel"><div className="wf-panel-head"><div><span className="wf-kicker">EMPLOYEE DIRECTORY</span><h2>People & profiles</h2><p>Profiles link to existing organization identities and branch memberships.</p></div>{canStaffManage && <button className="wf-primary" disabled={!canUserRead} onClick={() => setStaffDialog(true)}><Plus size={14}/> Add staff</button>}</div><div className="wf-toolbar"><label><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search employee, ID or role"/></label></div><div className="wf-people-grid">{filteredStaff.map(person => <article key={person.id}><div className="wf-person-top"><span className="wf-avatar">{person.displayName.split(" ").map(x => x[0]).slice(0,2).join("").toUpperCase()}</span><span className={"wf-status " + person.statusCode.toLowerCase()}>{statusLabel(person.statusCode)}</span></div><h3>{person.displayName}</h3><p>{person.jobTitle}</p><div className="wf-person-details"><span>{person.employeeNumber}</span><span>{person.employmentType.replaceAll("_"," ")}</span><span>Joined {person.joinedOn}</span></div></article>)}</div>{!filteredStaff.length && <p className="wf-empty">No staff profiles are registered for this branch.</p>}</section>}
    {tab === "Attendance" && <section className="wf-panel"><div className="wf-panel-head"><div><span className="wf-kicker">TIME & ATTENDANCE</span><h2>Daily attendance</h2><p>{today()} · Manual records linked to scheduled shifts.</p></div><Clock3 size={22}/></div><div className="wf-attendance-list">{assignments.filter(x => x.shiftDate === today() && x.statusCode === "SCHEDULED").map(assignment => { const person = staffMap.get(assignment.staffProfileId); const shift = shiftMap.get(assignment.shiftTemplateId); const record = attendanceFor(assignment.id); return <article key={assignment.id}><span className="wf-avatar">{person?.displayName.split(" ").map(x => x[0]).slice(0,2).join("").toUpperCase() ?? "—"}</span><div><b>{person?.displayName ?? "Staff profile"}</b><small>{person?.employeeNumber} · {shift?.displayName ?? "Shift"}</small></div><div className="wf-time"><Clock3 size={14}/>{record ? new Date(record.checkedInAtUtc).toLocaleTimeString() : "Not checked in"}<small>{record?.checkedOutAtUtc ? "Checked out" : record ? "Checked in" : "Awaiting check-in"}</small></div>{record ? <span className={"wf-status " + record.statusCode.toLowerCase()}>{statusLabel(record.statusCode)}</span> : <span className="wf-status pending">Pending</span>}{canAttendanceManage && <div>{!record && <button className="wf-primary" disabled={busy} onClick={() => void run(() => api!.checkIn(assignment.id, today(), key()), "Manual check-in recorded.")}>Check in</button>}{record && !record.checkedOutAtUtc && <button className="wf-primary" disabled={busy} onClick={() => void run(() => api!.checkOut(record.id), "Manual check-out recorded.")}>Check out</button>}</div>}</article>; })}</div>{!assignments.some(x => x.shiftDate === today() && x.statusCode === "SCHEDULED") && <p className="wf-empty">No active shift assignments are scheduled for today.</p>}</section>}
    {tab === "Shifts" && <section className="wf-panel"><div className="wf-panel-head"><div><span className="wf-kicker">ROSTER MANAGEMENT</span><h2>Shift templates & assignments</h2><p>Local branch shift templates and date-based staff assignments.</p></div>{canShiftManage && <button className="wf-primary" onClick={() => setShiftDialog(true)}><Plus size={14}/> Add shift</button>}</div><div className="wf-shift-grid">{shifts.map(shift => <article key={shift.id}><div><Clock3 size={18}/><span>{shift.shiftCode}</span></div><h3>{shift.displayName}</h3><b>{shift.startsAt} — {shift.endsAt}</b><small>{shift.departmentCode ?? "All departments"}</small></article>)}</div><div className="wf-panel-head"><div><span className="wf-kicker">STAFF ROSTER</span><h2>Assignments</h2></div>{canShiftManage && <button className="wf-primary" disabled={!activeStaff.length || !shifts.length} onClick={() => setAssignmentDialog(true)}><Plus size={14}/> Assign shift</button>}</div><div className="wf-leave-list">{assignments.map(item => <article key={item.id}><div><b>{staffMap.get(item.staffProfileId)?.displayName ?? "Staff profile"}</b><small>{staffMap.get(item.staffProfileId)?.employeeNumber}</small></div><div><b>{shiftMap.get(item.shiftTemplateId)?.displayName ?? "Shift"}</b><small>{item.shiftDate}</small></div><span className={"wf-status " + item.statusCode.toLowerCase()}>{statusLabel(item.statusCode)}</span>{canShiftManage && item.statusCode === "SCHEDULED" && <div className="wf-review-actions"><input aria-label={"Cancellation reason " + item.id} value={cancelReasons[item.id] ?? ""} onChange={e => setCancelReasons(current => ({ ...current, [item.id]: e.target.value }))} placeholder="Required cancellation reason"/><button disabled={busy || !cancelReasons[item.id]?.trim()} onClick={() => void run(() => api!.cancelAssignment(item.id, cancelReasons[item.id].trim()), "Shift assignment cancelled.")}>Cancel shift</button></div>}</article>)}</div></section>}
    {tab === "Leave" && <section className="wf-panel"><div className="wf-panel-head"><div><span className="wf-kicker">TIME OFF MANAGEMENT</span><h2>Leave requests</h2><p>Requests are reviewed by a different authorized staff member.</p></div>{canStaffManage && <button className="wf-primary" disabled={!activeStaff.length} onClick={() => setLeaveDialog(true)}><Plus size={14}/> New request</button>}</div><div className="wf-leave-list">{leave.map(item => <article key={item.id}><div><b>{staffMap.get(item.staffProfileId)?.displayName ?? "Staff profile"}</b><small>{item.leaveTypeCode} · {item.startsOn} — {item.endsOn}</small></div><div><b>{item.reason}</b><small>{item.reviewReason ?? "Awaiting review"}</small></div><span className={"wf-status " + item.statusCode.toLowerCase()}>{statusLabel(item.statusCode)}</span>{canLeaveReview && item.statusCode === "PENDING" && <div className="wf-review-actions"><input aria-label={"Review reason " + item.id} value={reviewReason} onChange={e => setReviewReason(e.target.value)} placeholder="Decision reason"/><button disabled={busy || !reviewReason.trim()} onClick={() => void run(() => api!.reviewLeaveRequest(item.id, true, reviewReason.trim()), "Leave request approved.")}>Approve</button><button disabled={busy || !reviewReason.trim()} onClick={() => void run(() => api!.reviewLeaveRequest(item.id, false, reviewReason.trim()), "Leave request rejected.")}>Reject</button></div>}</article>)}</div>{!leave.length && <p className="wf-empty">No leave requests are recorded.</p>}</section>}
    <section className="wf-safety"><AlertTriangle size={16}/><span>Payroll calculation/disbursement, tax and statutory deductions, credential verification, biometric devices, overtime rules and external HRMS integrations are not part of this connected workforce slice.</span></section>

    {staffDialog && <div className="wf-backdrop"><section className="wf-modal" role="dialog" aria-modal="true" aria-labelledby="wf-staff-title"><div className="wf-modal-head"><div><span className="wf-kicker">EMPLOYEE DIRECTORY</span><h2 id="wf-staff-title">Register staff profile</h2><p>Links an existing organization user; it does not create a login identity.</p></div><button onClick={() => setStaffDialog(false)} aria-label="Close"><X size={17}/></button></div><label>Organization identity<select value={identityId} onChange={e => setIdentityId(e.target.value)}><option value="">Select an active branch user</option>{availableUsers.map(user => <option key={user.identityId} value={user.identityId}>{user.displayName ?? user.email ?? user.identityId}</option>)}</select></label><label>Employee number<input value={employeeNumber} onChange={e => setEmployeeNumber(e.target.value)} /></label><label>Display name<input value={displayName} onChange={e => setDisplayName(e.target.value)} /></label><label>Job title<input value={jobTitle} onChange={e => setJobTitle(e.target.value)} /></label><div className="wf-form-grid"><label>Employment type<select value={employmentType} onChange={e => setEmploymentType(e.target.value as WorkforceStaff["employmentType"])}><option value="FULL_TIME">Full-time</option><option value="PART_TIME">Part-time</option><option value="CONTRACT">Contract</option><option value="TEMPORARY">Temporary</option></select></label><label>Joined on<input type="date" value={joinedOn} onChange={e => setJoinedOn(e.target.value)}/></label></div><div className="wf-modal-actions"><button onClick={() => setStaffDialog(false)}>Cancel</button><button className="wf-primary" disabled={busy || !identityId || !employeeNumber.trim() || !displayName.trim() || !jobTitle.trim()} onClick={addStaff}>Save staff profile</button></div></section></div>}
    {shiftDialog && <div className="wf-backdrop"><section className="wf-modal" role="dialog" aria-modal="true" aria-labelledby="wf-shift-title"><div className="wf-modal-head"><div><span className="wf-kicker">SHIFT TEMPLATES</span><h2 id="wf-shift-title">Create shift</h2></div><button onClick={() => setShiftDialog(false)} aria-label="Close"><X size={17}/></button></div><label>Shift code<input value={shiftCode} onChange={e => setShiftCode(e.target.value)}/></label><label>Display name<input value={shiftName} onChange={e => setShiftName(e.target.value)}/></label><div className="wf-form-grid"><label>Starts at<input type="time" value={startsAt} onChange={e => setStartsAt(e.target.value)}/></label><label>Ends at<input type="time" value={endsAt} onChange={e => setEndsAt(e.target.value)}/></label></div><label>Department code (optional)<input value={departmentCode} onChange={e => setDepartmentCode(e.target.value)}/></label><div className="wf-modal-actions"><button onClick={() => setShiftDialog(false)}>Cancel</button><button className="wf-primary" disabled={busy || !shiftCode.trim() || !shiftName.trim() || startsAt === endsAt} onClick={addShift}>Save shift</button></div></section></div>}
    {assignmentDialog && <div className="wf-backdrop"><section className="wf-modal" role="dialog" aria-modal="true" aria-labelledby="wf-assignment-title"><div className="wf-modal-head"><div><span className="wf-kicker">ROSTER MANAGEMENT</span><h2 id="wf-assignment-title">Assign shift</h2></div><button onClick={() => setAssignmentDialog(false)} aria-label="Close"><X size={17}/></button></div><label>Staff member<select value={assignmentStaff} onChange={e => setAssignmentStaff(e.target.value)}><option value="">Select staff</option>{activeStaff.map(person => <option key={person.id} value={person.id}>{person.displayName} · {person.employeeNumber}</option>)}</select></label><label>Shift template<select value={assignmentShift} onChange={e => setAssignmentShift(e.target.value)}><option value="">Select shift</option>{shifts.map(shift => <option key={shift.id} value={shift.id}>{shift.displayName} · {shift.startsAt}–{shift.endsAt}</option>)}</select></label><label>Shift date<input type="date" value={assignmentDate} onChange={e => setAssignmentDate(e.target.value)}/></label><div className="wf-modal-actions"><button onClick={() => setAssignmentDialog(false)}>Cancel</button><button className="wf-primary" disabled={busy || !assignmentStaff || !assignmentShift} onClick={addAssignment}>Assign shift</button></div></section></div>}
    {leaveDialog && <div className="wf-backdrop"><section className="wf-modal" role="dialog" aria-modal="true" aria-labelledby="wf-leave-title"><div className="wf-modal-head"><div><span className="wf-kicker">TIME OFF MANAGEMENT</span><h2 id="wf-leave-title">New leave request</h2></div><button onClick={() => setLeaveDialog(false)} aria-label="Close"><X size={17}/></button></div><label>Staff member<select value={leaveStaff} onChange={e => setLeaveStaff(e.target.value)}><option value="">Select staff</option>{activeStaff.map(person => <option key={person.id} value={person.id}>{person.displayName}</option>)}</select></label><label>Leave type<select value={leaveType} onChange={e => setLeaveType(e.target.value)}>{["ANNUAL","SICK","PERSONAL","MATERNITY_PATERNITY","COMPENSATORY"].map(type => <option key={type} value={type}>{statusLabel(type)}</option>)}</select></label><div className="wf-form-grid"><label>From<input type="date" value={leaveStart} onChange={e => setLeaveStart(e.target.value)}/></label><label>To<input type="date" value={leaveEnd} onChange={e => setLeaveEnd(e.target.value)}/></label></div><label>Reason<input value={leaveReason} onChange={e => setLeaveReason(e.target.value)}/></label><div className="wf-modal-actions"><button onClick={() => setLeaveDialog(false)}>Cancel</button><button className="wf-primary" disabled={busy || !leaveStaff || !leaveReason.trim() || leaveEnd < leaveStart} onClick={addLeave}>Submit request</button></div></section></div>}
  </div>;
}
