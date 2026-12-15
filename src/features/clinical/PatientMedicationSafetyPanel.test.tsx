import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PatientMedicationSafetyPanel } from "./PatientMedicationSafetyPanel";
import { hasMedicationReconciliationReviewPermission } from "./medication-safety-permissions";

describe("PatientMedicationSafetyPanel", () => {
  it("requires a separate reviewer permission for medication reconciliation decisions", () => {
    expect(hasMedicationReconciliationReviewPermission(["MEDICATION.RECONCILE"])).toBe(false);
    expect(hasMedicationReconciliationReviewPermission(["MEDICATION.RECONCILE_REVIEW"])).toBe(true);
  });
  it("does not expose patient safety records without explicit permissions", () => {
    render(<PatientMedicationSafetyPanel organizationId="org-1" branchId="branch-1"
      patientId="patient-1" permissions={[]}/>);
    expect(screen.getByText(/does not have permission to view allergy or medication reconciliation records/i)).toBeInTheDocument();
  });

  it("shows the fail-closed medication safety boundary to authorized reviewers", () => {
    render(<PatientMedicationSafetyPanel organizationId="org-1" branchId="branch-1"
      patientId="patient-1" permissions={["ALLERGY.READ", "MEDICATION.RECONCILE"]}/>);
    expect(screen.getByText(/unverified or missing allergy data is not a negative allergy history/i)).toBeInTheDocument();
    expect(screen.getByText(/governed clinical safety service/i)).toBeInTheDocument();
  });
});
