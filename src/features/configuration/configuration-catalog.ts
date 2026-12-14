export type HospitalModel = "General hospital" | "Single-specialty clinic" | "Dental clinic" | "Dermatology clinic" | "Veterinary hospital" | "Multi-specialty network";
export interface SpecialtyOption { id: string; label: string; group: string; modules: string[] }
export const hospitalModels: { value: HospitalModel; description: string; defaults: string[] }[] = [
  { value: "General hospital", description: "Core outpatient and inpatient care with diagnostics and pharmacy.", defaults: ["general-medicine", "paediatrics", "emergency", "laboratory", "pharmacy", "billing"] },
  { value: "Single-specialty clinic", description: "A focused clinic with configurable visits, records and billing.", defaults: ["general-medicine", "appointments", "medical-records", "billing"] },
  { value: "Dental clinic", description: "Dental workflows, treatment plans, imaging and chair scheduling.", defaults: ["dental", "appointments", "medical-records", "radiology", "billing"] },
  { value: "Dermatology clinic", description: "Skin care consultations, procedures, photographs and follow-ups.", defaults: ["dermatology", "appointments", "medical-records", "pharmacy", "billing"] },
  { value: "Veterinary hospital", description: "Animal patient profiles, species-aware visits and care records.", defaults: ["veterinary", "appointments", "medical-records", "pharmacy", "billing"] },
  { value: "Multi-specialty network", description: "Multiple clinical departments, branches and shared services.", defaults: ["general-medicine", "dental", "dermatology", "cardiology", "paediatrics", "veterinary", "emergency", "laboratory", "radiology", "pharmacy", "billing", "inpatient"] }
];
export const specialtyOptions: SpecialtyOption[] = [
  {id:"general-medicine",label:"General medicine",group:"Medical",modules:["appointments","medical-records","billing"]},
  {id:"cardiology",label:"Cardiology",group:"Medical",modules:["appointments","medical-records","diagnostics","billing"]},
  {id:"paediatrics",label:"Paediatrics",group:"Medical",modules:["appointments","medical-records","immunisation","billing"]},
  {id:"orthopaedics",label:"Orthopaedics",group:"Medical",modules:["appointments","medical-records","radiology","billing"]},
  {id:"emergency",label:"Emergency medicine",group:"Medical",modules:["emergency","queue","inpatient"]},
  {id:"dental",label:"Dental",group:"Specialty clinics",modules:["appointments","dental-chart","treatment-plans","radiology"]},
  {id:"dermatology",label:"Dermatology",group:"Specialty clinics",modules:["appointments","medical-records","clinical-photos","pharmacy"]},
  {id:"ophthalmology",label:"Ophthalmology",group:"Specialty clinics",modules:["appointments","medical-records","diagnostics"]},
  {id:"veterinary",label:"Veterinary",group:"Animal care",modules:["appointments","animal-profiles","medical-records","pharmacy"]},
  {id:"laboratory",label:"Laboratory",group:"Shared services",modules:["laboratory","results","billing"]},
  {id:"radiology",label:"Radiology",group:"Shared services",modules:["radiology","imaging","billing"]},
  {id:"pharmacy",label:"Pharmacy",group:"Shared services",modules:["pharmacy","inventory","billing"]}
];
export const moduleCatalog = [
  {id:"appointments",label:"Appointments",description:"Scheduling, provider calendars and visit reminders",group:"Patient access"},
  {id:"queue",label:"Smart queue",description:"Tokens, waiting lists and patient flow",group:"Patient access"},
  {id:"medical-records",label:"Medical records",description:"Longitudinal patient records and documents",group:"Clinical"},
  {id:"dental-chart",label:"Dental charting",description:"Tooth chart, odontogram and treatment notes",group:"Clinical"},
  {id:"treatment-plans",label:"Treatment plans",description:"Procedures, care plans and follow-ups",group:"Clinical"},
  {id:"clinical-photos",label:"Clinical photography",description:"Consent-aware clinical image records",group:"Clinical"},
  {id:"animal-profiles",label:"Animal profiles",description:"Species, breed, owner and vaccination history",group:"Clinical"},
  {id:"laboratory",label:"Laboratory",description:"Orders, sample tracking and results",group:"Diagnostics"},
  {id:"radiology",label:"Radiology",description:"Imaging orders, reports and DICOM workflow",group:"Diagnostics"},
  {id:"diagnostics",label:"Diagnostics",description:"Diagnostic orders and result review",group:"Diagnostics"},
  {id:"imaging",label:"Imaging archive",description:"Imaging storage and viewer integration",group:"Diagnostics"},
  {id:"results",label:"Results portal",description:"Verified results and patient release",group:"Diagnostics"},
  {id:"pharmacy",label:"Pharmacy",description:"Dispensing, prescriptions and stock",group:"Operations"},
  {id:"inventory",label:"Inventory",description:"Consumables, batches and expiry tracking",group:"Operations"},
  {id:"inpatient",label:"Inpatient & beds",description:"Admissions, wards and bed management",group:"Operations"},
  {id:"emergency",label:"Emergency",description:"Triage, acuity and emergency encounters",group:"Operations"},
  {id:"immunisation",label:"Immunisation",description:"Vaccination schedules and administration",group:"Clinical"},
  {id:"billing",label:"Billing & insurance",description:"Invoices, payer rules and claim workflows",group:"Finance"}
];
export const initialDepartments = ["Outpatient services", "Diagnostics", "Pharmacy"];
