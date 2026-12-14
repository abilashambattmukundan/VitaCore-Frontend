import { useMemo, useState } from "react";
import {
  Activity, ArrowDownToLine, ArrowUpRight, BadgeCheck, CalendarDays,
  Check, ChevronDown, ChevronRight, CirclePlus, ClipboardList, FileText,
  Heart, IdCard, LockKeyhole, MoreHorizontal, Plus, Search, ShieldCheck,
  ShieldPlus, UploadCloud, UserRound, Users, WalletCards, X,
} from "lucide-react";

type FamilyMember = {
  id: string;
  initials: string;
  name: string;
  relation: string;
  age: number;
  bloodGroup: string;
  status: "Verified" | "Pending";
  color: string;
  nationalId: string;
};

const initialMembers: FamilyMember[] = [
  { id: "VC-1001", initials: "AM", name: "Alex Morgan", relation: "Family head", age: 38, bloodGroup: "O+", status: "Verified", color: "mint", nationalId: "XXXX XXXX 4821" },
  { id: "VC-1002", initials: "SM", name: "Sophie Morgan", relation: "Spouse", age: 35, bloodGroup: "A+", status: "Verified", color: "lavender", nationalId: "XXXX XXXX 1936" },
  { id: "VC-1003", initials: "LM", name: "Lucas Morgan", relation: "Child", age: 9, bloodGroup: "B+", status: "Pending", color: "peach", nationalId: "Not linked" },
  { id: "VC-1004", initials: "EM", name: "Ella Morgan", relation: "Child", age: 6, bloodGroup: "O+", status: "Verified", color: "blue", nationalId: "XXXX XXXX 7284" },
];

type Tab = "overview" | "insurance" | "records";

export function PatientFamilyWorkspace() {
  const [members, setMembers] = useState(initialMembers);
  const [selectedId, setSelectedId] = useState("VC-1001");
  const [tab, setTab] = useState<Tab>("overview");
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [showVerify, setShowVerify] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRelation, setNewRelation] = useState("Child");
  const [newAge, setNewAge] = useState("1");
  const [insuranceFile, setInsuranceFile] = useState("");
  const [notice, setNotice] = useState("");

  const selected = members.find((member) => member.id === selectedId) ?? members[0];
  const filtered = useMemo(
    () => members.filter((member) => member.name.toLowerCase().includes(query.toLowerCase())),
    [members, query],
  );

  function addMember() {
    if (!newName.trim()) return;
    const id = `VC-${1001 + members.length}`;
    const initials = newName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
    setMembers((current) => [...current, {
      id, initials, name: newName.trim(), relation: newRelation, age: Number(newAge) || 1,
      bloodGroup: "Not recorded", status: "Pending", color: "blue", nationalId: "Not linked",
    }]);
    setSelectedId(id);
    setNewName("");
    setShowAdd(false);
    setNotice("Family member added to this demonstration profile.");
  }

  return <div className="page-content patient-workspace">
    <section className="patient-heading">
      <div>
        <div className="eyebrow"><span className="live-pulse"/> PATIENT & FAMILY SERVICES <span className="eyebrow-divider"/> SECURE HEALTH PROFILE</div>
        <h1>Your health, <em>connected.</em></h1>
        <p>One family identity for care access, health records and insurance details.</p>
      </div>
      <button className="button button-primary" onClick={() => setShowAdd(true)}><CirclePlus size={16}/> Add family member</button>
    </section>

    <section className="family-banner">
      <div className="family-banner-icon"><Users size={23}/></div>
      <div className="family-banner-copy"><span>YOUR FAMILY HEALTH ID</span><strong>FAM-NH-2048-7319</strong><small>4 family profiles · Created 12 Aug 2026</small></div>
      <div className="family-banner-status"><BadgeCheck size={16}/> Family identity active</div>
      <button className="family-banner-action" onClick={() => setNotice("Family ID copied in this prototype.")}> <ArrowDownToLine size={15}/> Download family card</button>
    </section>

    {notice && <div className="patient-notice"><Check size={15}/>{notice}<button aria-label="Dismiss" onClick={() => setNotice("")}><X size={14}/></button></div>}

    <div className="family-layout">
      <aside className="family-roster surface-panel">
        <div className="roster-heading"><div><span className="section-kicker">FAMILY MEMBERS</span><h3>People in your care</h3></div><span className="roster-count">{members.length}</span></div>
        <label className="roster-search"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a family member"/></label>
        <div className="member-list">
          {filtered.map((member) => <button key={member.id} className={selectedId === member.id ? "member-option member-selected" : "member-option"} onClick={() => setSelectedId(member.id)}>
            <span className={`member-avatar avatar-${member.color}`}>{member.initials}</span>
            <span className="member-option-copy"><b>{member.name}</b><small>{member.relation} · {member.age} yrs</small><i className={member.status === "Verified" ? "member-verified" : "member-pending"}>{member.status === "Verified" ? "Identity verified" : "Verification needed"}</i></span>
            <ChevronRight size={15}/>
          </button>)}
          {filtered.length === 0 && <div className="roster-empty">No family members match your search.</div>}
        </div>
        <button className="add-member-quiet" onClick={() => setShowAdd(true)}><Plus size={15}/> Add another member</button>
        <div className="roster-security"><LockKeyhole size={16}/><span><b>Private family space</b><small>Only authorised family members can access linked records.</small></span></div>
      </aside>

      <div className="family-main-column">
        <section className="member-profile surface-panel">
          <div className="member-profile-top">
            <div className={`member-large-avatar avatar-${selected.color}`}>{selected.initials}</div>
            <div className="member-profile-name"><span className="section-kicker">FAMILY HEALTH PROFILE</span><h2>{selected.name}</h2><p>{selected.relation} <span>·</span> {selected.age} years <span>·</span> {selected.id}</p></div>
            <button className="icon-button profile-more" aria-label="More profile actions"><MoreHorizontal size={18}/></button>
          </div>
          <div className="identity-strip">
            <div><IdCard size={17}/><span><small>National ID / medical card</small><b>{selected.nationalId}</b></span></div>
            <span className={selected.status === "Verified" ? "identity-status identity-ok" : "identity-status identity-pending"}>{selected.status === "Verified" ? <BadgeCheck size={14}/> : <Activity size={14}/>} {selected.status}</span>
            {selected.status !== "Verified" && <button onClick={() => setShowVerify(true)}>Complete verification <ArrowUpRight size={13}/></button>}
          </div>
          <div className="profile-facts">
            <div><span>Patient ID</span><b>{selected.id}</b></div>
            <div><span>Blood group</span><b>{selected.bloodGroup}</b></div>
            <div><span>Family role</span><b>{selected.relation}</b></div>
            <div><span>Care access</span><b className="care-access"><ShieldCheck size={13}/> Family linked</b></div>
          </div>
          <div className="family-tabs">
            <button className={tab === "overview" ? "family-tab active-tab" : "family-tab"} onClick={() => setTab("overview")}>Overview</button>
            <button className={tab === "insurance" ? "family-tab active-tab" : "family-tab"} onClick={() => setTab("insurance")}>Insurance & coverage</button>
            <button className={tab === "records" ? "family-tab active-tab" : "family-tab"} onClick={() => setTab("records")}>Health records</button>
          </div>
          {tab === "overview" && <div className="member-overview">
            <div className="mini-stat"><span>Upcoming visits</span><strong>02</strong><small>Next: 18 Dec 2026</small></div>
            <div className="mini-stat"><span>Active prescriptions</span><strong>01</strong><small>1 refill available</small></div>
            <div className="mini-stat"><span>Recent reports</span><strong>04</strong><small>Latest: 10 Dec 2026</small></div>
            <div className="care-reminder"><div><CalendarDays size={17}/></div><span><b>Keep care on track</b><small>Book a visit with a specialist or manage an existing appointment.</small></span><button onClick={() => setShowBooking(true)}>Book visit <ArrowUpRight size={14}/></button></div>
          </div>}
          {tab === "insurance" && <div className="insurance-content">
            <div className="insurance-card"><div className="insurance-card-top"><span><ShieldPlus size={17}/> FAMILY HEALTH COVER</span><span className="coverage-active">ACTIVE</span></div><strong>Northstar Family Protect</strong><small>Policy number · NFP-••••-4820</small><div className="coverage-amount"><span>Available family cover</span><b>₹ 4,80,000 <small>of ₹ 5,00,000</small></b></div><div className="coverage-bar"><i/></div><div className="coverage-footer"><span>Policy holder: Alex Morgan</span><span>Renews 31 Mar 2027</span></div></div>
            <div className="insurance-side"><div className="upload-insurance"><div className="upload-icon"><UploadCloud size={20}/></div><b>Add an insurance document</b><small>Upload a policy card, schedule or pre-authorisation letter.</small><label className="upload-button">Choose file<input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(event) => setInsuranceFile(event.target.files?.[0]?.name ?? "")}/></label>{insuranceFile && <span className="uploaded-name"><Check size={13}/>{insuranceFile}</span>}</div><div className="insurance-note"><LockKeyhole size={15}/><span>Documents are private in this prototype. Secure storage and insurer verification require backend integration.</span></div></div>
          </div>}
          {tab === "records" && <div className="records-content">
            {[{title:"Annual health assessment",type:"Clinical summary",date:"10 Dec 2026",icon:<ClipboardList size={17}/>},{title:"Complete blood count",type:"Laboratory report",date:"08 Dec 2026",icon:<Activity size={17}/>},{title:"Vaccination record",type:"Immunisation",date:"22 Nov 2026",icon:<ShieldCheck size={17}/>}].map((record) => <div className="record-row" key={record.title}><span className="record-icon">{record.icon}</span><span><b>{record.title}</b><small>{record.type} · {record.date}</small></span><button aria-label={`Open ${record.title}`} onClick={() => setNotice(`${record.title} is a sample record in this prototype.`)}><FileText size={15}/> View</button></div>)}
            <p className="records-disclaimer">Records shown are fictional samples. Clinical records must be fetched through authenticated, consent-aware services.</p>
          </div>}
        </section>

        <section className="family-bottom-grid">
          <div className="surface-panel quick-access"><div className="panel-heading"><div><span className="section-kicker">CARE ACCESS</span><h3>What would you like to do?</h3><p>Common family healthcare services</p></div></div>
            <div className="quick-action-grid"><button onClick={() => setShowBooking(true)}><span className="quick-action-icon teal"><CalendarDays size={18}/></span><b>Book appointment</b><small>Choose a doctor or service</small><ChevronRight size={14}/></button><button onClick={() => setTab("records")}><span className="quick-action-icon violet"><FileText size={18}/></span><b>View health records</b><small>Reports and prescriptions</small><ChevronRight size={14}/></button><button onClick={() => setTab("insurance")}><span className="quick-action-icon amber"><WalletCards size={18}/></span><b>Manage insurance</b><small>Family and individual cover</small><ChevronRight size={14}/></button><button onClick={() => setShowVerify(true)}><span className="quick-action-icon blue"><IdCard size={18}/></span><b>Verify identity</b><small>Link a medical identity</small><ChevronRight size={14}/></button></div>
          </div>
          <div className="surface-panel family-consent"><div className="consent-icon"><Heart size={19}/></div><span className="section-kicker">FAMILY-CENTRED CARE</span><h3>Care stays connected.</h3><p>Family members can be linked to one family ID while keeping individual medical records, consent and insurance coverage clearly separated.</p><div className="consent-points"><span><Check size={13}/> Individual health records</span><span><Check size={13}/> Shared family coverage options</span><span><Check size={13}/> Role-based family access</span></div></div>
        </section>
      </div>
    </div>

    {showAdd && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowAdd(false)}><div className="patient-modal" role="dialog" aria-modal="true" aria-labelledby="add-member-title"><div className="modal-heading"><div><span className="section-kicker">FAMILY PROFILE</span><h3 id="add-member-title">Add a family member</h3><p>Create a linked profile. Identity verification can be completed separately.</p></div><button className="icon-button" onClick={() => setShowAdd(false)} aria-label="Close"><X size={17}/></button></div><label>Full name<input value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Enter legal name"/></label><div className="modal-field-row"><label>Relationship<select value={newRelation} onChange={(event) => setNewRelation(event.target.value)}><option>Child</option><option>Spouse</option><option>Parent</option><option>Sibling</option><option>Other dependent</option></select></label><label>Age<input type="number" min="0" max="120" value={newAge} onChange={(event) => setNewAge(event.target.value)}/></label></div><div className="modal-hint"><LockKeyhole size={14}/> National identity details are collected only through a secure verification service, not this demo form.</div><div className="modal-actions"><button className="button button-quiet" onClick={() => setShowAdd(false)}>Cancel</button><button className="button button-primary" disabled={!newName.trim()} onClick={addMember}>Add member <Plus size={14}/></button></div></div></div>}

    {showVerify && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowVerify(false)}><div className="patient-modal" role="dialog" aria-modal="true"><div className="modal-heading"><div><span className="section-kicker">SECURE IDENTITY</span><h3>Verify {selected.name}</h3><p>Connect a national ID or recognised medical card.</p></div><button className="icon-button" onClick={() => setShowVerify(false)} aria-label="Close"><X size={17}/></button></div><div className="verification-steps"><span><IdCard size={18}/><b>Identity provider</b><small>National ID / medical card</small></span><ChevronRight size={15}/><span><ShieldCheck size={18}/><b>Consent & verification</b><small>Authorised secure provider</small></span></div><div className="modal-hint"><LockKeyhole size={14}/> Live identity verification is not connected. No identity number should be entered into this prototype.</div><div className="modal-actions"><button className="button button-quiet" onClick={() => setShowVerify(false)}>Close</button><button className="button button-primary" onClick={() => {setShowVerify(false);setNotice("Identity provider integration is pending backend configuration.");}}>Continue to provider <ArrowUpRight size={14}/></button></div></div></div>}

    {showBooking && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowBooking(false)}><div className="patient-modal" role="dialog" aria-modal="true"><div className="modal-heading"><div><span className="section-kicker">APPOINTMENT SERVICES</span><h3>Book a care visit</h3><p>Choose the type of care you need for {selected.name}.</p></div><button className="icon-button" onClick={() => setShowBooking(false)} aria-label="Close"><X size={17}/></button></div><div className="booking-specialties">{["General medicine","Dental care","Dermatology & skincare","Veterinary services","Multi-specialty consultation","Diagnostics"].map((specialty) => <button key={specialty} onClick={() => {setShowBooking(false);setNotice(`${specialty} selected. Provider availability will appear after scheduling APIs are connected.`);}}><UserRound size={16}/>{specialty}<ChevronRight size={14}/></button>)}</div><div className="modal-hint"><Activity size={14}/> Specialty catalog and appointment availability are configurable by each healthcare organisation.</div></div></div>}
  </div>;
}
