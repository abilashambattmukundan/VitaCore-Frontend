export type FamilyMember = {
  id: string;
  initials: string;
  name: string;
  relation: string;
  age: number;
  bloodGroup: string;
  status: "Verified" | "Pending";
  color: string;
  nationalId: string;
};

export const initialMembers: FamilyMember[] = [
  { id: "VC-1001", initials: "AM", name: "Alex Morgan", relation: "Family head", age: 38, bloodGroup: "O+", status: "Verified", color: "mint", nationalId: "XXXX XXXX 4821" },
  { id: "VC-1002", initials: "SM", name: "Sophie Morgan", relation: "Spouse", age: 35, bloodGroup: "A+", status: "Verified", color: "lavender", nationalId: "XXXX XXXX 1936" },
  { id: "VC-1003", initials: "LM", name: "Lucas Morgan", relation: "Child", age: 9, bloodGroup: "B+", status: "Pending", color: "peach", nationalId: "Not linked" },
  { id: "VC-1004", initials: "EM", name: "Ella Morgan", relation: "Child", age: 6, bloodGroup: "O+", status: "Verified", color: "blue", nationalId: "XXXX XXXX 7284" },
];
