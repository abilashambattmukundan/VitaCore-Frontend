export type LabOrderStatus="Ordered"|"Collected"|"Processing"|"Result ready"|"Verified";
export interface LabTest { id:string; name:string; category:string; specimen:string; turnaround:string; samplePrice:number; }
export interface LabOrder { id:string; patientId:string; patientName:string; testId:string; testName:string; specimen:string; orderedBy:string; orderedAt:string; status:LabOrderStatus; result?:string; unit?:string; reference?:string; verifiedBy?:string; }
export const labTests:LabTest[]=[
 {id:"CBC",name:"Complete blood count",category:"Haematology",specimen:"EDTA blood",turnaround:"4 hours",samplePrice:450},
 {id:"GLU",name:"Fasting blood glucose",category:"Biochemistry",specimen:"Fluoride plasma",turnaround:"2 hours",samplePrice:180},
 {id:"LFT",name:"Liver function panel",category:"Biochemistry",specimen:"Serum",turnaround:"6 hours",samplePrice:650},
 {id:"KFT",name:"Renal function panel",category:"Biochemistry",specimen:"Serum",turnaround:"6 hours",samplePrice:580},
 {id:"LIP",name:"Lipid profile",category:"Biochemistry",specimen:"Serum",turnaround:"5 hours",samplePrice:520},
 {id:"TSH",name:"Thyroid stimulating hormone",category:"Immunology",specimen:"Serum",turnaround:"8 hours",samplePrice:420},
 {id:"UR",name:"Urinalysis",category:"Clinical pathology",specimen:"Urine",turnaround:"2 hours",samplePrice:160},
 {id:"CRP",name:"C-reactive protein",category:"Immunology",specimen:"Serum",turnaround:"4 hours",samplePrice:390}
];
export const initialLabOrders:LabOrder[]=[
 {id:"LAB-26081",patientId:"VC-1001",patientName:"Alex Morgan",testId:"CBC",testName:"Complete blood count",specimen:"EDTA blood",orderedBy:"Dr. N. Menon",orderedAt:"14 Dec · 08:20",status:"Verified",result:"Within sample reference interval",unit:"",reference:"See laboratory reference guide",verifiedBy:"S. Thomas"},
 {id:"LAB-26082",patientId:"VC-1002",patientName:"Sophie Morgan",testId:"GLU",testName:"Fasting blood glucose",specimen:"Fluoride plasma",orderedBy:"Dr. R. Joseph",orderedAt:"14 Dec · 08:45",status:"Result ready",result:"92",unit:"mg/dL",reference:"70–99 mg/dL"},
 {id:"LAB-26083",patientId:"VC-1004",patientName:"Ella Morgan",testId:"CRP",testName:"C-reactive protein",specimen:"Serum",orderedBy:"Dr. A. Mathew",orderedAt:"14 Dec · 09:00",status:"Processing"},
 {id:"LAB-26084",patientId:"VC-1003",patientName:"Lucas Morgan",testId:"UR",testName:"Urinalysis",specimen:"Urine",orderedBy:"Dr. N. Menon",orderedAt:"14 Dec · 09:15",status:"Collected"}
];
