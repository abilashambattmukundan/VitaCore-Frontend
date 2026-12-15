export type IncidentSeverity="Low"|"Moderate"|"High"|"Critical";
export type IncidentStatus="Reported"|"Under review"|"Action assigned"|"Closed";
export type SafetyIncident={id:string;date:string;category:string;department:string;severity:IncidentSeverity;status:IncidentStatus;summary:string;owner:string;};
export const initialIncidents:SafetyIncident[]=[
{id:"PS-301",date:"2026-12-14",category:"Patient identification",department:"Outpatient",severity:"Moderate",status:"Under review",summary:"Identity cross-check step was missed in a fictional registration scenario.",owner:"Quality team"},
{id:"PS-300",date:"2026-12-14",category:"Medication near miss",department:"Pharmacy",severity:"High",status:"Action assigned",summary:"A sample medication selection discrepancy was intercepted before any administration.",owner:"Pharmacy lead"},
{id:"PS-299",date:"2026-12-13",category:"Patient fall",department:"East Wing",severity:"Critical",status:"Reported",summary:"Fictional fall incident entry for demonstrating review and escalation workflow.",owner:"Nursing supervisor"},
{id:"PS-298",date:"2026-12-12",category:"Equipment safety",department:"Radiology",severity:"Low",status:"Closed",summary:"Routine equipment safety check documented in the preview register.",owner:"Biomedical team"}
];
export const safetyIndicators=[
{label:"Incident review completion",value:84,unit:"%",target:95},
{label:"Safety rounds completed",value:91,unit:"%",target:100},
{label:"Medication reconciliation",value:96,unit:"%",target:98},
{label:"Corrective actions on time",value:78,unit:"%",target:90}
];
export const safetyCategories=["Patient identification","Medication near miss","Patient fall","Infection prevention","Equipment safety","Pressure injury","Other"];
