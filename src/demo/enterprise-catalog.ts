export type CandidateStage = "Applied" | "Screening" | "Interview" | "Offer" | "Hired";
export interface Candidate { id:string; name:string; role:string; department:string; stage:CandidateStage; appliedOn:string; }
export interface LearningRecord { id:string; title:string; category:string; assigned:number; completed:number; dueOn:string; }
export interface PerformanceCycle { id:string; name:string; period:string; participants:number; completed:number; }
export interface AccountRecord { code:string; name:string; group:"Asset"|"Liability"|"Income"|"Expense"|"Equity"; balance:number; }
export interface JournalEntry { id:string; date:string; description:string; debit:number; credit:number; status:"Draft"|"Pending review"|"Posted"; }
export interface Vendor { id:string; name:string; category:string; rating:"Preferred"|"Approved"|"Review"; leadDays:number; }
export interface Requisition { id:string; department:string; requester:string; items:string; amount:number; status:"Draft"|"Submitted"|"Approved"|"Ordered"|"Received"; date:string; }
export const candidates:Candidate[]=[
{id:"CAN-4101",name:"Ananya Krishnan",role:"Registered Nurse",department:"Nursing",stage:"Interview",appliedOn:"2026-12-08"},
{id:"CAN-4102",name:"Rohan Mathew",role:"Finance Executive",department:"Finance",stage:"Screening",appliedOn:"2026-12-09"},
{id:"CAN-4103",name:"Fathima Basheer",role:"Lab Technologist",department:"Laboratory",stage:"Applied",appliedOn:"2026-12-10"},
{id:"CAN-4104",name:"Joel Varghese",role:"IT Support Engineer",department:"Technology",stage:"Offer",appliedOn:"2026-12-11"},
{id:"CAN-4105",name:"Meera Nambiar",role:"Pharmacist",department:"Pharmacy",stage:"Hired",appliedOn:"2026-12-12"}
];
export const learningRecords:LearningRecord[]=[
{id:"LRN-101",title:"Patient privacy & data protection",category:"Compliance",assigned:86,completed:74,dueOn:"2027-01-15"},
{id:"LRN-102",title:"Workplace safety fundamentals",category:"Safety",assigned:64,completed:51,dueOn:"2027-01-20"},
{id:"LRN-103",title:"Clinical communication",category:"Professional development",assigned:42,completed:28,dueOn:"2027-02-01"},
{id:"LRN-104",title:"Information security awareness",category:"Compliance",assigned:92,completed:89,dueOn:"2027-01-10"}
];
export const performanceCycles:PerformanceCycle[]=[
{id:"PER-2026-H2",name:"Mid-year performance review",period:"Jul–Dec 2026",participants:78,completed:53},
{id:"PER-2026-Q4",name:"Department objectives",period:"Oct–Dec 2026",participants:24,completed:18}
];
export const accounts:AccountRecord[]=[
{code:"1000",name:"Operating bank",group:"Asset",balance:4850000},
{code:"1100",name:"Patient receivables",group:"Asset",balance:1275000},
{code:"2000",name:"Trade payables",group:"Liability",balance:685000},
{code:"2100",name:"Accrued payroll",group:"Liability",balance:920000},
{code:"3000",name:"Retained earnings",group:"Equity",balance:3120000},
{code:"4000",name:"Clinical service revenue",group:"Income",balance:6850000},
{code:"4100",name:"Diagnostic service revenue",group:"Income",balance:1420000},
{code:"5000",name:"Staff costs",group:"Expense",balance:3250000},
{code:"5100",name:"Medical supplies",group:"Expense",balance:780000},
{code:"5200",name:"Facilities & utilities",group:"Expense",balance:365000}
];
export const journalEntries:JournalEntry[]=[
{id:"JRN-26091",date:"2026-12-14",description:"Monthly utility accrual",debit:125000,credit:125000,status:"Pending review"},
{id:"JRN-26090",date:"2026-12-13",description:"Service revenue recognition",debit:245000,credit:245000,status:"Posted"},
{id:"JRN-26089",date:"2026-12-12",description:"Medical supply accrual",debit:86000,credit:86000,status:"Draft"},
{id:"JRN-26088",date:"2026-12-11",description:"Payroll provision",debit:920000,credit:920000,status:"Posted"}
];
export const vendors:Vendor[]=[
{id:"VEN-1001",name:"Medline Supplies Kerala",category:"Clinical consumables",rating:"Preferred",leadDays:3},
{id:"VEN-1002",name:"CareTech Systems",category:"Medical equipment",rating:"Approved",leadDays:12},
{id:"VEN-1003",name:"Evergreen Facility Services",category:"Facilities",rating:"Approved",leadDays:5},
{id:"VEN-1004",name:"Precision Diagnostics",category:"Laboratory reagents",rating:"Review",leadDays:8}
];
export const requisitions:Requisition[]=[
{id:"REQ-6201",department:"Laboratory",requester:"Lab supervisor",items:"Reagent kits · 12 units",amount:86400,status:"Submitted",date:"2026-12-14"},
{id:"REQ-6200",department:"Nursing",requester:"Nursing lead",items:"Patient monitors · 2 units",amount:148000,status:"Approved",date:"2026-12-13"},
{id:"REQ-6199",department:"Facilities",requester:"Facilities manager",items:"HVAC filters · 24 units",amount:32000,status:"Ordered",date:"2026-12-12"},
{id:"REQ-6198",department:"Pharmacy",requester:"Pharmacy lead",items:"Cold-chain storage supplies",amount:58000,status:"Received",date:"2026-12-10"}
];
