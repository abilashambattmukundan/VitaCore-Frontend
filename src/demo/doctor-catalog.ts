export type CareSpecialty = "General medicine" | "Dental" | "Dermatology" | "Veterinary" | "Cardiology" | "Paediatrics";
export type VisitMode = "In person" | "Video consultation";

export interface DoctorProfile {
  id: string;
  name: string;
  initials: string;
  specialty: CareSpecialty;
  qualifications: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  languages: string[];
  location: string;
  consultationFee: number;
  nextAvailable: string;
  modes: VisitMode[];
  color: "teal" | "blue" | "violet" | "rose" | "amber";
}

export const doctorCatalog: DoctorProfile[] = [
  { id: "DOC-001", name: "Dr. Maya Nair", initials: "MN", specialty: "General medicine", qualifications: "MBBS, MD · Internal Medicine", experienceYears: 12, rating: 4.9, reviewCount: 284, languages: ["English", "Malayalam", "Hindi"], location: "Northstar Medical Centre · Kozhikode", consultationFee: 600, nextAvailable: "Today, 4:30 PM", modes: ["In person", "Video consultation"], color: "teal" },
  { id: "DOC-002", name: "Dr. Arjun Menon", initials: "AM", specialty: "Dental", qualifications: "BDS, MDS · Orthodontics", experienceYears: 9, rating: 4.8, reviewCount: 196, languages: ["English", "Malayalam"], location: "Northstar Dental Studio · Kozhikode", consultationFee: 500, nextAvailable: "Tomorrow, 10:00 AM", modes: ["In person"], color: "blue" },
  { id: "DOC-003", name: "Dr. Leena Thomas", initials: "LT", specialty: "Dermatology", qualifications: "MBBS, MD · Dermatology", experienceYears: 10, rating: 4.9, reviewCount: 312, languages: ["English", "Malayalam", "Tamil"], location: "Northstar Skin & Wellness · Kozhikode", consultationFee: 750, nextAvailable: "Tomorrow, 11:30 AM", modes: ["In person", "Video consultation"], color: "violet" },
  { id: "DOC-004", name: "Dr. Nikhil Rao", initials: "NR", specialty: "Cardiology", qualifications: "MBBS, DM · Cardiology", experienceYears: 15, rating: 4.9, reviewCount: 408, languages: ["English", "Hindi", "Malayalam"], location: "Northstar Medical Centre · Kozhikode", consultationFee: 900, nextAvailable: "Wed, 9:00 AM", modes: ["In person", "Video consultation"], color: "rose" },
  { id: "DOC-005", name: "Dr. Sara Joseph", initials: "SJ", specialty: "Paediatrics", qualifications: "MBBS, MD · Paediatrics", experienceYears: 11, rating: 4.8, reviewCount: 221, languages: ["English", "Malayalam"], location: "Northstar Children's Clinic · Kozhikode", consultationFee: 650, nextAvailable: "Wed, 10:30 AM", modes: ["In person", "Video consultation"], color: "amber" },
  { id: "DOC-006", name: "Dr. Kiran Das", initials: "KD", specialty: "Veterinary", qualifications: "BVSc, MVSc · Small Animal Medicine", experienceYears: 8, rating: 4.9, reviewCount: 174, languages: ["English", "Malayalam"], location: "Northstar Animal Care · Kozhikode", consultationFee: 550, nextAvailable: "Today, 5:00 PM", modes: ["In person"], color: "teal" }
];

export const patientChoices = [
  { id: "VC-1001", name: "Alex Morgan", relation: "Self" },
  { id: "VC-1002", name: "Sophie Morgan", relation: "Daughter" },
  { id: "VC-1003", name: "Lucas Morgan", relation: "Son" },
  { id: "VC-1004", name: "Ella Morgan", relation: "Spouse" }
];

export const appointmentSlots = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"];
