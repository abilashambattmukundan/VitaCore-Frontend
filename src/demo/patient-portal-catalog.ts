export type PortalPatient={id:string;name:string;relation:string;age:number;initials:string;};
export const portalPatients:PortalPatient[]=[
{id:"VC-1001",name:"Alex Morgan",relation:"You",age:38,initials:"AM"},
{id:"VC-1002",name:"Sophie Morgan",relation:"Spouse",age:35,initials:"SM"},
{id:"VC-1003",name:"Lucas Morgan",relation:"Child",age:9,initials:"LM"},
{id:"VC-1004",name:"Ella Morgan",relation:"Child",age:6,initials:"EM"}
];
export const portalAppointments=[
{id:"APT-701",patientId:"VC-1001",date:"2026-12-16",time:"10:30 AM",doctor:"Dr. Maya Nair",specialty:"General Medicine",mode:"In-person",status:"Confirmed"},
{id:"APT-702",patientId:"VC-1002",date:"2026-12-18",time:"02:00 PM",doctor:"Dr. Aaron Thomas",specialty:"Dental",mode:"In-person",status:"Confirmed"},
{id:"APT-703",patientId:"VC-1001",date:"2027-01-04",time:"11:00 AM",doctor:"Dr. Isha Menon",specialty:"Dermatology",mode:"Video visit",status:"Requested"}
];
export const portalRecords=[
{id:"REC-801",patientId:"VC-1001",date:"2026-12-12",title:"Outpatient visit summary",category:"Clinical notes",summary:"A fictional visit summary is available for preview."},
{id:"REC-802",patientId:"VC-1001",date:"2026-12-10",title:"Laboratory report",category:"Laboratory",summary:"A sample laboratory report reference; no clinical values are displayed."},
{id:"REC-803",patientId:"VC-1002",date:"2026-11-28",title:"Dental imaging report",category:"Imaging",summary:"A fictional imaging report metadata preview."},
{id:"REC-804",patientId:"VC-1003",date:"2026-10-14",title:"Paediatric visit summary",category:"Clinical notes",summary:"A fictional paediatric visit summary preview."}
];
export const portalMessages=[
{id:"MSG-101",from:"Patient Services",subject:"Preparing for your visit",date:"2026-12-13",body:"Please bring your appointment reference and any relevant documents. This is a fictional sample message."},
{id:"MSG-102",from:"Care Coordination",subject:"Follow-up information",date:"2026-12-11",body:"Your follow-up information is available in the patient portal preview."}
];
export const portalConsents=[
{id:"CONS-01",name:"Care team access",detail:"Allow assigned clinicians to review relevant records",enabled:true},
{id:"CONS-02",name:"Family record sharing",detail:"Share selected health summaries with linked family members",enabled:true},
{id:"CONS-03",name:"External referral sharing",detail:"Share selected documents with an external referral provider",enabled:false}
];
