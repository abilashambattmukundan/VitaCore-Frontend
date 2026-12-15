import { apiGet, apiPost } from "../../../app/api/api-client";

export type AccountingContext = { organizationId: string; branchId: string };
export type AccountingBaseCurrency = { baseCurrencyCode: string | null; configuredByIdentityId: string | null; configuredAtUtc: string | null; version: number | null };
export type LedgerAccount = {
  id: string; code: string; name: string; accountTypeCode: "ASSET" | "LIABILITY" | "EQUITY" | "INCOME" | "EXPENSE";
  normalBalanceCode: "DEBIT" | "CREDIT"; isActive: boolean;
};
export type FiscalPeriod = {
  id: string; periodCode: string; startsOn: string; endsOn: string; statusCode: "OPEN" | "CLOSED";
  closedByIdentityId: string | null; closedAtUtc: string | null; closeReason: string | null;
};
export type JournalLine = {
  id: string; lineNumber: number; ledgerAccountId: string; code: string; name: string;
  debitAmount: number; creditAmount: number; memo: string | null;
};
export type JournalEntry = {
  id: string; fiscalPeriodId: string; journalNumber: string; journalDate: string;
  description: string; statusCode: "DRAFT" | "POSTED"; debitTotal: number; creditTotal: number;
  createdByIdentityId?: string; postedByIdentityId?: string | null; postedAtUtc: string | null;
  reversalOfJournalId: string | null; reversedByJournalId: string | null; version?: number;
  lines?: JournalLine[];
};
export type TrialBalance = {
  id: string; periodCode: string; startsOn: string; endsOn: string; statusCode: "OPEN" | "CLOSED";
  debitTotal: number; creditTotal: number; isBalanced: boolean;
  accounts: { id: string; code: string; name: string; accountTypeCode: string;
    normalBalanceCode: string; debitTotal: number; creditTotal: number; balance: number }[];
};
export type CreateJournalInput = {
  fiscalPeriodId: string; journalNumber: string; journalDate: string; description: string;
  lines: { ledgerAccountId: string; debitAmount: number; creditAmount: number; memo?: string | null }[];
};
const base = (organizationId: string) => `organizations/${encodeURIComponent(organizationId)}/accounting`;

export function createAccountingApi(context: AccountingContext) {
  if (!context.organizationId.trim() || !context.branchId.trim())
    throw new Error("An authorized organization and branch context are required.");
  const root = base(context.organizationId);
  const headers = { "X-Organization-Id": context.organizationId, "X-Branch-Id": context.branchId };
  return {
    getBaseCurrency: (signal?: AbortSignal) => apiGet<AccountingBaseCurrency>(`${root}/settings/base-currency`, signal, headers),
    setBaseCurrency: (baseCurrencyCode: string, signal?: AbortSignal) =>
      apiPost<AccountingBaseCurrency>(`${root}/settings/base-currency`, { baseCurrencyCode }, signal, headers),
    listAccounts: (signal?: AbortSignal) => apiGet<LedgerAccount[]>(`${root}/accounts`, signal, headers),
    createAccount: (input: { code: string; name: string; accountTypeCode: LedgerAccount["accountTypeCode"]; normalBalanceCode: LedgerAccount["normalBalanceCode"] }, signal?: AbortSignal) =>
      apiPost<LedgerAccount>(`${root}/accounts`, input, signal, headers),
    listPeriods: (signal?: AbortSignal) => apiGet<FiscalPeriod[]>(`${root}/periods`, signal, headers),
    createPeriod: (input: { periodCode: string; startsOn: string; endsOn: string }, signal?: AbortSignal) =>
      apiPost<FiscalPeriod>(`${root}/periods`, input, signal, headers),
    closePeriod: (id: string, reason: string, signal?: AbortSignal) =>
      apiPost<FiscalPeriod>(`${root}/periods/${encodeURIComponent(id)}/close`, { reason }, signal, headers),
    getTrialBalance: (fiscalPeriodId: string, signal?: AbortSignal) =>
      apiGet<TrialBalance>(`${root}/reports/trial-balance?fiscalPeriodId=${encodeURIComponent(fiscalPeriodId)}`, signal, headers),
    listJournals: (fiscalPeriodId?: string, signal?: AbortSignal) => {
      const suffix = fiscalPeriodId ? `?fiscalPeriodId=${encodeURIComponent(fiscalPeriodId)}` : "";
      return apiGet<JournalEntry[]>(`${root}/journals${suffix}`, signal, headers);
    },
    getJournal: (id: string, signal?: AbortSignal) =>
      apiGet<JournalEntry>(`${root}/journals/${encodeURIComponent(id)}`, signal, headers),
    createJournal: (input: CreateJournalInput, idempotencyKey: string, signal?: AbortSignal) =>
      apiPost<JournalEntry>(`${root}/journals`, input, signal, { ...headers, "Idempotency-Key": idempotencyKey }),
    postJournal: (id: string, signal?: AbortSignal) =>
      apiPost<JournalEntry>(`${root}/journals/${encodeURIComponent(id)}/post`, {}, signal, headers),
    reverseJournal: (id: string, input: { fiscalPeriodId: string; journalNumber: string; journalDate: string; reason: string }, idempotencyKey: string, signal?: AbortSignal) =>
      apiPost<JournalEntry>(`${root}/journals/${encodeURIComponent(id)}/reverse`, input, signal,
        { ...headers, "Idempotency-Key": idempotencyKey }),
  };
}
