export type QueueStatus="Checked in"|"Waiting"|"Called"|"In consultation"|"Paused"|"Completed"|"Cancelled";
export type QueuePriority="Routine"|"Priority"|"Urgent";
export type QueueEntry={id:string;token:string;patient:string;patientId:string;department:string;clinician:string;visitType:string;arrival:string;waitMinutes:number;priority:QueuePriority;status:QueueStatus;notes:string};
export const initialQueue:QueueEntry[]=[
{id:"Q-1201",token:"GM-042",patient:"Alex Morgan",patientId:"VC-1001",department:"General Medicine",clinician:"Dr. Maya Nair",visitType:"Follow-up",arrival:"09:12",waitMinutes:18,priority:"Routine",status:"Waiting",notes:"Fictional queue entry"},
{id:"Q-1202",token:"CD-018",patient:"Sophie Morgan",patientId:"VC-1002",department:"Dental",clinician:"Dr. Aaron Thomas",visitType:"Consultation",arrival:"09:16",waitMinutes:14,priority:"Priority",status:"Waiting",notes:"Fictional queue entry"},
{id:"Q-1203",token:"PD-009",patient:"Lucas Morgan",patientId:"VC-1003",department:"Paediatrics",clinician:"Dr. Leena Varghese",visitType:"Review",arrival:"09:20",waitMinutes:10,priority:"Routine",status:"Called",notes:"Fictional queue entry"},
{id:"Q-1204",token:"GM-043",patient:"Ella Morgan",patientId:"VC-1004",department:"General Medicine",clinician:"Dr. Maya Nair",visitType:"Consultation",arrival:"09:24",waitMinutes:6,priority:"Urgent",status:"In consultation",notes:"Fictional queue entry"},
{id:"Q-1205",token:"DR-011",patient:"Noah Bennett",patientId:"VC-1011",department:"Dermatology",clinician:"Dr. Isha Menon",visitType:"Review",arrival:"09:28",waitMinutes:2,priority:"Routine",status:"Checked in",notes:"Fictional queue entry"},
{id:"Q-1206",token:"CD-019",patient:"Mia Carter",patientId:"VC-1012",department:"Dental",clinician:"Dr. Aaron Thomas",visitType:"Procedure review",arrival:"09:31",waitMinutes:0,priority:"Routine",status:"Completed",notes:"Fictional queue entry"},
{id:"Q-1207",token:"GM-044",patient:"Oliver Reed",patientId:"VC-1013",department:"General Medicine",clinician:"Dr. Maya Nair",visitType:"Consultation",arrival:"09:35",waitMinutes:0,priority:"Routine",status:"Cancelled",notes:"Fictional queue entry"},
{id:"Q-1208",token:"PD-010",patient:"Amelia Rose",patientId:"VC-1014",department:"Paediatrics",clinician:"Dr. Leena Varghese",visitType:"Consultation",arrival:"09:38",waitMinutes:0,priority:"Priority",status:"Paused",notes:"Fictional queue entry"}
];
export const queueDepartments=["All departments","General Medicine","Dental","Paediatrics","Dermatology"];
export const queueClinicians=["Dr. Maya Nair","Dr. Aaron Thomas","Dr. Leena Varghese","Dr. Isha Menon"];
