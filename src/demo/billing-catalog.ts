export type InvoiceStatus="Draft"|"Issued"|"Part-paid"|"Paid"|"Overdue"|"Cancelled";
export type ClaimStatus="Draft"|"Submitted"|"Under review"|"Approved"|"Partially approved"|"Rejected"|"Settled";
export type PaymentMethod="Cash"|"Card"|"UPI"|"Bank transfer"|"Insurance";
export interface InvoiceLine { id:string; description:string; department:string; quantity:number; unitPrice:number; taxRate:number; discount:number; }
export interface Payment { id:string; invoiceId:string; amount:number; method:PaymentMethod; date:string; reference:string; status:"Recorded"|"Refunded"; }
export interface Invoice { id:string; patientId:string; patientName:string; familyId:string; branch:string; issuedOn:string; dueOn:string; status:InvoiceStatus; lines:InvoiceLine[]; }
export interface InsurancePolicy { id:string; patientId:string; patientName:string; familyId:string; payer:string; memberIdMasked:string; coverageType:"Individual"|"Family"; annualLimit:number; usedAmount:number; }
export interface InsuranceClaim { id:string; invoiceId:string; patientName:string; payer:string; requested:number; approved:number; status:ClaimStatus; submittedOn:string; preauthorization:string; denialReason?:string; }
export const initialInvoices:Invoice[]=[
 {id:"INV-2026-1042",patientId:"VC-1001",patientName:"Alex Morgan",familyId:"FAM-NH-2048",branch:"Northstar · Calicut",issuedOn:"2026-12-12",dueOn:"2026-12-26",status:"Part-paid",lines:[{id:"L1",description:"Consultation · General medicine",department:"Outpatient",quantity:1,unitPrice:850,taxRate:0,discount:0},{id:"L2",description:"Complete blood count",department:"Laboratory",quantity:1,unitPrice:450,taxRate:0,discount:0},{id:"L3",description:"Diagnostic imaging",department:"Radiology",quantity:1,unitPrice:1800,taxRate:0,discount:100}]},
 {id:"INV-2026-1041",patientId:"VC-1002",patientName:"Sophie Morgan",familyId:"FAM-NH-2048",branch:"Northstar · Calicut",issuedOn:"2026-12-11",dueOn:"2026-12-25",status:"Issued",lines:[{id:"L4",description:"Dental consultation",department:"Dental",quantity:1,unitPrice:700,taxRate:0,discount:0},{id:"L5",description:"Dental radiograph",department:"Dental",quantity:2,unitPrice:350,taxRate:0,discount:0}]},
 {id:"INV-2026-1039",patientId:"VC-1003",patientName:"Lucas Morgan",familyId:"FAM-NH-2048",branch:"Northstar · Calicut",issuedOn:"2026-12-09",dueOn:"2026-12-13",status:"Overdue",lines:[{id:"L6",description:"Paediatric consultation",department:"Paediatrics",quantity:1,unitPrice:950,taxRate:0,discount:0},{id:"L7",description:"Laboratory profile",department:"Laboratory",quantity:1,unitPrice:1250,taxRate:0,discount:100}]},
 {id:"INV-2026-1037",patientId:"VC-1004",patientName:"Ella Morgan",familyId:"FAM-NH-2048",branch:"Northstar · Calicut",issuedOn:"2026-12-08",dueOn:"2026-12-22",status:"Paid",lines:[{id:"L8",description:"Specialist consultation",department:"Dermatology",quantity:1,unitPrice:1200,taxRate:0,discount:0}]}
];
export const initialPayments:Payment[]=[
 {id:"PAY-7101",invoiceId:"INV-2026-1042",amount:1000,method:"UPI",date:"2026-12-12 10:42",reference:"UPI-LOCAL-7101",status:"Recorded"},
 {id:"PAY-7102",invoiceId:"INV-2026-1037",amount:1200,method:"Card",date:"2026-12-08 12:18",reference:"CARD-LOCAL-7102",status:"Recorded"}
];
export const initialPolicies:InsurancePolicy[]=[
 {id:"POL-2001",patientId:"VC-1001",patientName:"Alex Morgan",familyId:"FAM-NH-2048",payer:"Northstar Health Cover",memberIdMasked:"•••• •••• 4821",coverageType:"Family",annualLimit:250000,usedAmount:68500},
 {id:"POL-2002",patientId:"VC-1002",patientName:"Sophie Morgan",familyId:"FAM-NH-2048",payer:"Northstar Health Cover",memberIdMasked:"•••• •••• 4821",coverageType:"Family",annualLimit:250000,usedAmount:68500},
 {id:"POL-2003",patientId:"VC-1003",patientName:"Lucas Morgan",familyId:"FAM-NH-2048",payer:"Northstar Health Cover",memberIdMasked:"•••• •••• 4821",coverageType:"Family",annualLimit:250000,usedAmount:68500},
 {id:"POL-2004",patientId:"VC-1004",patientName:"Ella Morgan",familyId:"FAM-NH-2048",payer:"Evergreen Individual Care",memberIdMasked:"•••• •••• 9016",coverageType:"Individual",annualLimit:100000,usedAmount:12500}
];
export const initialClaims:InsuranceClaim[]=[
 {id:"CLM-9001",invoiceId:"INV-2026-1042",patientName:"Alex Morgan",payer:"Northstar Health Cover",requested:2650,approved:0,status:"Under review",submittedOn:"2026-12-12",preauthorization:"PA-LOCAL-5101"},
 {id:"CLM-9002",invoiceId:"INV-2026-1039",patientName:"Lucas Morgan",payer:"Northstar Health Cover",requested:2100,approved:1500,status:"Partially approved",submittedOn:"2026-12-10",preauthorization:"PA-LOCAL-5088"},
 {id:"CLM-9003",invoiceId:"INV-2026-1037",patientName:"Ella Morgan",payer:"Evergreen Individual Care",requested:1200,approved:1200,status:"Settled",submittedOn:"2026-12-08",preauthorization:"PA-LOCAL-5010"}
];