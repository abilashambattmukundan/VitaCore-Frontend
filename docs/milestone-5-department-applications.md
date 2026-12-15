# M5 — Department Applications

## Scope
M5 consolidates the department-facing application surfaces for Pharmacy, Laboratory, Radiology, Insurance and Diagnostics. Each department has a feature-scoped workspace and provider boundary. Existing Laboratory, Radiology and Pharmacy screens are brought under a consistent milestone acceptance and regression-test gate; Insurance and Diagnostics receive dedicated workspaces.

## Delivered
- **Pharmacy:** existing formulary, batch stock, expiry/reorder watch, medication-request review and stock-movement preview retained. Added a dedicated regression test. The UI clearly states that it is not a prescribing or dispensing system.
- **Laboratory:** existing test catalogue, worklist, specimen stages, unverified result drafts and local verification preview retained. Added a dedicated regression test. No analyser/LIS/EHR is connected.
- **Radiology:** existing imaging request, modality scheduling, acquisition stages and report-draft preview retained. Added a dedicated regression test. No PACS, DICOM viewer, modality or EHR is connected.
- **Insurance:** added a searchable policy-member directory, masked member references, coverage-utilisation visualisation and claims status overview. The feature provider reuses Billing-owned policy and claim records; claim management routes to Billing rather than creating a second claims engine.
- **Diagnostics:** added a service-line directory and read-only aggregation of existing Laboratory and Radiology counts. Cardiac, pulmonary and endoscopy pathways are explicitly marked as planned, not available workflows.
- Added department navigation and responsive workspace styling for Insurance and Diagnostics.

## Ownership and safety boundaries
- Billing remains the source owner for invoices, policies and claims. Insurance is a coordination/read-only view.
- Laboratory owns laboratory orders, specimen handling and result workflow.
- Radiology owns imaging requests, acquisition and report workflow.
- Pharmacy owns the existing pharmacy preview workflow; it is not a live medication safety, prescription or dispensing service.
- Diagnostics is an aggregate directory only; it does not own or duplicate diagnostic orders, results, imaging or reports.
- All current records are fictional/local preview data. UI role selectors are not authorization controls. No guessed backend endpoints or live clinical transactions are used.

## Backend status
The linked VitaCore backend repository's current main tree exposes only a README; no department API contracts were available to wire. Production requires authenticated tenant/branch/department permissions, patient and order identity, audit, workflow concurrency, terminology and validation, LIS/analyser, RIS/PACS/DICOM, medication/formulary/inventory, insurer eligibility/benefits/preauthorisation/claims, secure documents and integration monitoring. These remain production blockers, not hidden assumptions.

## Validation
Dedicated tests cover all five department workspaces, preview disclosures, filtering and ownership navigation. CI must pass the complete Vitest suite, ESLint with zero warnings, strict TypeScript and production build before M5 can be marked complete.
