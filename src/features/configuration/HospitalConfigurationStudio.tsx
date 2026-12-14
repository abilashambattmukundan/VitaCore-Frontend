import { useMemo, useState } from "react";
import { Building2, Check, ChevronRight, CircleHelp, ClipboardCheck, Plus, RotateCcw, Save, ShieldCheck, Stethoscope, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { hospitalModels, initialDepartments, moduleCatalog, specialtyOptions, type HospitalModel } from "./providers/configuration-provider";

type Branch = { id: number; name: string; city: string };
const createId = () => Date.now() + Math.floor(Math.random() * 1000);

export function HospitalConfigurationStudio() {
  const [model, setModel] = useState<HospitalModel>("Multi-specialty network");
  const [organization, setOrganization] = useState("Northstar Health");
  const [specialties, setSpecialties] = useState<string[]>(hospitalModels.find(item => item.value === "Multi-specialty network")!.defaults);
  const [modules, setModules] = useState<string[]>(moduleCatalog.map(item => item.id));
  const [departments, setDepartments] = useState(initialDepartments);
  const [branches, setBranches] = useState<Branch[]>([{id:1,name:"Northstar Medical Centre",city:"Kozhikode"}]);
  const [departmentDraft, setDepartmentDraft] = useState("");
  const [branchName, setBranchName] = useState("");
  const [branchCity, setBranchCity] = useState("");
  const [savedAt, setSavedAt] = useState("");
  const [activeTab, setActiveTab] = useState<"profile"|"care"|"modules"|"locations">("profile");
  const [showReview, setShowReview] = useState(false);

  const selectedModel = hospitalModels.find(item => item.value === model)!;
  const suggestedModules = useMemo(() => Array.from(new Set([
    ...specialties.flatMap(id => specialtyOptions.find(item => item.id === id)?.modules ?? []),
    ...selectedModel.defaults
  ])), [specialties, selectedModel]);
  const enabledModuleCount = modules.length;

  const chooseModel = (value: HospitalModel) => {
    setModel(value);
    const preset = hospitalModels.find(item => item.value === value)!;
    setSpecialties(preset.defaults.filter(id => specialtyOptions.some(option => option.id === id)));
    setModules(current => Array.from(new Set([...current, ...preset.defaults.flatMap(id => specialtyOptions.find(option => option.id === id)?.modules ?? []), ...preset.defaults.filter(id => moduleCatalog.some(module => module.id === id))])));
  };
  const toggle = (value: string, values: string[], setter: (next: string[]) => void) => setter(values.includes(value) ? values.filter(item => item !== value) : [...values, value]);
  const addDepartment = () => { const value = departmentDraft.trim(); if (value && !departments.some(item => item.toLowerCase() === value.toLowerCase())) setDepartments(current => [...current, value]); setDepartmentDraft(""); };
  const addBranch = () => { if (!branchName.trim() || !branchCity.trim()) return; setBranches(current => [...current, {id:createId(),name:branchName.trim(),city:branchCity.trim()}]); setBranchName(""); setBranchCity(""); };
  const saveDraft = () => setSavedAt(new Date().toLocaleString());

  return <div className="config-workspace">
    <section className="config-hero"><div><span className="config-eyebrow">VITACORE PLATFORM · TENANT SETUP</span><h1>Shape care around<br/><em>your organisation.</em></h1><p>Configure the clinical model, specialties, services and locations that fit each customer — without forcing every hospital into the same workflow.</p></div><div className="config-hero-mark"><Building2 size={34}/><span>CONFIGURATION<br/>STUDIO</span></div></section>
    <div className="config-overview"><div><span className="config-kicker">ORGANISATION BLUEPRINT</span><h2>Hospital configuration</h2><p>Changes below are a local draft until a secure configuration API is connected.</p></div><div className="config-stats"><span><b>{specialties.length}</b> specialties</span><span><b>{enabledModuleCount}</b> enabled modules</span><span><b>{branches.length}</b> locations</span></div></div>
    <div className="config-layout">
      <aside className="config-tabs" aria-label="Configuration sections">
        <button className={activeTab==="profile"?"config-tab active": "config-tab"} onClick={()=>setActiveTab("profile")}><Building2 size={16}/> Organisation profile <ChevronRight size={14}/></button>
        <button className={activeTab==="care"?"config-tab active": "config-tab"} onClick={()=>setActiveTab("care")}><Stethoscope size={16}/> Care specialties <ChevronRight size={14}/></button>
        <button className={activeTab==="modules"?"config-tab active": "config-tab"} onClick={()=>setActiveTab("modules")}><ToggleRight size={16}/> Modules & services <ChevronRight size={14}/></button>
        <button className={activeTab==="locations"?"config-tab active": "config-tab"} onClick={()=>setActiveTab("locations")}><Building2 size={16}/> Branches & departments <ChevronRight size={14}/></button>
      </aside>
      <section className="config-panel">
        {activeTab==="profile" && <div className="config-section"><div className="config-section-heading"><div><span className="config-kicker">01 · IDENTITY</span><h3>Organisation profile</h3><p>Start with the organisation identity and operating model.</p></div><span className="config-step">01 / 04</span></div>
          <label className="config-field"><span>Organisation name</span><input value={organization} onChange={event=>setOrganization(event.target.value)} placeholder="Enter organisation name"/></label>
          <div className="config-field"><span>Choose hospital model</span><div className="config-model-grid">{hospitalModels.map(item=><button key={item.value} className={model===item.value?"config-model selected":"config-model"} onClick={()=>chooseModel(item.value)}><span className="config-model-check">{model===item.value?<Check size={13}/>:null}</span><strong>{item.value}</strong><small>{item.description}</small></button>)}</div></div>
          <div className="config-note"><CircleHelp size={16}/><span>Model presets only suggest an initial setup. You can add or remove specialties and modules in the next sections.</span></div>
        </div>}
        {activeTab==="care" && <div className="config-section"><div className="config-section-heading"><div><span className="config-kicker">02 · CLINICAL SCOPE</span><h3>Care specialties</h3><p>Select every specialty this organisation provides. Patients and workflows remain scoped to the configured services.</p></div><span className="config-step">02 / 04</span></div>
          {["Medical","Specialty clinics","Animal care","Shared services"].map(group=><div className="config-option-group" key={group}><h4>{group}</h4><div className="config-option-grid">{specialtyOptions.filter(item=>item.group===group).map(item=><button key={item.id} className={specialties.includes(item.id)?"config-option chosen":"config-option"} onClick={()=>toggle(item.id,specialties,setSpecialties)}><span>{specialties.includes(item.id)?<Check size={13}/>:<Plus size={13}/>}</span>{item.label}</button>)}</div></div>)}
          <div className="config-note"><ShieldCheck size={16}/><span>Specialty-specific access, clinical templates and licensing must be enforced by the backend, not by hiding frontend navigation alone.</span></div>
        </div>}
        {activeTab==="modules" && <div className="config-section"><div className="config-section-heading"><div><span className="config-kicker">03 · CAPABILITIES</span><h3>Modules & services</h3><p>Enable the operational capabilities this tenant is licensed and prepared to use.</p></div><span className="config-step">03 / 04</span></div>
          <div className="config-suggestion"><strong>Suggested by your current setup</strong><span>{suggestedModules.map(id=>moduleCatalog.find(item=>item.id===id)?.label).filter(Boolean).join(" · ") || "No suggestions yet"}</span><button onClick={()=>setModules(current=>Array.from(new Set([...current,...suggestedModules])))}>Enable suggestions</button></div>
          {["Patient access","Clinical","Diagnostics","Operations","Finance","Ecosystem"].map(group=><div className="config-module-group" key={group}><h4>{group}</h4>{moduleCatalog.filter(item=>item.group===group).map(item=><button className="config-module-row" key={item.id} onClick={()=>toggle(item.id,modules,setModules)}><span><strong>{item.label}</strong><small>{item.description}</small></span><span className={modules.includes(item.id)?"config-switch on":"config-switch"}>{modules.includes(item.id)?<ToggleRight size={22}/>:<ToggleLeft size={22}/>}</span></button>)}</div>)}
        </div>}
        {activeTab==="locations" && <div className="config-section"><div className="config-section-heading"><div><span className="config-kicker">04 · OPERATING STRUCTURE</span><h3>Branches & departments</h3><p>Define where care is delivered and how teams are grouped.</p></div><span className="config-step">04 / 04</span></div>
          <div className="config-subheading"><h4>Branches & locations</h4><span>{branches.length} configured</span></div><div className="config-add-branch"><input value={branchName} onChange={event=>setBranchName(event.target.value)} placeholder="Branch / clinic name"/><input value={branchCity} onChange={event=>setBranchCity(event.target.value)} placeholder="City"/><button onClick={addBranch} disabled={!branchName.trim()||!branchCity.trim()}><Plus size={14}/> Add</button></div>
          <div className="config-branch-list">{branches.map(branch=><div className="config-branch-row" key={branch.id}><span className="config-branch-icon"><Building2 size={16}/></span><span><strong>{branch.name}</strong><small>{branch.city}</small></span><button aria-label={"Remove "+branch.name} onClick={()=>setBranches(current=>current.filter(item=>item.id!==branch.id))}><Trash2 size={15}/></button></div>)}</div>
          <div className="config-subheading department-heading"><h4>Departments</h4><span>{departments.length} configured</span></div><div className="config-add-department"><input value={departmentDraft} onChange={event=>setDepartmentDraft(event.target.value)} onKeyDown={event=>event.key==="Enter"&&addDepartment()} placeholder="Add a department"/><button onClick={addDepartment} disabled={!departmentDraft.trim()}><Plus size={14}/> Add department</button></div>
          <div className="config-department-list">{departments.map(item=><span key={item}>{item}<button aria-label={"Remove "+item} onClick={()=>setDepartments(current=>current.filter(value=>value!==item))}><span>×</span></button></span>)}</div>
        </div>}
        <div className="config-panel-footer"><button className="config-reset" onClick={()=>{setModel("Multi-specialty network");setOrganization("Northstar Health");setSpecialties(hospitalModels.find(item=>item.value==="Multi-specialty network")!.defaults);setModules(moduleCatalog.map(item=>item.id));setDepartments(initialDepartments);setBranches([{id:1,name:"Northstar Medical Centre",city:"Kozhikode"}]);setSavedAt("");}}><RotateCcw size={14}/> Reset draft</button><button className="config-review" onClick={()=>setShowReview(true)}><ClipboardCheck size={15}/> Review configuration</button><button className="config-save" onClick={saveDraft}><Save size={15}/> Save local draft</button></div>
        {savedAt && <p className="config-saved"><Check size={14}/> Local draft updated {savedAt}. It is not saved to a server.</p>}
      </section>
    </div>
    {showReview && <div className="config-review-overlay" onMouseDown={event=>{if(event.target===event.currentTarget)setShowReview(false);}}><section className="config-review-modal" role="dialog" aria-modal="true" aria-labelledby="config-review-title"><div className="config-section-heading"><div><span className="config-kicker">CONFIGURATION SUMMARY</span><h3 id="config-review-title">Review your blueprint</h3></div><button onClick={()=>setShowReview(false)} aria-label="Close review">×</button></div><div className="config-review-summary"><p><small>ORGANISATION</small><strong>{organization || "Unnamed organisation"}</strong></p><p><small>OPERATING MODEL</small><strong>{model}</strong></p><p><small>CARE SPECIALTIES ({specialties.length})</small><strong>{specialties.map(id=>specialtyOptions.find(item=>item.id===id)?.label).join(", ") || "None selected"}</strong></p><p><small>ENABLED MODULES ({modules.length})</small><strong>{modules.map(id=>moduleCatalog.find(item=>item.id===id)?.label).filter(Boolean).join(", ") || "None selected"}</strong></p><p><small>BRANCHES ({branches.length})</small><strong>{branches.map(item=>item.name+" · "+item.city).join("; ") || "None configured"}</strong></p><p><small>DEPARTMENTS ({departments.length})</small><strong>{departments.join(", ") || "None configured"}</strong></p></div><div className="config-review-footer"><button onClick={()=>setShowReview(false)}>Continue editing</button><button onClick={()=>{saveDraft();setShowReview(false);}}>Save local draft</button></div></section></div>}
  </div>;
}
