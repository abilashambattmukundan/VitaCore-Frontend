import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PatientRegistryWorkspace } from "./PatientRegistryWorkspace";
const state = vi.hoisted(() => ({
  value: {
    selectedOrganization: { organizationId: "org-1", name: "Vita Clinic", permissions: ["PATIENT.READ", "PATIENT.MANAGE", "PATIENT.FAMILY_MANAGE"] as string[] },
    selectedBranch: { branchId: "branch-1", name: "Main Branch" } as { branchId: string; name: string } | null,
  },
}));
vi.mock("../auth/auth-context", () => ({ useAuth: () => state.value }));
const fetchMock = vi.fn();
const patient = { id: "patient-1", medicalRecordNumber: "MRN-1001", givenName: "Asha", familyName: "Menon", preferredName: "Ash", dateOfBirth: "1990-04-12" };
function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: { "content-type": "application/json" } });
}
describe("PatientRegistryWorkspace", () => {
  beforeEach(() => {
    state.value = {
      selectedOrganization: { organizationId: "org-1", name: "Vita Clinic", permissions: ["PATIENT.READ", "PATIENT.MANAGE", "PATIENT.FAMILY_MANAGE"] },
      selectedBranch: { branchId: "branch-1", name: "Main Branch" },
    };
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockImplementation(async (url: string, init: RequestInit = {}) => {
      if (url.includes("/patients/") && url.includes("/consents")) return json([]);
      if (url.includes("/patients/") && init.method === "POST") return json({ ...patient, id: "patient-2", medicalRecordNumber: "MRN-1002" }, 201);
      if (url.includes("/patients/")) return json([patient]);
      if (url.includes("/patient-families/") && init.method === "POST") return json({
        id: "family-1", familyNumber: "FAM-01", displayName: "Menon Family",
        members: [{ patientId: patient.id, medicalRecordNumber: patient.medicalRecordNumber, givenName: patient.givenName, familyName: patient.familyName, relationshipCode: "SELF", isPrimaryContact: true }],
      }, 201);
      if (url.includes("/patient-families/")) return json([]);
      return json([]);
    });
  });
  it("loads live patient and family directories for the selected organization and branch", async () => {
    render(<PatientRegistryWorkspace />);
    expect(await screen.findByText("Asha Menon")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/organizations/org-1/patients/", expect.objectContaining({ method: "GET" }));
    const request = fetchMock.mock.calls.find(call => String(call[0]).includes("/patients/"));
    const headers = request?.[1].headers as Headers;
    expect(headers.get("X-Organization-Id")).toBe("org-1");
    expect(headers.get("X-Branch-Id")).toBe("branch-1");
  });
  it("registers a patient through the protected backend endpoint", async () => {
    render(<PatientRegistryWorkspace />);
    await screen.findByText("Asha Menon");
    fireEvent.click(screen.getByRole("button", { name: "Register patient" }));
    fireEvent.change(screen.getByLabelText("Medical record number"), { target: { value: "MRN-1002" } });
    fireEvent.change(screen.getByLabelText("Given name"), { target: { value: "Ravi" } });
    fireEvent.change(screen.getByLabelText("Family name"), { target: { value: "Nair" } });
    fireEvent.change(screen.getByLabelText("Date of birth"), { target: { value: "1988-08-08" } });
    fireEvent.click(screen.getByRole("button", { name: "Register patient" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/organizations/org-1/patients/",
      expect.objectContaining({ method: "POST", body: expect.stringContaining('"medicalRecordNumber":"MRN-1002"') }),
    ));
    expect(await screen.findByText(/Patient MRN-1002 was registered successfully/)).toBeInTheDocument();
  });
  it("does not load patient data without an explicitly selected branch", () => {
    state.value.selectedBranch = null;
    render(<PatientRegistryWorkspace />);
    expect(screen.getByText(/Select an authorized branch/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("enforces read permissions in the workspace presentation", () => {
    state.value.selectedOrganization.permissions = [];
    render(<PatientRegistryWorkspace />);
    expect(screen.getByText(/does not have permission to read patient records/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
