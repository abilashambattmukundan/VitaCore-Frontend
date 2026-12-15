import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SmartQueueWorkspace } from "./SmartQueueWorkspace";

const mocks = vi.hoisted(() => ({
  auth: {
    selectedOrganization: { organizationId: "org-1", permissions: [] as string[] },
    selectedBranch: { branchId: "branch-1" },
  },
  apiFactory: vi.fn(),
  api: {
    listDepartments: vi.fn(), listEntries: vi.fn(), checkIn: vi.fn(), callNext: vi.fn(),
    updateStatus: vi.fn(), updatePriority: vi.fn(), listEvents: vi.fn(),
  },
  patientApi: { listPatients: vi.fn() },
}));

vi.mock("../auth/auth-context", () => ({ useAuth: () => mocks.auth }));
vi.mock("./providers/queue-provider", () => ({ createQueueApi: (...args: unknown[]) => { mocks.apiFactory(...args); return mocks.api; } }));
vi.mock("../patients/providers/patient-care-api", () => ({ createPatientCareApi: () => mocks.patientApi }));

const department = { id: "dept-1", departmentCode: "GENERAL_MEDICINE", displayName: "General Medicine", isActive: true };
const patient = { id: "patient-1", medicalRecordNumber: "MRN-100", givenName: "Mira", familyName: "Das", preferredName: null };
const entry = {
  id: "queue-1", patientId: patient.id, departmentId: department.id, departmentCode: department.departmentCode,
  departmentName: department.displayName, queueNumber: 1, token: "GM-001", visitTypeCode: "CONSULTATION",
  priorityCode: "ROUTINE", statusCode: "WAITING", checkedInAtUtc: "2026-12-15T09:00:00Z",
  calledAtUtc: null, startedAtUtc: null, completedAtUtc: null, cancelledAtUtc: null,
  pausedAtUtc: null, waitingMinutes: 12, version: 1,
};

function grant(...permissions: string[]) {
  mocks.auth.selectedOrganization.permissions = permissions;
}

describe("SmartQueueWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.apiFactory.mockClear();
    vi.stubGlobal("crypto", { randomUUID: () => "queue-test-idempotency-key" });
    grant("QUEUE.READ", "QUEUE.CHECK_IN", "QUEUE.CALL_NEXT", "QUEUE.MANAGE", "QUEUE.TRIAGE", "PATIENT.READ", "DEPARTMENT.READ");
    mocks.api.listDepartments.mockResolvedValue([department]);
    mocks.api.listEntries.mockResolvedValue([entry]);
    mocks.api.listEvents.mockResolvedValue([]);
    mocks.api.checkIn.mockResolvedValue({ ...entry, id: "queue-2", token: "GM-002" });
    mocks.api.callNext.mockResolvedValue({ ...entry, statusCode: "CALLED", calledAtUtc: new Date().toISOString() });
    mocks.api.updateStatus.mockResolvedValue({ ...entry, statusCode: "IN_CONSULTATION" });
    mocks.api.updatePriority.mockResolvedValue({ ...entry, priorityCode: "URGENT" });
    mocks.patientApi.listPatients.mockResolvedValue([patient]);
  });

  it("loads live queue data without sample or preview records", async () => {
    render(<SmartQueueWorkspace />);
    expect((await screen.findAllByText("GM-001")).length).toBeGreaterThan(0);
    expect((await screen.findAllByText("Mira Das")).length).toBeGreaterThan(0);
    expect(screen.queryByText(/fictional|preview data|sample data/i)).not.toBeInTheDocument();
    expect(mocks.api.listEntries).toHaveBeenCalled();
    expect(mocks.api.listDepartments).toHaveBeenCalled();
  });

  it("requires a patient and department before enabling walk-in token creation", async () => {
    render(<SmartQueueWorkspace />);
    await screen.findAllByText("GM-001");
    await waitFor(() => expect(mocks.apiFactory).toHaveBeenCalledWith({ organizationId: "org-1", branchId: "branch-1" }));
    fireEvent.click(screen.getByRole("button", { name: "Check in patient" }));
    const patientSelect = screen.getByLabelText("Patient") as HTMLSelectElement;
    const departmentSelect = screen.getByLabelText("Department") as HTMLSelectElement;
    fireEvent.change(patientSelect, { target: { value: patient.id } });
    fireEvent.change(departmentSelect, { target: { value: department.id } });
    fireEvent.change(screen.getByLabelText("Visit type"), { target: { value: "FOLLOW_UP" } });
    expect(patientSelect.value).toBe(patient.id);
    expect(departmentSelect.value).toBe(department.id);
    const createButton = screen.getByRole("button", { name: "Create queue token" });
    await waitFor(() => expect(createButton).toBeEnabled());
    expect(createButton).toBeEnabled();
    expect(mocks.api.checkIn).not.toHaveBeenCalled();
  });

  it("submits the selected visit type with an idempotency key", async () => {
    render(<SmartQueueWorkspace />);
    await screen.findAllByText("GM-001");
    fireEvent.click(screen.getByRole("button", { name: "Check in patient" }));
    fireEvent.change(screen.getByLabelText("Patient"), { target: { value: patient.id } });
    fireEvent.change(screen.getByLabelText("Department"), { target: { value: department.id } });
    fireEvent.change(screen.getByLabelText("Visit type"), { target: { value: "FOLLOW_UP" } });
    fireEvent.click(screen.getByRole("button", { name: "Create queue token" }));
    expect(await screen.findByText("Patient checked in. The queue token is active.")).toBeInTheDocument();
    expect(mocks.api.checkIn).toHaveBeenCalledWith(
      { patientId: patient.id, departmentId: department.id, visitTypeCode: "FOLLOW_UP" },
      "queue-test-idempotency-key",
    );
  });

  it("calls the next patient only after a department is selected", async () => {
    render(<SmartQueueWorkspace />);
    await screen.findAllByText("GM-001");
    const departmentFilter = screen.getByDisplayValue("All departments");
    fireEvent.change(departmentFilter, { target: { value: department.id } });
    fireEvent.click(screen.getByRole("button", { name: "Call next patient" }));
    await waitFor(() => expect(mocks.api.callNext).toHaveBeenCalledWith(department.id));
  });

  it("requires queue and patient permissions before showing patient flow", () => {
    grant("QUEUE.READ", "DEPARTMENT.READ");
    render(<SmartQueueWorkspace />);
    expect(screen.getByText(/QUEUE.READ, PATIENT.READ and DEPARTMENT.READ/i)).toBeInTheDocument();
    expect(mocks.api.listEntries).not.toHaveBeenCalled();
    expect(mocks.patientApi.listPatients).not.toHaveBeenCalled();
  });
  afterEach(() => vi.unstubAllGlobals());
});
