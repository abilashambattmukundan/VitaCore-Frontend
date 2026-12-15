export type IntelligenceSignal={id:string;title:string;finding:string;metric:string;period:string;domain:"Patient flow"|"Diagnostics"|"Capacity"|"Workforce"|"Medication";impact:"Operational"|"Data quality";};
export const intelligenceSignals:IntelligenceSignal[]=[
{id:"INS-01",title:"Morning queue pressure",finding:"General Medicine shows the largest illustrative waiting-room load in the sample period.",metric:"18 min average wait",period:"09:00–11:00",domain:"Patient flow",impact:"Operational"},
{id:"INS-02",title:"Diagnostic turnaround variance",finding:"Laboratory turnaround varies across the fictional test catalogue; review staffing and specimen handoffs.",metric:"42 min median TAT",period:"Last 7 days",domain:"Diagnostics",impact:"Operational"},
{id:"INS-03",title:"Bed capacity watch",finding:"East Wing occupancy is approaching the configured planning threshold in the sample data.",metric:"86% occupancy",period:"Current snapshot",domain:"Capacity",impact:"Operational"},
{id:"INS-04",title:"Roster coverage gap",finding:"Two outpatient shifts show an illustrative coverage gap against the planned roster.",metric:"2 shifts",period:"Next 7 days",domain:"Workforce",impact:"Operational"},
{id:"INS-05",title:"Medication catalogue quality",finding:"Several sample formulary entries are missing a standard terminology mapping.",metric:"7 unmapped entries",period:"Catalogue review",domain:"Medication",impact:"Data quality"}
];
export const intelligenceQuality=[
{label:"Patient identity linkage",value:96,detail:"Fictional profile references linked"},
{label:"Encounter completeness",value:91,detail:"Required fields in sample encounters"},
{label:"Terminology mapping",value:78,detail:"Sample diagnosis and medication codes"},
{label:"Integration feed freshness",value:0,detail:"No live clinical feeds connected"}
];
export const intelligenceModels=[
{id:"MODEL-001",name:"Queue demand forecast",purpose:"Estimate outpatient workload by service line",version:"0.4.0-sandbox",state:"Sandbox",owner:"Operations analytics",guardrail:"Staff planning only; no patient-level triage"},
{id:"MODEL-002",name:"Diagnostic turnaround monitor",purpose:"Highlight aggregate laboratory workflow variation",version:"0.2.1-preview",state:"Evaluation",owner:"Diagnostics analytics",guardrail:"Operational review only; no result interpretation"},
{id:"MODEL-003",name:"Capacity planning estimator",purpose:"Explore aggregate bed and workforce capacity scenarios",version:"0.1.0-draft",state:"Draft",owner:"Hospital operations",guardrail:"Planning support only; no admission or discharge decision"}
];
