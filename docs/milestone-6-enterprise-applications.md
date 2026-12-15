# M6 — Enterprise Applications

## Scope
M6 adds the enterprise administration layer for HRMS, Accounts, Procurement and Management, while retaining Workforce as the operational staff profile, shift assignment, manual attendance and leave application. This separates enterprise lifecycle and governance from department-level transactions.

## Delivered
- **HRMS:** recruitment pipeline with candidate-stage filtering, employee lifecycle summary, learning programme progress and performance-cycle overview. Existing employee profiles are referenced read-only from Workforce.
- **Accounts:** live branch chart of accounts, fiscal periods, idempotent journal drafts, balanced posting and reasoned reversing journals. Patient invoices, payments and claims remain owned by Billing and are not auto-posted. Ledger activity reports, bank reconciliation, AP/AR automation and statutory reporting remain open.
- **Procurement:** live vendor due diligence review, department requisition creation/submission/approval, purchase order draft/issue and partial/complete goods receipt APIs. Goods receipt does not update Pharmacy inventory. RFQ, quotation evaluation, contracts, vendor payments and stock posting remain open.
- **Management:** cross-domain executive overview aggregating finance, people, patient flow, beds/admissions and procurement signals; routes every indicator to its owning workspace.
- **Workforce:** branch-scoped staff profiles, shift templates/assignments, manually recorded attendance and reasoned leave review are connected to the backend. Payroll estimates and credential watch are not presented as live services.
- Added responsive layouts, lazy-loaded navigation, feature-scoped provider facades, isolated sample enterprise catalogue and regression tests.

## Ownership boundaries
- HRMS owns talent acquisition, onboarding readiness, learning and performance previews. Workforce owns live staff profiles, manual attendance, rosters and leave; salary and credential services are not connected.
- Accounts owns the future general ledger and finance-control domain. Billing owns patient invoices, payments and insurance claims.
- Procurement owns supplier sourcing and purchasing lifecycle. Pharmacy/Inventory own stock, batches and dispensing-related inventory.
- Management is a read-only reporting and navigation surface; it does not own source transactions, approve financial entries or alter clinical/operational records.
- HRMS and Management remain preview-only. Accounts and Procurement use live backend APIs for the documented workflow slices; no guessed endpoints are called. No procurement receipt is represented as a stock transaction.

## Backend and production gates
The linked VitaCore backend now exposes the initial Accounts general-ledger API and Procurement vendor/requisition/purchase-order/goods-receipt APIs in addition to patient, clinical, ADT, queue and workforce APIs. HRMS and governed Management reporting APIs remain unimplemented. Production requires tenant/branch/department-aware authorisation; employee identity and contracts; recruitment and onboarding workflow; payroll, statutory deductions and filings; training and performance records; ledger activity, bank reconciliation, AP/AR, tax/statutory finance reporting and billing-to-ledger posting; RFQ/tendering, quotation evaluation, contracts, vendor payments/AP matching, Pharmacy stock posting, inventory hand-off and external supplier integrations; and governed executive reporting with freshness/provenance and row-level permissions. These remain explicit integration gates.

## Validation
M6 acceptance requires the full Vitest suite, ESLint with zero warnings, strict TypeScript and production build to pass on the final milestone commit. Tests cover HRMS candidate filtering and Workforce hand-off, Accounts branch-scoped provider/workspace loading and journal controls, live vendor/requisition/purchase-order/receipt provider and workspace workflows with Pharmacy stock ownership disclosure, and Management source-workspace navigation.
