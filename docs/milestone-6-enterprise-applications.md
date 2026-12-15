# M6 — Enterprise Applications

## Scope
M6 adds the enterprise administration layer for HRMS, Accounts, Procurement and Management, while retaining Workforce as the operational staff profile, shift assignment, manual attendance and leave application. This separates enterprise lifecycle and governance from department-level transactions.

## Delivered
- **HRMS:** recruitment pipeline with candidate-stage filtering, employee lifecycle summary, learning programme progress and performance-cycle overview. Existing employee profiles are referenced read-only from Workforce.
- **Accounts:** live branch chart of accounts, fiscal periods, idempotent journal drafts, balanced posting and reasoned reversing journals. Patient invoices, payments and claims remain owned by Billing and are not auto-posted. Ledger activity reports, bank reconciliation, AP/AR automation and statutory reporting remain open.
- **Procurement:** vendor register, requisition lifecycle list, status filtering, open request values and links to Pharmacy stock. Procurement does not create a second inventory ledger.
- **Management:** cross-domain executive overview aggregating finance, people, patient flow, beds/admissions and procurement signals; routes every indicator to its owning workspace.
- **Workforce:** branch-scoped staff profiles, shift templates/assignments, manually recorded attendance and reasoned leave review are connected to the backend. Payroll estimates and credential watch are not presented as live services.
- Added responsive layouts, lazy-loaded navigation, feature-scoped provider facades, isolated sample enterprise catalogue and regression tests.

## Ownership boundaries
- HRMS owns talent acquisition, onboarding readiness, learning and performance previews. Workforce owns live staff profiles, manual attendance, rosters and leave; salary and credential services are not connected.
- Accounts owns the future general ledger and finance-control domain. Billing owns patient invoices, payments and insurance claims.
- Procurement owns supplier sourcing and purchasing lifecycle. Pharmacy/Inventory own stock, batches and dispensing-related inventory.
- Management is a read-only reporting and navigation surface; it does not own source transactions, approve financial entries or alter clinical/operational records.
- All current records are fictional/local preview data. No guessed API endpoints are called and no action is represented as a real employee, financial, supplier or inventory transaction.

## Backend and production gates
The linked VitaCore backend now exposes the initial Accounts general-ledger API (chart of accounts, fiscal periods, journal draft/post/reversal) in addition to patient, clinical, ADT, queue and workforce APIs. HRMS, Procurement and governed Management reporting APIs remain unimplemented. Production requires tenant/branch/department-aware authorisation; employee identity and contracts; recruitment and onboarding workflow; payroll, statutory deductions and filings; training and performance records; ledger activity, bank reconciliation, AP/AR, tax/statutory finance reporting and billing-to-ledger posting; vendor due diligence, RFQ, quotation evaluation, purchase approvals, purchase orders, goods receipt and inventory hand-off; and governed executive reporting with freshness/provenance and row-level permissions. These remain explicit integration gates.

## Validation
M6 acceptance requires the full Vitest suite, ESLint with zero warnings, strict TypeScript and production build to pass on the final milestone commit. Tests cover HRMS candidate filtering and Workforce hand-off, Accounts branch-scoped provider/workspace loading and journal controls, Procurement requisition filtering and Pharmacy hand-off, and Management source-workspace navigation.
