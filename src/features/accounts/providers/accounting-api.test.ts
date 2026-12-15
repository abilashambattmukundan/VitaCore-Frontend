import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet, apiPost } from "../../../app/api/api-client";
import { createAccountingApi } from "./accounting-api";

vi.mock("../../../app/api/api-client", () => ({ apiGet: vi.fn(), apiPost: vi.fn() }));
const context = { organizationId: "org-1", branchId: "branch-1" };
const headers = { "X-Organization-Id": "org-1", "X-Branch-Id": "branch-1" };

describe("accounting API provider", () => {
  beforeEach(() => vi.clearAllMocks());

  it("requires organization and branch context", () => {
    expect(() => createAccountingApi({ organizationId: "", branchId: "branch-1" })).toThrow();
    expect(() => createAccountingApi({ organizationId: "org-1", branchId: "" })).toThrow();
  });

  it("scopes ledger, fiscal period and journal reads to the selected branch", () => {
    const api = createAccountingApi(context);
    api.listAccounts();
    api.listPeriods();
    api.listJournals("period-1");
    expect(apiGet).toHaveBeenNthCalledWith(1, "organizations/org-1/accounting/accounts", undefined, headers);
    expect(apiGet).toHaveBeenNthCalledWith(2, "organizations/org-1/accounting/periods", undefined, headers);
    expect(apiGet).toHaveBeenNthCalledWith(3,
      "organizations/org-1/accounting/journals?fiscalPeriodId=period-1", undefined, headers);
  });

  it("loads a trial balance for a selected fiscal period", () => {
    const api = createAccountingApi(context);
    api.getTrialBalance("period-1");
    expect(apiGet).toHaveBeenCalledWith(
      "organizations/org-1/accounting/reports/trial-balance?fiscalPeriodId=period-1",
      undefined, headers,
    );
  });

  it("sends idempotency keys for journal creation and reversal", () => {
    const api = createAccountingApi(context);
    const journal = { fiscalPeriodId: "period-1", journalNumber: "JRN-1",
      journalDate: "2026-12-15", description: "Test posting",
      lines: [{ ledgerAccountId: "cash", debitAmount: 10, creditAmount: 0 },
        { ledgerAccountId: "income", debitAmount: 0, creditAmount: 10 }] };
    api.createJournal(journal, "journal-key");
    expect(apiPost).toHaveBeenNthCalledWith(1, "organizations/org-1/accounting/journals",
      journal, undefined, { ...headers, "Idempotency-Key": "journal-key" });
    const reversal = { fiscalPeriodId: "period-1", journalNumber: "REV-1",
      journalDate: "2026-12-16", reason: "Correct posting" };
    api.reverseJournal("journal-1", reversal, "reversal-key");
    expect(apiPost).toHaveBeenNthCalledWith(2,
      "organizations/org-1/accounting/journals/journal-1/reverse", reversal, undefined,
      { ...headers, "Idempotency-Key": "reversal-key" });
  });
});
