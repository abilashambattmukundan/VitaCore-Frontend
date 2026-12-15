export type StaffStatus="Active"|"On leave"|"Inactive";
export type AttendanceStatus="Present"|"Late"|"Absent"|"On leave";
export type LeaveStatus="Pending"|"Approved"|"Rejected";
export interface StaffMember { id:string; name:string; initials:string; role:string; department:string; branch:string; email:string; phone:string; employmentType:"Full-time"|"Part-time"|"Contract"; joinedOn:string; status:StaffStatus; monthlySalary:number; shiftId:string; credentialExpiry:string; }
export interface Shift { id:string; name:string; start:string; end:string; department:string; }
export interface AttendanceEntry { id:string; staffId:string; staffName:string; date:string; checkIn:string; checkOut:string; status:AttendanceStatus; shiftId:string; }
export interface LeaveRequest { id:string; staffId:string; staffName:string; type:"Annual"|"Sick"|"Personal"|"Maternity/Paternity"|"Compensatory"; from:string; to:string; days:number; reason:string; status:LeaveStatus; }
export const initialShifts:Shift[]=[
 {id:"SH-DAY",name:"Day shift",start:"08:00",end:"16:00",department:"All departments"},
 {id:"SH-EVE",name:"Evening shift",start:"16:00",end:"00:00",department:"Clinical & nursing"},
 {id:"SH-NIGHT",name:"Night shift",start:"00:00",end:"08:00",department:"Clinical & nursing"},
 {id:"SH-ADMIN",name:"Administration",start:"09:00",end:"17:30",department:"Administration"}
];
export const initialStaff:StaffMember[]=[
 {id:"EMP-1001",name:"Dr. Maya Thomas",initials:"MT",role:"Consultant physician",department:"General medicine",branch:"Northstar · Calicut",email:"maya.thomas@example.test",phone:"+91 90000 10001",employmentType:"Full-time",joinedOn:"2022-04-18",status:"Active",monthlySalary:125000,shiftId:"SH-DAY",credentialExpiry:"2027-03-31"},
 {id:"EMP-1002",name:"Arjun Nair",initials:"AN",role:"Senior nurse",department:"Nursing",branch:"Northstar · Calicut",email:"arjun.nair@example.test",phone:"+91 90000 10002",employmentType:"Full-time",joinedOn:"2021-09-06",status:"Active",monthlySalary:52000,shiftId:"SH-EVE",credentialExpiry:"2027-01-15"},
 {id:"EMP-1003",name:"Dr. Leena Joseph",initials:"LJ",role:"Radiologist",department:"Radiology",branch:"Northstar · Calicut",email:"leena.joseph@example.test",phone:"+91 90000 10003",employmentType:"Full-time",joinedOn:"2023-01-09",status:"Active",monthlySalary:148000,shiftId:"SH-DAY",credentialExpiry:"2026-12-28"},
 {id:"EMP-1004",name:"Nikhil Menon",initials:"NM",role:"Lab technologist",department:"Laboratory",branch:"Northstar · Calicut",email:"nikhil.menon@example.test",phone:"+91 90000 10004",employmentType:"Full-time",joinedOn:"2024-06-17",status:"On leave",monthlySalary:44000,shiftId:"SH-NIGHT",credentialExpiry:"2027-08-30"},
 {id:"EMP-1005",name:"Sara Mathew",initials:"SM",role:"Pharmacist",department:"Pharmacy",branch:"Northstar · Kozhikode",email:"sara.mathew@example.test",phone:"+91 90000 10005",employmentType:"Full-time",joinedOn:"2022-11-21",status:"Active",monthlySalary:61000,shiftId:"SH-DAY",credentialExpiry:"2026-12-20"},
 {id:"EMP-1006",name:"Devika Ravi",initials:"DR",role:"Front desk executive",department:"Administration",branch:"Northstar · Calicut",email:"devika.ravi@example.test",phone:"+91 90000 10006",employmentType:"Part-time",joinedOn:"2025-02-03",status:"Active",monthlySalary:28000,shiftId:"SH-ADMIN",credentialExpiry:"2027-06-30"},
 {id:"EMP-1007",name:"Rahul Das",initials:"RD",role:"Housekeeping supervisor",department:"Facilities",branch:"Northstar · Kozhikode",email:"rahul.das@example.test",phone:"+91 90000 10007",employmentType:"Contract",joinedOn:"2023-08-14",status:"Active",monthlySalary:32000,shiftId:"SH-EVE",credentialExpiry:"2027-02-28"},
 {id:"EMP-1008",name:"Dr. Aisha Khan",initials:"AK",role:"Dermatologist",department:"Dermatology",branch:"Northstar · Calicut",email:"aisha.khan@example.test",phone:"+91 90000 10008",employmentType:"Full-time",joinedOn:"2020-12-01",status:"Active",monthlySalary:132000,shiftId:"SH-DAY",credentialExpiry:"2026-12-18"}
];
export const initialAttendance:AttendanceEntry[]=[
 {id:"ATT-01",staffId:"EMP-1001",staffName:"Dr. Maya Thomas",date:"2026-12-14",checkIn:"07:54",checkOut:"",status:"Present",shiftId:"SH-DAY"},
 {id:"ATT-02",staffId:"EMP-1002",staffName:"Arjun Nair",date:"2026-12-14",checkIn:"16:12",checkOut:"",status:"Late",shiftId:"SH-EVE"},
 {id:"ATT-03",staffId:"EMP-1003",staffName:"Dr. Leena Joseph",date:"2026-12-14",checkIn:"07:58",checkOut:"",status:"Present",shiftId:"SH-DAY"},
 {id:"ATT-04",staffId:"EMP-1004",staffName:"Nikhil Menon",date:"2026-12-14",checkIn:"",checkOut:"",status:"On leave",shiftId:"SH-NIGHT"},
 {id:"ATT-05",staffId:"EMP-1005",staffName:"Sara Mathew",date:"2026-12-14",checkIn:"08:17",checkOut:"",status:"Late",shiftId:"SH-DAY"},
 {id:"ATT-06",staffId:"EMP-1006",staffName:"Devika Ravi",date:"2026-12-14",checkIn:"08:52",checkOut:"",status:"Present",shiftId:"SH-ADMIN"},
 {id:"ATT-07",staffId:"EMP-1007",staffName:"Rahul Das",date:"2026-12-14",checkIn:"",checkOut:"",status:"Absent",shiftId:"SH-EVE"},
 {id:"ATT-08",staffId:"EMP-1008",staffName:"Dr. Aisha Khan",date:"2026-12-14",checkIn:"08:02",checkOut:"",status:"Present",shiftId:"SH-DAY"}
];
export const initialLeaveRequests:LeaveRequest[]=[
 {id:"LEV-26031",staffId:"EMP-1004",staffName:"Nikhil Menon",type:"Sick",from:"2026-12-14",to:"2026-12-16",days:3,reason:"Medical leave request",status:"Approved"},
 {id:"LEV-26032",staffId:"EMP-1002",staffName:"Arjun Nair",type:"Annual",from:"2026-12-21",to:"2026-12-23",days:3,reason:"Planned personal time",status:"Pending"},
 {id:"LEV-26033",staffId:"EMP-1006",staffName:"Devika Ravi",type:"Personal",from:"2026-12-18",to:"2026-12-18",days:1,reason:"Personal appointment",status:"Pending"}
];