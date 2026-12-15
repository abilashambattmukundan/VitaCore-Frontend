export type ImagingStatus="Requested"|"Scheduled"|"In progress"|"Images ready"|"Report draft"|"Verified";
export type ImagingModality="X-ray"|"CT"|"MRI"|"Ultrasound";
export interface ImagingStudy { id:string; patientId:string; patientName:string; modality:ImagingModality; bodyRegion:string; priority:"Routine"|"Urgent"; requestedBy:string; requestedAt:string; scheduledAt?:string; status:ImagingStatus; findings?:string; impression?:string; verifiedBy?:string; }
export const initialImagingStudies:ImagingStudy[]=[
 {id:"IMG-61021",patientId:"VC-1001",patientName:"Alex Morgan",modality:"X-ray",bodyRegion:"Chest",priority:"Routine",requestedBy:"Dr. N. Menon",requestedAt:"14 Dec · 08:30",scheduledAt:"14 Dec · 10:15",status:"Images ready"},
 {id:"IMG-61022",patientId:"VC-1002",patientName:"Sophie Morgan",modality:"MRI",bodyRegion:"Knee",priority:"Urgent",requestedBy:"Dr. R. Joseph",requestedAt:"14 Dec · 08:50",status:"Requested"},
 {id:"IMG-61023",patientId:"VC-1003",patientName:"Lucas Morgan",modality:"Ultrasound",bodyRegion:"Abdomen",priority:"Routine",requestedBy:"Dr. A. Mathew",requestedAt:"14 Dec · 09:05",scheduledAt:"14 Dec · 11:30",status:"Scheduled"},
 {id:"IMG-61024",patientId:"VC-1004",patientName:"Ella Morgan",modality:"CT",bodyRegion:"Head",priority:"Routine",requestedBy:"Dr. N. Menon",requestedAt:"14 Dec · 09:20",scheduledAt:"14 Dec · 09:50",status:"Report draft",findings:"Sample placeholder findings for preview only.",impression:"No clinical interpretation. Fictional report content."}
];
export const imagingModalities:ImagingModality[]=["X-ray","CT","MRI","Ultrasound"];
export const imagingStages:ImagingStatus[]=["Requested","Scheduled","In progress","Images ready","Report draft","Verified"];
