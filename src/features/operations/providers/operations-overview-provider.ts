import { initialQueue } from "../../../demo/queue-catalog";
import { initialBeds, initialAdmissions } from "../../../demo/admission-catalog";
import { initialStaff, initialAttendance } from "../../../demo/workforce-catalog";

export const operationsSnapshot = {
  queue: initialQueue,
  beds: initialBeds,
  admissions: initialAdmissions,
  staff: initialStaff,
  attendance: initialAttendance,
};

export const operationalDepartments = [
  "All departments",
  "General Medicine",
  "Dental",
  "Paediatrics",
  "Dermatology",
  "Nursing",
  "Laboratory",
  "Radiology",
  "Pharmacy",
  "Administration",
  "Facilities",
] as const;

export type OperationalDepartment = (typeof operationalDepartments)[number];

export function getOperationsSummary(department: OperationalDepartment = "All departments") {
  const queue = department === "All departments"
    ? operationsSnapshot.queue
    : operationsSnapshot.queue.filter((entry) => entry.department === department);
  const beds = operationsSnapshot.beds;
  const attendance = operationsSnapshot.attendance;
  const activeQueue = queue.filter((entry) => ["Checked in", "Waiting", "Called", "In consultation", "Paused"].includes(entry.status));
  const occupiedBeds = beds.filter((bed) => bed.status === "Occupied").length;
  const unavailableBeds = beds.filter((bed) => ["Cleaning", "Maintenance", "Reserved"].includes(bed.status)).length;
  const presentStaff = attendance.filter((entry) => entry.status === "Present" || entry.status === "Late").length;
  return {
    queueTotal: activeQueue.length,
    waiting: queue.filter((entry) => entry.status === "Waiting" || entry.status === "Checked in").length,
    urgent: queue.filter((entry) => entry.priority === "Urgent" && activeQueue.some((active) => active.id === entry.id)).length,
    occupiedBeds,
    totalBeds: beds.length,
    unavailableBeds,
    admissions: operationsSnapshot.admissions.length,
    dischargePending: operationsSnapshot.admissions.filter((item) => item.status === "Discharge pending").length,
    staffPresent: presentStaff,
    staffScheduled: attendance.length,
    lateOrAbsent: attendance.filter((entry) => entry.status === "Late" || entry.status === "Absent").length,
  };
}

export function getDepartmentPulse() {
  const names = ["General Medicine", "Dental", "Paediatrics", "Dermatology"];
  return names.map((name) => {
    const entries = operationsSnapshot.queue.filter((entry) => entry.department === name);
    const waiting = entries.filter((entry) => entry.status === "Waiting" || entry.status === "Checked in").length;
    const urgent = entries.filter((entry) => entry.priority === "Urgent" && ["Waiting", "Checked in", "Called", "In consultation"].includes(entry.status)).length;
    return { name, total: entries.length, waiting, urgent };
  });
}
