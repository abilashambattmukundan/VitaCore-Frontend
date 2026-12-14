import { Pill, ScanLine, FlaskConical, Stethoscope, BedDouble, ShieldCheck } from "lucide-react";

export const queue = [
  {name:"Olivia Bennett",initials:"OB",department:"Cardiology",token:"C-024",status:"Ready",time:"09:15"},
  {name:"Noah Williams",initials:"NW",department:"General medicine",token:"G-018",status:"Revisit",time:"09:20"},
  {name:"Ava Thompson",initials:"AT",department:"Dermatology",token:"D-012",status:"Waiting",time:"09:30"},
  {name:"Liam Anderson",initials:"LA",department:"Orthopaedics",token:"O-009",status:"Waiting",time:"09:45"},
];
export const appointments = [
  {time:"09:00",period:"AM",name:"Emma Wilson",specialty:"Cardiology",doctor:"Dr. Sarah Chen",status:"Confirmed"},
  {time:"09:30",period:"AM",name:"James Miller",specialty:"General medicine",doctor:"Dr. David Lee",status:"Confirmed"},
  {time:"10:00",period:"AM",name:"Sophia Davis",specialty:"Dermatology",doctor:"Dr. Maya Patel",status:"Arriving"},
  {time:"10:30",period:"AM",name:"Ethan Garcia",specialty:"Orthopaedics",doctor:"Dr. Alex Reed",status:"Confirmed"},
];
export const notifications = [
  {title:"Critical lab result approved",detail:"A report is ready for clinician review · 2 min ago"},
  {title:"Queue capacity updated",detail:"Cardiology has 3 early-arrival offers · 8 min ago"},
  {title:"New admission request",detail:"Ward 4 · Bed allocation required · 16 min ago"},
];
export const departmentStats = [
  {name:"Outpatient care",subtitle:"OPD consultations",value:"482",fill:"86%",initial:"O"},
  {name:"Laboratory",subtitle:"Tests processed",value:"326",fill:"72%",initial:"L"},
  {name:"Radiology",subtitle:"Imaging procedures",value:"148",fill:"58%",initial:"R"},
  {name:"Pharmacy",subtitle:"Prescriptions filled",value:"291",fill:"78%",initial:"P"},
];
export const serviceModules = [
  {name:"Clinical",meta:"24 active cases",icon:<Stethoscope size={17}/>,tone:"teal"},
  {name:"Laboratory",meta:"18 tests pending",icon:<FlaskConical size={17}/>,tone:"blue"},
  {name:"Radiology",meta:"06 reports review",icon:<ScanLine size={17}/>,tone:"violet"},
  {name:"Pharmacy",meta:"Stock healthy",icon:<Pill size={17}/>,tone:"amber"},
  {name:"Admissions",meta:"12 beds available",icon:<BedDouble size={17}/>,tone:"rose"},
  {name:"Patient safety",meta:"All checks clear",icon:<ShieldCheck size={17}/>,tone:"green"},
];
