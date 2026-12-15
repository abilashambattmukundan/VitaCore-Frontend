import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AccountsWorkspace } from "./AccountsWorkspace";

const mocks = vi.hoisted(() => ({
  auth: { selectedOrganization: { organizationId: "org-1", permissions: [] as string[] },
    selectedBranch: { branchId: "branch-1" } },
  api: {
    getBaseCurrency: vi.fn(), setBaseCurrency: vi.fn(), listAccounts: vi.fn(), createAccount: vi.fn(), listPeriods: vi.fn(), createPeriod: vi.fn(),
    closePeriod: vi.fn(), listJournals: vi.fn(), getJournal: vi.fn(), createJournal: vi.fn(),
    postJournal: vi.fn(), reverseJournal: vi.fn(),
  },
}));

vi.mock("../auth/auth-context", () => ({ useAuth: () => mocks.auth }));
vi.mock("./providers/accounting-api", () => ({ createAccountingApi: () => mocks.api }));

const accounts = [
  { id: "cash", code: "1000", name: "Cash at bank", accountTypeCode: "ASSET", normalBalanceCode: "DEBIT", isActive: true },
  { id: "income", code: "4000", name: "Clinical revenue", accountTypeCode: "INCOME", normalBalanceCode: "CREDIT", isActive: true },
];
const periods = [{ id: "period-1", periodCode: "DEC-2026", startsOn: "2026-12-01",
  endsOn: "2026-12-31", statusCode: "OPEN", closedByIdentityId: null, closedAtUtc: null, closeReason: null }];

describe("AccountsWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.selectedOrganization.permissions = [
      "ACCOUNT.READ", "ACCOUNT.MANAGE", "PERIOD.READ", "PERIOD.MANAGE",
      "JOURNAL.READ", "JOURNAL.CREATE", "JOURNAL.POST", "JOURNAL.REVERSE",
    ];
    mocks.api.getBaseCurrency.mockResolvedValue({ baseCurrencyCode: null, configuredByIdentityId: null, configuredAtUtc: null, version: null });
    mocks.api.setBaseCurrency.mockResolvedValue({ baseCurrencyCode: "INR", configuredByIdentityId: "identity-1", configuredAtUtc: "2026-12-16T00:00:00Z", version: 1 });
    mocks.api.listAccounts.mockResolvedValue(accounts);
    mocks.api.listPeriods.mockResolvedValue(periods);
    mocks.api.listJournals.mockResolvedValue([]);
  });

  it("renders persisted branch ledger data rather than illustrative balances", async () => {
    render(<AccountsWorkspace onNavigate={vi.fn()} />);
    expect(await screen.findByText("Cash at bank")).toBeInTheDocument();
    expect(screen.getByText("Live branch accounting records")).toBeInTheDocument();
    expect(screen.queryByText(/illustrative ledger view|fictional/i)).not.toBeInTheDocument();
    expect(mocks.api.listAccounts).toHaveBeenCalled();
    expect(mocks.api.listPeriods).toHaveBeenCalled();
  });

  it("opens a journal draft form only when write permission and ledger context are available", async () => {
    render(<AccountsWorkspace onNavigate={vi.fn()} />);
    await screen.findByText("Cash at bank");
    fireEvent.click(screen.getByRole("button", { name: "Journals" }));
    fireEvent.click(screen.getByRole("button", { name: /New journal/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("Debit account")).toBeInTheDocument();
    expect(screen.getByLabelText("Credit account")).toBeInTheDocument();
  });

  it("does not request the chart of accounts without read or manage permission", async () => {
    mocks.auth.selectedOrganization.permissions = ["JOURNAL.READ"];
    render(<AccountsWorkspace onNavigate={vi.fn()} />);
    await waitFor(() => expect(mocks.api.listJournals).toHaveBeenCalled());
    expect(mocks.api.listAccounts).not.toHaveBeenCalled();
  });
});
