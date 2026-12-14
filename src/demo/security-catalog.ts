export type SecurityEvent={id:string;time:string;actor:string;action:string;resource:string;severity:"Info"|"Review"|"High";outcome:"Allowed"|"Blocked"|"Review"|"Reviewed"};
export const initialSecurityEvents:SecurityEvent[]=[
{id:"SEC-8401",time:"09:42:18",actor:"Dr. Maya Nair",action:"Patient record access",resource:"Medical Records · VC-1001",severity:"Info",outcome:"Allowed"},
{id:"SEC-8400",time:"09:38:06",actor:"Unknown device",action:"Sign-in attempt",resource:"Staff portal",severity:"High",outcome:"Blocked"},
{id:"SEC-8399",time:"09:21:44",actor:"Nurse Priya",action:"Medication chart review",resource:"Clinical Workspace · VC-1002",severity:"Review",outcome:"Review"},
{id:"SEC-8398",time:"09:12:30",actor:"Reception Desk",action:"Appointment lookup",resource:"Appointments · VC-1004",severity:"Info",outcome:"Allowed"},
{id:"SEC-8397",time:"08:58:11",actor:"External referral",action:"Restricted record request",resource:"Medical Records · VC-1001",severity:"High",outcome:"Blocked"}
];
export const initialSecurityRoles=[
{name:"Hospital administrator",users:2,permissions:["Organisation settings","User administration","Audit review","Clinical access"]},
{name:"Doctor",users:18,permissions:["Assigned patients","Clinical notes","Orders and results","Care team"]},
{name:"Nurse",users:32,permissions:["Assigned patients","Observations","Care tasks","Handover"]},
{name:"Reception",users:12,permissions:["Patient registration","Appointments","Queue check-in"]},
{name:"Pharmacist",users:5,permissions:["Medication requests","Formulary","Stock management"]},
{name:"Billing officer",users:4,permissions:["Invoices","Payments preview","Insurance claims"]}
];
export const initialDevices=[
{id:"DEV-001",name:"Front desk workstation",type:"Managed desktop",branch:"Main Hospital",lastSeen:"09:40",state:"Trusted"},
{id:"DEV-002",name:"Nursing station tablet",type:"Shared tablet",branch:"East Wing",lastSeen:"09:36",state:"Trusted"},
{id:"DEV-003",name:"Unknown browser session",type:"Unrecognised browser",branch:"Unknown",lastSeen:"09:38",state:"Review"},
{id:"DEV-004",name:"Pharmacy terminal",type:"Managed desktop",branch:"Main Hospital",lastSeen:"09:29",state:"Trusted"}
];
