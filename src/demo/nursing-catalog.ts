export type CareTaskStatus = "Pending" | "In progress" | "Completed";
export type CarePriority = "Routine" | "High" | "Urgent";
export interface NursingPatient {
  id:string; name:string; location:string; acuity:CarePriority; nurse:string;
  diagnosis:string; allergies:string; lastObservation:string; nextReview:string;
}
export interface CareTask {
  id:string; patientId:string; title:string; detail:string; due:string;
  priority:CarePriority; status:CareTaskStatus; category:"Assessment"|"Comfort"|"Coordination"|"Medication review";
}
export interface Observation {
  id:string; patientId:string; label:string; value:string; recordedAt:string; recordedBy:string;
}
export interface HandoverNote {
  id:string; shift:string; author:string; createdAt:string; summary:string;
  watchItems:string; nextActions:string;
}
export interface CareEscalation {
  id:string; patientId:string; reason:string; priority:CarePriority;
  status:"Raised"|"Acknowledged"|"Resolved"; raisedAt:string;
}
export const nursingPatients:NursingPatient[]=[
 {id:"VC-1001",name:"Alex Morgan",location:"Ward 2 · Bed 08",acuity:"Routine",nurse:"N. Thomas",diagnosis:"Observation following review",allergies:"No known allergies recorded",lastObservation:"09:15",nextReview:"11:30"},
 {id:"VC-1002",name:"Sophie Morgan",location:"Paediatric · Bed 03",acuity:"High",nurse:"R. Joseph",diagnosis:"Seasonal allergy assessment",allergies:"Pollen (reported)",lastObservation:"09:05",nextReview:"10:45"},
 {id:"VC-1003",name:"Lucas Morgan",location:"Day care · Bay 04",acuity:"Routine",nurse:"N. Thomas",diagnosis:"Wellness review",allergies:"Not reviewed",lastObservation:"08:50",nextReview:"12:00"},
 {id:"VC-1004",name:"Ella Morgan",location:"Ward 1 · Bed 12",acuity:"Urgent",nurse:"A. Mathew",diagnosis:"Post-procedure monitoring (sample)",allergies:"Review required",lastObservation:"09:20",nextReview:"10:00"}
];
export const careTasks:CareTask[]=[
 {id:"TASK-041",patientId:"VC-1001",title:"Complete scheduled observations",detail:"Record the observations due for this care round.",due:"09:45",priority:"Routine",status:"Pending",category:"Assessment"},
 {id:"TASK-042",patientId:"VC-1002",title:"Review allergy information",detail:"Confirm reported allergy details with patient and guardian.",due:"10:00",priority:"High",status:"In progress",category:"Assessment"},
 {id:"TASK-043",patientId:"VC-1003",title:"Comfort and mobility check",detail:"Check comfort needs and document assistance requested.",due:"10:15",priority:"Routine",status:"Pending",category:"Comfort"},
 {id:"TASK-044",patientId:"VC-1004",title:"Escalation review with clinician",detail:"Follow the local escalation protocol and contact the responsible clinician.",due:"Now",priority:"Urgent",status:"Pending",category:"Coordination"},
 {id:"TASK-045",patientId:"VC-1001",title:"Medication chart reconciliation",detail:"Verify the authorised medication chart; this task does not administer medication.",due:"11:00",priority:"High",status:"Pending",category:"Medication review"}
];
export const observations:Observation[]=[
 {id:"OBS-101",patientId:"VC-1001",label:"Blood pressure",value:"124/82 mmHg",recordedAt:"09:15",recordedBy:"N. Thomas"},
 {id:"OBS-102",patientId:"VC-1001",label:"Pulse",value:"76 bpm",recordedAt:"09:15",recordedBy:"N. Thomas"},
 {id:"OBS-103",patientId:"VC-1002",label:"Temperature",value:"36.7 °C",recordedAt:"09:05",recordedBy:"R. Joseph"},
 {id:"OBS-104",patientId:"VC-1004",label:"Oxygen saturation",value:"98%",recordedAt:"09:20",recordedBy:"A. Mathew"}
];
export const handovers:HandoverNote[]=[
 {id:"HO-018",shift:"Night → Morning",author:"S. Kumar",createdAt:"14 Dec · 07:00",summary:"Routine observations reviewed for assigned sample patients. One patient requires timely clinician review.",watchItems:"VC-1004: urgent review flagged in sample handover. Confirm current status directly with the care team.",nextActions:"Complete outstanding observations, reconcile authorised charts and document any escalation through approved channels."}
];
export const nursingShifts=["Morning · 07:00–15:00","Evening · 15:00–23:00","Night · 23:00–07:00"];
