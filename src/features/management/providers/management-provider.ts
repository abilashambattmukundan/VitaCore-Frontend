import { initialInvoices, initialPayments, initialClaims } from "../../billing/providers/billing-provider";
import { initialStaff, initialAttendance, initialLeaveRequests } from "../../workforce/providers/workforce-provider";
import { requisitions, journalEntries, candidates, learningRecords, performanceCycles } from "../../../demo/enterprise-catalog";
import { initialAdmissions, initialBeds } from "../../../demo/admission-catalog";
import { initialQueue } from "../../../demo/queue-catalog";
const invoiceTotal = initialInvoices.reduce((sum, invoice) => sum + invoice.lines.reduce((lineSum,line) => lineSum + line.quantity*line.unitPrice-line.discount,0),0);
export const managementSnapshot = {
  finance: { invoiced: invoiceTotal, collected: initialPayments.reduce((sum,payment)=>sum+payment.amount,0), openClaims: initialClaims.filter(claim=>!["Settled","Rejected"].includes(claim.status)).length },
  people: { activeStaff: initialStaff.filter(staff=>staff.status==="Active").length, attendanceEntries: initialAttendance.length, pendingLeave: initialLeaveRequests.filter(leave=>leave.status==="Pending").length, candidates: candidates.length, trainingAssigned: learningRecords.reduce((sum,item)=>sum+item.assigned,0), trainingCompleted: learningRecords.reduce((sum,item)=>sum+item.completed,0), reviewParticipants: performanceCycles.reduce((sum,item)=>sum+item.participants,0) },
  operations: { admissions: initialAdmissions.length, beds: initialBeds.length, queue: initialQueue.length, openRequisitions: requisitions.filter(item=>["Draft","Submitted","Approved"].includes(item.status)).length, pendingJournals: journalEntries.filter(item=>item.status!=="Posted").length },
};
// Read-only aggregation. No enterprise domain transactions are created here.
