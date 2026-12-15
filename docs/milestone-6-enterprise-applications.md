# M6 — Enterprise Applications

## Scope
M6 adds the enterprise administration layer for HRMS, Accounts, Procurement and Management, while retaining Workforce as the operational staff profile, shift assignment, manual attendance and leave application. This separates enterprise lifecycle and governance from department-level transactions.

## Delivered
- **HRMS:** recruitment pipeline with candidate-stage filtering, employee lifecycle summary, learning programme progress and performance-cycle overview. Existing employee profiles are referenced read-only from Workforce.
- **Accounts:** chart of accounts, account-group filtering, journal review table, debit/credit balance control and patient receivables estimate derived from Billing. Patient invoices, payments and claims remain owned by Billing.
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
The linked VitaCore backend exposes the foundational patient, clinical, ADT, queue and workforce APIs, but no enterprise API contracts for HRMS, Accounts, Procurement or Management. Production requires tenant/branch/department-aware authorisation; employee identity and contracts; recruitment and onboarding workflow; payroll, statutory deductions and filings; training and performance records; chart-of-accounts configuration, journal posting, period close, bank reconciliation, AP/AR and audit; vendor due diligence, RFQ, quotation evaluation, purchase approvals, purchase orders, goods receipt and inventory hand-off; and governed executive reporting with freshness/provenance and row-level permissions. These remain explicit integration gates.

## Validation
M6 acceptance requires the full Vitest suite, ESLint with zero warnings, strict TypeScript and production build to pass on the final milestone commit. Tests cover HRMS candidate filtering and Workforce hand-off, Accounts account filtering and Billing hand-off, Procurement requisition filtering and Pharmacy hand-off, and Management source-workspace navigation.
