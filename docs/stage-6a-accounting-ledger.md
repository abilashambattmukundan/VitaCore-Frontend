# Stage 6A — General ledger and journal controls

**Status: Live accounting workspace and frontend CI validated; browser E2E remains open.**

## Connected frontend workflows

- Chart of accounts loads branch-persisted ledger accounts from the backend.
- Authorized users can create accounts; normal balance is derived from account type and validated server-side.
- Fiscal periods are loaded and created through APIs; overlapping periods are rejected; period close requires a reason and is blocked while draft journals remain.
- Journal drafts use selected open fiscal periods and branch accounts, carry an idempotency key and create balanced debit/credit lines.
- Posting is a separate permission-gated action; backend validates line balance, account status and period dates.
- Reversal creates a separate journal with reason and source linkage; original posted entries remain visible and unchanged.
- Trial balance report loads posted debit/credit totals and account balances for a selected fiscal period.
- UI uses central API client and organization/branch context. No fictional ledger balances or journals are shown as live data.

## Permissions

ACCOUNT.READ/MANAGE, PERIOD.READ/MANAGE, JOURNAL.READ/CREATE/POST/REVERSE. UI gating is not a security boundary; backend authorization and branch membership are authoritative.

## Explicit exclusions

Patient Billing invoices and payments are not auto-posted. Accounts payable/receivable automation, procurement accruals, bank reconciliation, tax/VAT/GST, statutory statements, payroll journals, consolidation and external ERP integrations are not connected. No audited financial statements or statutory compliance are claimed.

## Validation gates

Provider tests verify branch headers, idempotency keys and trial balance routes. Workspace tests verify live branch records, journal draft form and permission gates. Frontend CI passed on feature head 6dbe7ea5bdd55b516bc102db16e19d3db4a542c6: 100 tests across 29 files, ESLint with zero warnings, strict TypeScript and production build. CI: https://github.com/abilashambattmukundan/VitaCore-Frontend/actions/runs/49506972092. Browser E2E must cover branch isolation, duplicate requests, balanced posting, period close guard and immutable reversal workflows.
