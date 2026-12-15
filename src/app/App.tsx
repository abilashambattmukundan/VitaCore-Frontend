import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, CalendarDays, ChevronDown,
  ChevronRight, CircleHelp, ClipboardList, Command, CreditCard,
  FileText, FlaskConical, HeartPulse, LayoutDashboard, Menu, Moon,
  Search, ShieldCheck, ShieldAlert, Sun, Users, X, Pill, ScanLine, Stethoscope, Link2,
  BedDouble, Settings2, GraduationCap, Landmark, Truck, BriefcaseBusiness, UserCog,
} from "lucide-react";
import { appointments, departmentStats, notifications, queue, serviceModules } from "./providers/dashboard-provider";
import { MetricCard } from "../components/dashboard/MetricCard";
import { Panel } from "../components/ui/Panel";
const PatientFamilyWorkspace = lazy(() => import("../features/patients/PatientFamilyWorkspace").then((module) => ({ default: module.PatientFamilyWorkspace })));
const PatientRegistryWorkspace = lazy(() => import("../features/patients/PatientRegistryWorkspace").then((module) => ({ default: module.PatientRegistryWorkspace })));
import "../features/patients/patient-registry.css";
const DoctorWorkspace = lazy(() => import("../features/doctors/DoctorWorkspace").then((module) => ({ default: module.DoctorWorkspace })));
const OperationsWorkspace = lazy(() => import("../features/operations/OperationsWorkspace").then((module) => ({ default: module.OperationsWorkspace })));
import "../features/operations/operations-workspace.css";
import "../features/doctors/doctor-workspace.css";
import "../features/patients/patient-family.css";
const DoctorDiscoveryWorkspace = lazy(() => import("../features/appointments/DoctorDiscoveryWorkspace").then((module) => ({ default: module.DoctorDiscoveryWorkspace })));
import "../features/appointments/doctor-discovery.css";
const HospitalConfigurationStudio = lazy(() => import("../features/configuration/HospitalConfigurationStudio").then((module) => ({ default: module.HospitalConfigurationStudio })));
import "../features/configuration/hospital-configuration.css";
const ClinicalWorkspace = lazy(() => import("../features/clinical/ClinicalWorkspace").then((module) => ({ default: module.ClinicalWorkspace })));
import "../features/clinical/clinical-workspace.css";
const NursingWorkspace = lazy(() => import("../features/nursing/NursingWorkspace").then((module) => ({ default: module.NursingWorkspace })));
import "../features/nursing/nursing-workspace.css";
const AdmissionWorkspace = lazy(() => import("../features/admissions/AdmissionWorkspace").then((module) => ({ default: module.AdmissionWorkspace })));
import "../features/admissions/admission-workspace.css";
const LaboratoryWorkspace = lazy(() => import("../features/laboratory/LaboratoryWorkspace").then((module) => ({ default: module.LaboratoryWorkspace })));
import "../features/laboratory/laboratory-workspace.css";
const RadiologyWorkspace = lazy(() => import("../features/radiology/RadiologyWorkspace").then((module) => ({ default: module.RadiologyWorkspace })));
import "../features/radiology/radiology-workspace.css";
const PharmacyWorkspace = lazy(() => import("../features/pharmacy/PharmacyWorkspace").then((module) => ({ default: module.PharmacyWorkspace })));
const InsuranceWorkspace = lazy(() => import("../features/insurance/InsuranceWorkspace").then((module) => ({ default: module.InsuranceWorkspace })));
const DiagnosticsWorkspace = lazy(() => import("../features/diagnostics/DiagnosticsWorkspace").then((module) => ({ default: module.DiagnosticsWorkspace })));
import "../features/insurance/insurance-workspace.css";
import "../features/diagnostics/diagnostics-workspace.css";
const BillingWorkspace = lazy(() => import("../features/billing/BillingWorkspace").then((module) => ({ default: module.BillingWorkspace })));
const WorkforceWorkspace = lazy(() => import("../features/workforce/WorkforceWorkspace").then((module) => ({ default: module.WorkforceWorkspace })));
const HRMSWorkspace = lazy(() => import("../features/hrms/HRMSWorkspace").then((module) => ({ default: module.HRMSWorkspace })));
const AccountsWorkspace = lazy(() => import("../features/accounts/AccountsWorkspace").then((module) => ({ default: module.AccountsWorkspace })));
const ProcurementWorkspace = lazy(() => import("../features/procurement/ProcurementWorkspace").then((module) => ({ default: module.ProcurementWorkspace })));
const ManagementWorkspace = lazy(() => import("../features/management/ManagementWorkspace").then((module) => ({ default: module.ManagementWorkspace })));
const VeterinaryWorkspace = lazy(() => import("../features/advanced-ecosystem/AdvancedEcosystemWorkspaces").then(module => ({default: module.VeterinaryWorkspace})));
const HomeHealthcareWorkspace = lazy(() => import("../features/advanced-ecosystem/AdvancedEcosystemWorkspaces").then(module => ({default: module.HomeHealthcareWorkspace})));
const MaternityWorkspace = lazy(() => import("../features/advanced-ecosystem/AdvancedEcosystemWorkspaces").then(module => ({default: module.MaternityWorkspace})));
import "../features/advanced-ecosystem/advanced-ecosystem.css";
import "../features/enterprise/enterprise-workspace.css";
const SmartQueueWorkspace = lazy(() => import("../features/queue/SmartQueueWorkspace").then((module) => ({ default: module.SmartQueueWorkspace })));
import "../features/queue/smart-queue.css";
const SentinelSecurityWorkspace = lazy(() => import("../features/security/SentinelSecurityWorkspace").then((module) => ({ default: module.SentinelSecurityWorkspace })));
import "../features/security/sentinel-security.css";
const PlatformWorkspace = lazy(() => import("../features/platform/PlatformWorkspace").then((module) => ({ default: module.PlatformWorkspace })));
import "../features/platform/platform-workspace.css";
import { useInstallPrompt } from "../pwa/useInstallPrompt";
import { useAuth } from "../features/auth/auth-context";
import type { AuthContextValue } from "../features/auth/auth-context";
import { AuthScreen } from "../features/auth/AuthScreen";
import { OrganizationUsersWorkspace } from "../features/organization/OrganizationUsersWorkspace";
const CareIntelligenceWorkspace = lazy(() => import("../features/intelligence/CareIntelligenceWorkspace").then((module) => ({ default: module.CareIntelligenceWorkspace })));
import "../features/intelligence/care-intelligence.css";
const IntegrationHubWorkspace = lazy(() => import("../features/integrations/IntegrationHubWorkspace").then((module) => ({ default: module.IntegrationHubWorkspace })));
const PatientSafetyWorkspace = lazy(() => import("../features/safety/PatientSafetyWorkspace").then((module) => ({ default: module.PatientSafetyWorkspace })));
const PatientPortalWorkspace = lazy(() => import("../features/patients/PatientPortalWorkspace").then((module) => ({ default: module.PatientPortalWorkspace })));
import "../features/patients/patient-portal.css";
import "../features/safety/patient-safety.css";
import "../features/integrations/integration-hub.css";
const MedicalRecordsWorkspace = lazy(() => import("../features/medical-records/MedicalRecordsWorkspace").then((module) => ({ default: module.MedicalRecordsWorkspace })));
import "../features/medical-records/medical-records-workspace.css";
import "../features/workforce/workforce-workspace.css";
import "../features/billing/billing-workspace.css";
import "../features/pharmacy/pharmacy-workspace.css";

function WorkspaceLoading() {
  return <div className="page-content workspace-loading" role="status" aria-live="polite"><div className="surface-panel">Loading workspace…</div></div>;
}

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Organization users", icon: UserCog, permission: "IDENTITY.USER_READ" },
  { label: "Patient registry", icon: Users, permission: "PATIENT.READ" },
  { label: "Patients & families", icon: Users },
  { label: "Patient Portal", icon: HeartPulse },
  { label: "Appointments", icon: CalendarDays },
  { label: "Doctor workspace", icon: Stethoscope },
  { label: "Hospital operations", icon: LayoutDashboard },
  { label: "Clinical workspace", icon: Stethoscope, permission: "CLINICAL.READ" },
  { label: "Nursing & care team", icon: HeartPulse },
  { label: "Patient safety", icon: ShieldAlert },
  { label: "Smart queue", icon: Activity },
  { label: "Admission & beds", icon: BedDouble },
  { label: "Laboratory", icon: FlaskConical },
  { label: "Radiology", icon: ScanLine },
  { label: "Pharmacy", icon: Pill },
  { label: "Diagnostics", icon: Activity },
  { label: "Insurance", icon: ShieldCheck },
  { label: "Medical records", icon: FileText },
  { label: "Billing", icon: CreditCard },
  { label: "Workforce", icon: ClipboardList },
  { label: "HRMS", icon: GraduationCap },
  { label: "Accounts", icon: Landmark },
  { label: "Procurement", icon: Truck },
  { label: "Management", icon: BriefcaseBusiness },
  { label: "Veterinary", icon: HeartPulse },
  { label: "Home healthcare", icon: Activity },
  { label: "Maternity services", icon: HeartPulse },
];

export default function App() {
  const auth = useAuth();
  if (auth.status !== "authenticated") return <AuthScreen auth={auth}/>;
  return <AuthenticatedApp auth={auth}/>;
}

function AuthenticatedApp({ auth }: { auth: AuthContextValue }) {
  const [dark,setDark] = useState(false);
  const {canInstall,installed,install} = useInstallPrompt();
  const [sidebarOpen,setSidebarOpen] = useState(false);
  const [active,setActive] = useState("Overview");
  const [search,setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        setSearch("");
        searchRef.current?.blur();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);
  const [noticeOpen,setNoticeOpen] = useState(false);
  const [profileOpen,setProfileOpen] = useState(false);
  const permissions = auth.selectedOrganization?.permissions ?? [];
  const filteredNavigation = navigation.filter(item => {
    const required = "permission" in item ? item.permission : undefined;
    const allowed = !required || permissions.includes(required) ||
      (required === "IDENTITY.USER_READ" && permissions.includes("IDENTITY.USER_MANAGE")) ||
      (required === "PATIENT.READ" && (permissions.includes("PATIENT.MANAGE") || permissions.includes("PATIENT.READ")));
    return allowed && item.label.toLowerCase().includes(search.toLowerCase());
  });

  return <div className={dark ? "app-shell dark" : "app-shell"}>
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    {sidebarOpen && <button className="scrim" aria-label="Close navigation" onClick={()=>setSidebarOpen(false)}/>}
    <aside className={sidebarOpen ? "sidebar sidebar-open" : "sidebar"}>
      <div className="brand-lockup"><div className="brand-mark"><HeartPulse size={21}/></div><div><strong>HuNova <span>VitaCore</span></strong><small>HEALTHCARE INTELLIGENCE</small></div><button className="icon-button sidebar-close" aria-label="Close menu" onClick={()=>setSidebarOpen(false)}><X size={18}/></button></div>
      <div className="tenant-card"><div className="tenant-avatar">{auth.selectedOrganization?.name.slice(0,2).toUpperCase() ?? "VC"}</div><div className="tenant-context">
        <select aria-label="Select organization" value={auth.selectedOrganization?.organizationId ?? ""} onChange={event=>auth.selectOrganization(event.target.value)}>
          <option value="" disabled>Select organization</option>
          {auth.identity?.organizations.map(org=><option key={org.organizationId} value={org.organizationId}>{org.name}</option>)}
        </select>
        <select className="branch-select" aria-label="Select branch" value={auth.selectedBranch?.branchId ?? ""} onChange={event=>auth.selectBranch(event.target.value)}>
          <option value="">No branch selected</option>
          {auth.selectedOrganization?.branches.map(branch=><option key={branch.branchId} value={branch.branchId}>{branch.name}</option>)}
        </select>
      </div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">{filteredNavigation.map(item=>{const Icon=item.icon;return <button key={item.label} className={active===item.label?"nav-item nav-active":"nav-item"} aria-current={active===item.label?"page":undefined} onClick={()=>{setActive(item.label);setSidebarOpen(false)}}><Icon size={17}/><span>{item.label}</span></button>})}</nav>
      <div className="nav-label secondary-label">PLATFORM</div>
      <button className={active==="Configuration Studio"?"nav-item nav-active":"nav-item"} onClick={()=>setActive("Configuration Studio")}><Settings2 size={17}/><span>Configuration Studio</span></button>
      <button className={active==="Sentinel Security"?"nav-item nav-active":"nav-item"} onClick={()=>setActive("Sentinel Security")}><ShieldCheck size={17}/><span>Sentinel Security</span><i className="status-dot"/></button>
      <button className={active==="Care Intelligence"?"nav-item nav-active":"nav-item"} onClick={()=>setActive("Care Intelligence")}><Activity size={17}/><span>Care Intelligence</span></button>
      <button className={active==="Integration Hub"?"nav-item nav-active":"nav-item"} onClick={()=>setActive("Integration Hub")}><Link2 size={17}/><span>Integration Hub</span></button>
      <div className="sidebar-bottom">
        <div className="support-card"><div className="support-icon"><CircleHelp size={17}/></div><div><strong>Need a hand?</strong><span>Visit VitaCore support</span></div><ChevronRight size={15}/></div>
        <button type="button" className="profile-row" aria-expanded={profileOpen} aria-controls="profile-menu" onClick={()=>setProfileOpen(!profileOpen)}><div className="profile-avatar">{(auth.identity?.displayName ?? "VitaCore").split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase()}</div><div className="profile-copy"><strong>{auth.identity?.displayName ?? "VitaCore user"}</strong><span>{auth.selectedOrganization?.roleName ?? auth.identity?.email ?? "Authenticated user"}</span></div><ChevronDown size={15}/></button>
        {profileOpen&&<div className="profile-menu" id="profile-menu"><button onClick={()=>setActive("My profile")}>My profile</button><button onClick={()=>setActive("Preferences")}>Preferences</button>{canInstall&&<button onClick={()=>void install()}>Install VitaCore</button>}{installed&&<button disabled>App installed</button>}<button onClick={()=>void auth.signOut()}>Sign out</button></div>}
      </div>
    </aside>
    <main id="main-content" className="main-area" tabIndex={-1}>
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={()=>setSidebarOpen(true)}><Menu size={20}/></button><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{active}</strong></div></div>
        <div className="topbar-actions"><label className="search-box"><Search size={16}/><input ref={searchRef} value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&filteredNavigation[0]){setActive(filteredNavigation[0].label);setSearch("");}}} placeholder="Search workspace..." aria-label="Search navigation"/><kbd>⌘ K</kbd></label><button className="icon-button theme-toggle" aria-label="Toggle theme" onClick={()=>setDark(!dark)}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
        <div className="notification-wrap"><button className="icon-button notification-button" aria-label="Notifications" onClick={()=>setNoticeOpen(!noticeOpen)}><Bell size={18}/><i/></button>{noticeOpen&&<div className="notification-popover"><strong>Notifications</strong>{notifications.map(item=><div className="notice-item" key={item.title}><b>{item.title}</b><span>{item.detail}</span></div>)}</div>}</div><div className="topbar-date"><CalendarDays size={15}/> Monday, 14 Dec</div></div>
      </header>
      <Suspense fallback={<WorkspaceLoading />}>{active === "Organization users" ? <OrganizationUsersWorkspace /> : active === "Patient registry" ? <PatientRegistryWorkspace /> : active === "Patients & families" ? <PatientFamilyWorkspace /> : active === "Doctor workspace" ? <DoctorWorkspace onNavigate={setActive} /> : active === "Hospital operations" ? <OperationsWorkspace onNavigate={setActive} /> : active === "Appointments" ? <DoctorDiscoveryWorkspace /> : active === "Clinical workspace" ? <ClinicalWorkspace /> : active === "Nursing & care team" ? <NursingWorkspace /> : active === "Smart queue" ? <SmartQueueWorkspace /> : active === "Admission & beds" ? <AdmissionWorkspace /> : active === "Laboratory" ? <LaboratoryWorkspace /> : active === "Radiology" ? <RadiologyWorkspace /> : active === "Pharmacy" ? <PharmacyWorkspace /> : active === "Diagnostics" ? <DiagnosticsWorkspace onNavigate={setActive} /> : active === "Insurance" ? <InsuranceWorkspace onNavigate={setActive} /> : active === "Medical records" ? <MedicalRecordsWorkspace /> : active === "Billing" || active === "Billing & insurance" ? <BillingWorkspace /> : active === "Workforce" ? <WorkforceWorkspace /> : active === "HRMS" ? <HRMSWorkspace onNavigate={setActive} /> : active === "Accounts" ? <AccountsWorkspace onNavigate={setActive} /> : active === "Procurement" ? <ProcurementWorkspace onNavigate={setActive} /> : active === "Management" ? <ManagementWorkspace onNavigate={setActive} /> : active === "Veterinary" ? <VeterinaryWorkspace /> : active === "Home healthcare" ? <HomeHealthcareWorkspace /> : active === "Maternity services" ? <MaternityWorkspace /> : active === "Configuration Studio" ? <HospitalConfigurationStudio /> : active === "Sentinel Security" ? <SentinelSecurityWorkspace /> : active === "Care Intelligence" ? <CareIntelligenceWorkspace /> : active === "Integration Hub" ? <IntegrationHubWorkspace /> : active === "Patient safety" ? <PatientSafetyWorkspace /> : active === "Patient Portal" ? <PatientPortalWorkspace /> : ["Hospital insights","All modules","My profile","Preferences","Sign out"].includes(active) ? <PlatformWorkspace page={active} onNavigate={setActive} dark={dark} onThemeChange={setDark} /> : <div className="page-content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="live-pulse"/> HOSPITAL OVERVIEW PREVIEW <span className="eyebrow-divider"/> MONDAY, 14 DECEMBER 2026</div><h1>Good morning, Alex <span className="wave">✳</span></h1><p>Here’s what’s happening across your hospital today.</p></div><div className="welcome-actions"><button className="button button-quiet" onClick={()=>setActive("All modules")}><Command size={15}/> Quick actions</button><button className="button button-primary" onClick={()=>setActive("Appointments")}><CalendarDays size={16}/> View schedule</button></div></section>
        <section className="hero-card"><div className="hero-copy"><div className="hero-tag"><span/> YOUR HOSPITAL, IN SYNC · PREVIEW</div><h2>Care moves better<br/>when everything <em>connects.</em></h2><p>One clear view of your people, patients and operations — so your team can focus on what matters most.</p><button className="hero-link" onClick={()=>setActive("Hospital insights")}>Explore hospital insights <ArrowUpRight size={16}/></button></div>
          <div className="hero-visual" aria-hidden="true"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-core"><HeartPulse size={49}/><span>V</span></div><div className="float-chip chip-one"><Activity size={15}/><span><b>Care activity</b><small>Queue preview</small></span><i/></div><div className="float-chip chip-two"><ShieldCheck size={15}/><span><b>Systems secure</b><small>All services online</small></span></div><div className="float-chip chip-three"><Users size={15}/><span><b>Connected care</b><small>Across departments</small></span></div></div>
        </section>
        <section className="metric-grid"><MetricCard label="Patients today" value="1,284" change="+12.8%" trend="up" footnote="vs. previous Monday" icon={<Users size={18}/>} spark={[18,24,20,34,26,40,36,48]}/><MetricCard label="Appointments" value="186" change="+8.2%" trend="up" footnote="42 still to arrive" icon={<CalendarDays size={18}/>} spark={[22,18,30,27,40,32,46,52]}/><MetricCard label="Occupied beds" value="78.4%" change="-2.4%" trend="down" footnote="214 of 273 beds" icon={<BedDouble size={18}/>} spark={[48,44,50,42,46,40,38,34]}/><MetricCard label="Avg. wait time" value="12 min" change="-18.6%" trend="up" footnote="Improved this week" icon={<Activity size={18}/>} spark={[44,38,42,32,30,26,22,18]}/></section>
        <section className="dashboard-grid">
          <Panel><div className="panel-heading"><div><span className="section-kicker">PATIENT FLOW</span><h3>Smart queue <span className="live-label"><i/> PREVIEW</span></h3><p>Preview of patient movement across departments</p></div><button className="text-action" onClick={()=>setActive("Smart queue")}>Open queue <ArrowUpRight size={14}/></button></div>
            <div className="queue-summary"><div><span className="queue-big">24</span><span>Waiting now</span></div><div className="queue-summary-divider"/><div><span className="queue-big">08</span><span>In consultation</span></div><div className="queue-summary-divider"/><div><span className="queue-big">06</span><span>Revisit queue</span></div></div>
            <div className="queue-list">{queue.map(person=><div className="queue-row" key={person.name}><div className="queue-avatar">{person.initials}</div><div className="queue-person"><strong>{person.name}</strong><span>{person.department} · {person.token}</span></div><span className={person.status==="Ready"?"pill pill-green":person.status==="Revisit"?"pill pill-violet":"pill pill-amber"}>{person.status}</span><span className="queue-time">{person.time}</span></div>)}</div>
          </Panel>
          <Panel><div className="panel-heading"><div><span className="section-kicker">YOUR DAY</span><h3>Upcoming appointments</h3><p>Today’s consultation schedule</p></div><button className="icon-button small-icon" aria-label="Open appointments" onClick={()=>setActive("Appointments")}><ArrowUpRight size={16}/></button></div>
            <div className="appointment-list">{appointments.map(item=><div className="appointment-row" key={item.name}><div className="appointment-time">{item.time}<small>{item.period}</small></div><div className="appointment-track"><i/></div><div className="appointment-info"><strong>{item.name}</strong><span>{item.specialty} · {item.doctor}</span></div><span className={item.status==="Confirmed"?"status-text status-green":"status-text"}>{item.status}</span></div>)}</div><button className="panel-footer-action" onClick={()=>setActive("Appointments")}>View full schedule <ChevronRight size={15}/></button>
          </Panel>
        </section>
        <section className="lower-grid">
          <Panel><div className="panel-heading"><div><span className="section-kicker">DEPARTMENT PULSE</span><h3>Today at a glance</h3><p>Activity across your care network</p></div><span className="select-period">Today</span></div><div className="department-list">{departmentStats.map(department=><div className="department-row" key={department.name}><div className="department-icon">{department.initial}</div><div className="department-name"><strong>{department.name}</strong><span>{department.subtitle}</span></div><div className="department-bar"><i style={{width:department.fill}}/></div><strong className="department-value">{department.value}</strong></div>)}</div></Panel>
          <Panel><div className="panel-heading"><div><span className="section-kicker">CONNECTED SERVICES</span><h3>Hospital modules</h3><p>Your operational ecosystem</p></div><button className="text-action" onClick={()=>setActive("All modules")}>All modules <ArrowUpRight size={14}/></button></div><div className="module-grid">{serviceModules.map(module=><button key={module.name} className="module-tile" onClick={()=>setActive(module.name==="Clinical"?"Clinical workspace":module.name==="Admissions"?"Admission & beds":module.name)}><span className={`module-icon module-${module.tone}`}>{module.icon}</span><span><b>{module.name}</b><small>{module.meta}</small></span><ChevronRight size={14}/></button>)}</div></Panel>
        </section>
        <footer className="app-footer"><span>© 2026 HuNova VitaCore</span><span>Connected care, thoughtfully delivered.</span><span><i/> Preview environment</span></footer>
      </div>}</Suspense>
    </main>
  </div>;
}
