export type RecordCategory = "Clinical notes" | "Diagnoses" | "Laboratory" | "Imaging" | "Discharge" | "Consent" | "External documents";
export type RecordStatus = "Verified" | "Draft" | "Superseded";
export type MedicalRecord = {
 id:string; patientId:string; patientName:string; title:string; category:RecordCategory;
 date:string; author:string; department:string; status:RecordStatus; summary:string;
 version:number; sensitivity:"Standard"|"Restricted"; fileName?:string;
};
export const initialMedicalRecords:MedicalRecord[]=[
 {id:"MR-2041",patientId:"VC-1001",patientName:"Alex Morgan",title:"Outpatient consultation summary",category:"Clinical notes",date:"2026-12-12",author:"Dr. Maya Nair",department:"General Medicine",status:"Verified",summary:"Fictional consultation summary with follow-up recommendations recorded for preview.",version:2,sensitivity:"Standard",fileName:"consultation-summary.pdf"},
 {id:"MR-2038",patientId:"VC-1001",patientName:"Alex Morgan",title:"Complete blood count",category:"Laboratory",date:"2026-12-10",author:"Central Laboratory",department:"Laboratory",status:"Verified",summary:"Illustrative laboratory report metadata. No diagnostic values are supplied in this workspace.",version:1,sensitivity:"Restricted",fileName:"cbc-report.pdf"},
 {id:"MR-2031",patientId:"VC-1001",patientName:"Alex Morgan",title:"Medication reconciliation note",category:"Clinical notes",date:"2026-12-08",author:"Care Team",department:"Outpatient",status:"Draft",summary:"A fictional medication reconciliation note awaiting clinician review.",version:1,sensitivity:"Restricted"},
 {id:"MR-1984",patientId:"VC-1002",patientName:"Sophie Morgan",title:"Dental imaging report",category:"Imaging",date:"2026-11-28",author:"Dr. Aaron Thomas",department:"Dental",status:"Verified",summary:"Fictional imaging report reference; no image or clinical interpretation is stored here.",version:3,sensitivity:"Restricted",fileName:"dental-imaging-report.pdf"},
 {id:"MR-1972",patientId:"VC-1002",patientName:"Sophie Morgan",title:"Treatment consent",category:"Consent",date:"2026-11-26",author:"Patient Services",department:"Dental",status:"Verified",summary:"Consent record metadata preview with a fictional version history.",version:1,sensitivity:"Standard",fileName:"treatment-consent.pdf"},
 {id:"MR-1906",patientId:"VC-1003",patientName:"Lucas Morgan",title:"Paediatric visit summary",category:"Clinical notes",date:"2026-10-14",author:"Dr. Leena Varghese",department:"Paediatrics",status:"Superseded",summary:"Older fictional visit summary retained as a historical record.",version:2,sensitivity:"Standard"},
 {id:"MR-1880",patientId:"VC-1004",patientName:"Ella Morgan",title:"External referral letter",category:"External documents",date:"2026-09-30",author:"Referral Desk",department:"Care Coordination",status:"Verified",summary:"External referral metadata preview. The underlying document is not uploaded.",version:1,sensitivity:"Standard",fileName:"referral-letter.pdf"},
 {id:"MR-1812",patientId:"VC-1001",patientName:"Alex Morgan",title:"Discharge summary",category:"Discharge",date:"2026-08-18",author:"Dr. Maya Nair",department:"General Medicine",status:"Verified",summary:"Fictional discharge summary metadata with follow-up context.",version:1,sensitivity:"Restricted",fileName:"discharge-summary.pdf"},
 {id:"MR-1765",patientId:"VC-1002",patientName:"Sophie Morgan",title:"Diagnosis history extract",category:"Diagnoses",date:"2026-07-05",author:"Clinical Records",department:"Dental",status:"Verified",summary:"Illustrative diagnosis-history index; not a clinical diagnosis or recommendation.",version:1,sensitivity:"Restricted"}
];
export const recordCategories:RecordCategory[]=["Clinical notes","Diagnoses","Laboratory","Imaging","Discharge","Consent","External documents"];
export type RecordVersion={version:number;date:string;author:string;change:string;current:boolean};
export const initialVersions:Record<string,RecordVersion[]>={
 "MR-2041":[{version:1,date:"2026-12-11",author:"Dr. Maya Nair",change:"Initial consultation summary created",current:false},{version:2,date:"2026-12-12",author:"Dr. Maya Nair",change:"Follow-up section clarified",current:true}],
 "MR-1984":[{version:1,date:"2026-11-25",author:"Dr. Aaron Thomas",change:"Initial report draft",current:false},{version:2,date:"2026-11-26",author:"Dr. Aaron Thomas",change:"Findings section revised",current:false},{version:3,date:"2026-11-28",author:"Dr. Aaron Thomas",change:"Final preview version",current:true}],
 "MR-1972":[{version:1,date:"2026-11-26",author:"Patient Services",change:"Consent metadata registered",current:true}]
};
