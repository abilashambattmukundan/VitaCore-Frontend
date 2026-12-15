import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AdmissionWorkspace } from "./AdmissionWorkspace";

const mocks = vi.hoisted(() => ({
  auth: {
    selectedOrganization: { organizationId: "org-1", permissions: [] as string[] },
    selectedBranch: { branchId: "branch-1" },
  },
  api: {
    listWards: vi.fn(), listBeds: vi.fn(), listAdmissions: vi.fn(),
    createWard: vi.fn(), createBed: vi.fn(), createAdmission: vi.fn(),
    transferAdmission: vi.fn(), requestDischarge: vi.fn(), completeDischarge: vi.fn(),
    setBedStatus: vi.fn(), markBedClean: vi.fn(), listAdmissionEvents: vi.fn(),
  },
  patientApi: { listPatients: vi.fn() },
}));

vi.mock("../auth/auth-context", () => ({ useAuth: () => mocks.auth }));
vi.mock("./providers/admission-provider", () => ({ createAdmissionApi: () => mocks.api }));
vi.mock("../patients/providers/patient-care-api", () => ({ createPatientCareApi: () => mocks.patientApi }));

const ward = { id: "ward-1", wardCode: "MED-A", displayName: "Medical Ward A", isActive: true };
const availableBed = { id: "bed-1", wardId: "ward-1", bedCode: "MED-A-101", roomNumber: "101",
  bedTypeCode: "STANDARD", statusCode: "AVAILABLE" as const, version: 1 };
const cleaningBed = { ...availableBed, id: "bed-clean", bedCode: "MED-A-102", roomNumber: "102", statusCode: "CLEANING" as const };
const patient = { id: "patient-1", medicalRecordNumber: "MRN-001", givenName: "Anika",
  familyName: "Rao", preferredName: null };

function grant(...permissions: string[]) {
  mocks.auth.selectedOrganization.permissions = permissions;
}

describe("AdmissionWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    grant("ADT.READ", "ADT.MANAGE", "BED.READ", "BED.MANAGE", "HOUSEKEEPING.MANAGE", "PATIENT.READ");
    mocks.api.listWards.mockResolvedValue([ward]);
    mocks.api.listBeds.mockResolvedValue([availableBed]);
    mocks.api.listAdmissions.mockResolvedValue([]);
    mocks.patientApi.listPatients.mockResolvedValue([patient]);
    mocks.api.createAdmission.mockResolvedValue({
      id: "admission-1", patientId: patient.id, wardId: ward.id, bedId: availableBed.id,
      admissionNumber: "ADM-1", admissionReason: "Observation", statusCode: "ADMITTED",
      admittedAtUtc: new Date().toISOString(), dischargeRequestedAtUtc: null,
      dischargeReason: null, dischargedAtUtc: null, version: 1,
    });
  });

  it("loads live branch inventory without exposing demo or preview labels", async () => {
    render(<AdmissionWorkspace />);
    expect(await screen.findByText("MED-A-101")).toBeInTheDocument();
    expect(screen.getByText("Medical Ward A · Room 101")).toBeInTheDocument();
    expect(screen.queryByText(/fictional|preview data|sample data/i)).not.toBeInTheDocument();
    expect(mocks.api.listBeds).toHaveBeenCalled();
    expect(mocks.api.listWards).toHaveBeenCalled();
  });

  it("lets housekeeping view cleaning beds without exposing patient or admission details", async () => {
    grant("BED.READ", "HOUSEKEEPING.MANAGE");
    mocks.api.listBeds.mockResolvedValue([cleaningBed]);
    render(<AdmissionWorkspace />);
    expect(await screen.findByText("MED-A-102")).toBeInTheDocument();
    expect(mocks.api.listAdmissions).not.toHaveBeenCalled();
    expect(mocks.patientApi.listPatients).not.toHaveBeenCalled();
    expect(screen.queryByText("MRN-001")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Discharge & housekeeping" }));
    fireEvent.click(screen.getByRole("button", { name: "Complete cleaning" }));
    await waitFor(() => expect(mocks.api.markBedClean).toHaveBeenCalledWith("bed-clean"));
  });

  it("creates an admission with a patient, selected bed and idempotency key", async () => {
    render(<AdmissionWorkspace />);
    await screen.findByText("MED-A-101");
    fireEvent.click(screen.getByRole("button", { name: "New admission" }));
    fireEvent.change(screen.getByLabelText("Patient"), { target: { value: patient.id } });
    fireEvent.change(screen.getByLabelText("Admission reason"), { target: { value: "Inpatient observation." } });
    fireEvent.change(screen.getByLabelText("Destination ward"), { target: { value: ward.id } });
    fireEvent.change(screen.getByLabelText("Available bed"), { target: { value: availableBed.id } });
    fireEvent.click(screen.getByRole("button", { name: "Create admission" }));
    await waitFor(() => expect(mocks.api.createAdmission).toHaveBeenCalledWith(
      expect.objectContaining({
        patientId: patient.id, wardId: ward.id, bedId: availableBed.id,
        admissionReason: "Inpatient observation.",
      }),
      expect.any(String),
    ));
  });

  it("does not offer admission creation without patient read permission", async () => {
    grant("ADT.READ", "ADT.MANAGE", "BED.READ");
    render(<AdmissionWorkspace />);
    await screen.findByText("MED-A-101");
    expect(screen.queryByRole("button", { name: "New admission" })).not.toBeInTheDocument();
    expect(screen.getByText(/Patient read permission is required/i)).toBeInTheDocument();
  });
});
