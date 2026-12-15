export type MedicationStatus="Pending review"|"Approved"|"Dispensed"|"Cancelled";
export type StockMovementType="Receipt"|"Dispense"|"Adjustment"|"Return";
export interface Medication { id:string; name:string; strength:string; form:string; category:string; batch:string; expiry:string; quantity:number; reorderLevel:number; unit:string; location:string; controlled:boolean; }
export interface MedicationOrder { id:string; patientId:string; patientName:string; medicationId:string; medicationName:string; dose:string; frequency:string; duration:string; prescriber:string; orderedAt:string; status:MedicationStatus; reviewNote?:string; }
export interface StockMovement { id:string; medicationId:string; medicationName:string; type:StockMovementType; quantity:number; date:string; reference:string; note:string; }
export const initialMedications:Medication[]=[
 {id:"MED-101",name:"Paracetamol",strength:"500 mg",form:"Tablet",category:"Analgesic",batch:"PCM-26A01",expiry:"2027-08",quantity:1240,reorderLevel:300,unit:"tablets",location:"Main pharmacy · A1",controlled:false},
 {id:"MED-102",name:"Amoxicillin",strength:"500 mg",form:"Capsule",category:"Antibiotic",batch:"AMX-26B14",expiry:"2027-04",quantity:420,reorderLevel:150,unit:"capsules",location:"Main pharmacy · A2",controlled:false},
 {id:"MED-103",name:"Metformin",strength:"500 mg",form:"Tablet",category:"Antidiabetic",batch:"MET-25C08",expiry:"2026-12",quantity:85,reorderLevel:120,unit:"tablets",location:"Main pharmacy · B1",controlled:false},
 {id:"MED-104",name:"Cetirizine",strength:"10 mg",form:"Tablet",category:"Antihistamine",batch:"CTZ-26D02",expiry:"2028-02",quantity:760,reorderLevel:200,unit:"tablets",location:"Main pharmacy · A3",controlled:false},
 {id:"MED-105",name:"Salbutamol",strength:"100 mcg",form:"Inhaler",category:"Respiratory",batch:"SAL-26E11",expiry:"2027-06",quantity:36,reorderLevel:40,unit:"inhalers",location:"Cold/secure cabinet",controlled:false},
 {id:"MED-106",name:"Insulin glargine",strength:"100 units/mL",form:"Injection",category:"Insulin",batch:"INS-26F03",expiry:"2027-01",quantity:28,reorderLevel:20,unit:"pens",location:"Cold chain · 2–8°C",controlled:false},
 {id:"MED-107",name:"Omeprazole",strength:"20 mg",form:"Capsule",category:"Gastrointestinal",batch:"OMP-26G09",expiry:"2027-11",quantity:510,reorderLevel:100,unit:"capsules",location:"Main pharmacy · B2",controlled:false}
];
export const initialMedicationOrders:MedicationOrder[]=[
 {id:"RX-84021",patientId:"VC-1001",patientName:"Alex Morgan",medicationId:"MED-101",medicationName:"Paracetamol 500 mg",dose:"1 tablet",frequency:"As directed by prescriber",duration:"3 days",prescriber:"Dr. N. Menon",orderedAt:"14 Dec · 08:40",status:"Pending review"},
 {id:"RX-84022",patientId:"VC-1002",patientName:"Sophie Morgan",medicationId:"MED-102",medicationName:"Amoxicillin 500 mg",dose:"1 capsule",frequency:"As directed by prescriber",duration:"5 days",prescriber:"Dr. R. Joseph",orderedAt:"14 Dec · 09:05",status:"Approved"},
 {id:"RX-84023",patientId:"VC-1003",patientName:"Lucas Morgan",medicationId:"MED-104",medicationName:"Cetirizine 10 mg",dose:"1 tablet",frequency:"As directed by prescriber",duration:"2 days",prescriber:"Dr. A. Mathew",orderedAt:"14 Dec · 09:20",status:"Dispensed"},
 {id:"RX-84024",patientId:"VC-1004",patientName:"Ella Morgan",medicationId:"MED-106",medicationName:"Insulin glargine 100 units/mL",dose:"Per verified care plan",frequency:"As directed by prescriber",duration:"Ongoing",prescriber:"Dr. N. Menon",orderedAt:"14 Dec · 09:35",status:"Pending review"}
];
export const initialStockMovements:StockMovement[]=[
 {id:"MOV-5101",medicationId:"MED-101",medicationName:"Paracetamol 500 mg",type:"Receipt",quantity:500,date:"13 Dec · 16:10",reference:"GRN-2031",note:"Supplier receipt · sample"},
 {id:"MOV-5102",medicationId:"MED-102",medicationName:"Amoxicillin 500 mg",type:"Dispense",quantity:24,date:"14 Dec · 09:20",reference:"RX-84022",note:"Sample issue record"},
 {id:"MOV-5103",medicationId:"MED-103",medicationName:"Metformin 500 mg",type:"Adjustment",quantity:15,date:"14 Dec · 08:15",reference:"ADJ-109",note:"Cycle count variance · sample"}
];
