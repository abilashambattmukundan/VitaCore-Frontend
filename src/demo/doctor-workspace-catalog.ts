export type ClinicalTaskPriority = "Urgent" | "High" | "Routine";
export type ClinicalTaskState = "Needs review" | "In progress" | "Completed";
export interface DoctorScheduleItem { id: string; patientId: string; patientName: string; initials: string; specialty: string; visitReason: string; scheduledAt: string; durationMinutes: number; status: "Arrived" | "Waiting" | "In consultation" | "Completed"; }
export interface ClinicalTask { id: string; title: string; patientName: string; patientId: string; detail: string; priority: ClinicalTaskPriority; state: ClinicalTaskState; dueLabel: string; }
export const doctorProfile = { name: "Dr. Maya Nair", role: "Consultant · General Medicine", department: "General Medicine", location: "Northstar Medical Centre" };
export const doctorSchedule: DoctorScheduleItem[] = [
{ id:"VIS-2601",patientId:"VC-1001",patientName:"Alex Morgan",initials:"AM",specialty:"General medicine",visitReason:"Fatigue review",scheduledAt:"09:30 AM",durationMinutes:20,status:"In consultation" },
{ id:"VIS-2602",patientId:"VC-1002",patientName:"Sophie Morgan",initials:"SM",specialty:"Paediatrics",visitReason:"Seasonal allergy review",scheduledAt:"10:15 AM",durationMinutes:20,status:"Arrived" },
{ id:"VIS-2603",patientId:"VC-1003",patientName:"Lucas Morgan",initials:"LM",specialty:"General medicine",visitReason:"Wellness review",scheduledAt:"11:00 AM",durationMinutes:15,status:"Waiting" },
{ id:"VIS-2604",patientId:"VC-1004",patientName:"Ella Morgan",initials:"EM",specialty:"General medicine",visitReason:"Follow-up consultation",scheduledAt:"11:30 AM",durationMinutes:20,status:"Completed" }
];
export const clinicalTasks: ClinicalTask[] = [
{ id:"TASK-01",title:"Review consultation note",patientName:"Sophie Morgan",patientId:"VC-1002",detail:"Draft note awaiting clinician review",priority:"High",state:"Needs review",dueLabel:"Before next visit" },
{ id:"TASK-02",title:"Review investigation summary",patientName:"Alex Morgan",patientId:"VC-1001",detail:"Sample result summary · verify source record",priority:"Urgent",state:"Needs review",dueLabel:"Today" },
{ id:"TASK-03",title:"Complete follow-up documentation",patientName:"Lucas Morgan",patientId:"VC-1003",detail:"Complete the encounter draft",priority:"Routine",state:"In progress",dueLabel:"Today" }
];
