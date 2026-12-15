export type EncounterStatus = "In progress" | "Draft" | "Closed";
export interface ClinicalEncounter {
  id: string; patientId: string; patientName: string; age: number; clinician: string;
  specialty: string; date: string; time: string; reason: string; status: EncounterStatus;
  bloodPressure: string; pulse: string; temperature: string; oxygen: string; weight: string;
  allergies: string[]; history: string; diagnosis: string; note: string; plan: string;
  medication: string; followUp: string;
}
export const clinicalEncounters: ClinicalEncounter[] = [
  { id:"ENC-26014",patientId:"VC-1001",patientName:"Alex Morgan",age:35,clinician:"Dr. Maya Nair",specialty:"General medicine",date:"14 Dec 2026",time:"09:30 AM",reason:"Routine review · fatigue",status:"In progress",bloodPressure:"124/82",pulse:"76 bpm",temperature:"36.8 °C",oxygen:"98%",weight:"72.4 kg",allergies:["No known allergies recorded"],history:"Routine annual review. No significant history in this sample record.",diagnosis:"Review pending",note:"Patient reports intermittent fatigue. Sample note only; clinician review required.",plan:"Review sleep and activity history. Confirm any investigations with the treating clinician.",medication:"No medication entered",followUp:"21 Dec 2026" },
  { id:"ENC-26013",patientId:"VC-1002",patientName:"Sophie Morgan",age:12,clinician:"Dr. Sara Joseph",specialty:"Paediatrics",date:"14 Dec 2026",time:"10:15 AM",reason:"Seasonal allergy review",status:"Draft",bloodPressure:"108/68",pulse:"84 bpm",temperature:"36.7 °C",oxygen:"99%",weight:"39.2 kg",allergies:["Pollen (reported)"],history:"Prior seasonal allergy consultation in sample history.",diagnosis:"Assessment not finalised",note:"Draft encounter. Confirm history and examination findings before signing.",plan:"Document symptom pattern and review avoidance measures with guardian.",medication:"Not prescribed",followUp:"As clinically advised" },
  { id:"ENC-26009",patientId:"VC-1003",patientName:"Lucas Morgan",age:8,clinician:"Dr. Maya Nair",specialty:"General medicine",date:"12 Dec 2026",time:"03:00 PM",reason:"General wellness review",status:"Closed",bloodPressure:"104/66",pulse:"88 bpm",temperature:"36.6 °C",oxygen:"99%",weight:"27.8 kg",allergies:["Not reviewed"],history:"Sample wellness visit.",diagnosis:"No diagnosis recorded",note:"Encounter closed in fictional sample data.",plan:"Routine follow-up as appropriate.",medication:"None recorded",followUp:"Not scheduled" }
];
export const clinicalTemplates = ["General consultation","Dental assessment","Dermatology review","Paediatric review","Veterinary consultation"];
export const observationLabels = ["Blood pressure","Pulse","Temperature","Oxygen saturation","Weight"];
