# VitaCore frontend delivery matrix

## Completed application workspaces

| Workspace | Frontend coverage | Current data / integration boundary |
|---|---|---|
| Overview | Hospital summary, service-line indicators, appointments, queue preview, notifications and module shortcuts | Fictional dashboard snapshot |
| Hospital Operations | Cross-domain command centre, patient-flow pulse, bed occupancy, inpatient census, workforce attendance summary, coordination exceptions and owner-module navigation | Read-only aggregation of existing queue, ADT/bed and workforce preview providers; no duplicate domain engines and no live telemetry |
| Patient registry | Branch-scoped patient search and registration, family group directory and atomic first-member link, consent history/grant/revoke | Live backend integration for patient, family and consent APIs; insurance verification, clinical records and patient self-service remain separate |\n| Patients & families | Family health profile presentation, insurance and records preview | Fictional preview UI; not a patient self-service identity or live clinical record system |
| Patient Portal | Family profile switching, appointment request preview, health-record catalogue preview, insurance and consent preference preview, local message drafts | No patient self-service authentication, booking, secure messaging or clinical document delivery; preview actions are explicitly labelled and not presented as submitted clinical transactions |
| Appointments | Doctor discovery, specialty and visit-mode filters, family-member selection and appointment request preview | Local request state; no slot reservation or clinic notification; backend scheduling contract is not available |
| Doctor workspace | Clinician daily overview, schedule search, visit-state preview, workload summary, review queue and navigation to clinical encounters | Fictional clinician/schedule/task data; local changes only; no live scheduling or task system |
| Clinical | Branch-scoped encounters, observations, notes, diagnoses, allergy statements, medication reconciliation, clinical orders, department queues, result capture/amendment/entry-in-error and receipt acknowledgement | Live backend APIs for implemented workflows; governed medication safety, verified prescriber privilege, consistent consent-purpose enforcement and external EHR/LIS/PACS remain blocked or unconnected |
| Nursing & care team | Patient assignments, care tasks, observation entry, handover and escalation review | Browser-local preview; no monitoring or clinical alerting |
| Patient Safety & Quality | Incident register, severity and review workflow, quality indicators and safety-round checklist | Local preview; no emergency response, statutory reporting or clinical incident system |
| Smart queue | Check-in, idempotent token creation, priority triage, pause/resume, call-next, consultation lifecycle and event history | Live branch-scoped backend APIs; kiosk provisioning, public token display, appointment check-in and SMS/push remain unconnected |
| Admission & beds | Ward and bed inventory, admission, transfer, discharge request/confirmation and housekeeping release | Live branch-scoped backend APIs with idempotency, optimistic concurrency and immutable events; hospital-system integration remains unconnected |
| Laboratory | Test catalogue, order worklist, specimen workflow, result draft and local verification; dedicated regression coverage | No analyser, LIS or EHR integration |
| Radiology | Imaging requests, modality schedule, study states, report drafts and verification preview; dedicated regression coverage | No PACS, DICOM or modality integration |
| Pharmacy | Formulary, batch inventory, expiry/reorder watch, medication request review and stock ledger preview; dedicated regression coverage | No prescription validation, dispensing or live inventory |
| Medical records | Longitudinal timeline, document metadata, consent grant/revoke preview, version history and access event history | No secure file storage, server consent enforcement or immutable audit |
| Billing & insurance | Invoice estimates, local payments/refunds, individual/family policy views, claim lifecycle and reporting | No payment gateway, insurer or accounting integration |
| Workforce | Branch staff profiles linked to existing organization identities, shift templates/assignments, manual attendance check-in/out and reasoned leave review | Live branch-scoped backend APIs; attendance is explicitly manual, not biometric/device verified; payroll, statutory calculation and professional credential verification are not connected |
| Configuration Studio | Organisation type, specialties, modules, branches, departments and configuration review | Local configuration draft; no tenant API or licensing enforcement |
| Sentinel Security | Role coverage, access policy drafts, device state, event review and CSV export | Local security preview; no identity provider, device management or backend enforcement |
| Care Intelligence | Aggregate operational signals, data-quality indicators, model registry and governance checklist | Fictional analytics; no live model inference or clinical decision support |
| Integration Hub | FHIR R4, HL7 v2, DICOMweb, analyser, device, identity and payer connector profiles; mapping and activity previews | Local drafts only; no network connections or credentials collected |
| Hospital insights | Operational indicators, workload bars and CSV export | Fictional metrics |
| Module directory | Searchable catalogue and navigation to all workspaces | Static module catalogue |
| Profile & preferences | Profile presentation, theme and local notification preferences | No account or preference service |

| Diagnostics | Cross-service diagnostic directory, lab worklist and imaging summaries, navigation to owning department workflows | Read-only aggregation of Laboratory and Radiology sample providers; cardiac, pulmonary and endoscopy pathways remain planned |
| Insurance | Policy-member directory, masked membership references, coverage utilisation view, claims status overview and routing to billing | Read-only reuse of Billing policy and claim records; no eligibility, benefits, preauthorisation or payer adjudication integration |

| HRMS | Recruitment pipeline, employee lifecycle summary, learning programmes and performance cycles | Fictional HR catalogue; employee profile source is the existing Workforce provider; no recruitment, onboarding, training or performance APIs |
| Accounts | Branch chart of accounts, fiscal periods, idempotent journal drafts, balanced posting and reasoned reversal journals | Live backend general-ledger foundation with trial balance; Billing is not auto-posted; bank reconciliation, AP/AR automation, tax and statutory reporting remain unconnected |
| Procurement | Vendor review, departmental requisitions, purchase orders, issue controls and partial/complete goods receipts | Live backend workflows; no RFQ/tendering, quotation evaluation, vendor payment or automatic Pharmacy inventory posting |
| Management | Executive overview of finance, people, patient flow, beds/admissions and procurement with source-workspace navigation | Read-only aggregation of existing feature providers; no live governed reporting, approval authority or cross-domain writes |

## Data-provider boundaries

- Fictional data is stored under `src/demo`.
- Feature workspaces import catalogue data through feature-specific provider facades in `src/features/*/providers`.
- Doctor workspace sample schedules and tasks are isolated in `src/demo/doctor-workspace-catalog.ts` behind the doctors feature provider.
- Hospital Operations aggregates the existing queue, admission/bed and workforce sample catalogues through `src/features/operations/providers/operations-overview-provider.ts`; it does not own their transactions.
- Diagnostics aggregates Laboratory and Radiology providers read-only through `src/features/diagnostics/providers/diagnostics-provider.ts`; it does not own diagnostic orders, results, imaging or reports.
- Insurance reuses the Billing provider through `src/features/insurance/providers/insurance-provider.ts`; Billing remains the owner of invoices, policy and claim records.
- HRMS uses isolated demo workforce fixtures for its recruitment, learning and performance preview; it does not claim to consume live Workforce staff records. Workforce owns live staff profiles, attendance, rosters and leave.
- Accounts owns the initial general-ledger foundation; Billing continues to own patient invoices, payments and insurance claims. No automatic posting bridge is connected.
- Procurement owns vendor approval, requisitions, purchase orders and receipt records; Pharmacy/Inventory remain the stock and batch owners. Goods receipt does not post stock.
- Management aggregates existing feature providers read-only and routes users to source workspaces; it owns no cross-domain transactions.
- The dashboard uses `src/app/providers/dashboard-provider.ts`.
- This keeps UI imports independent from the demo catalogue location. Patient registry, clinical, ADT/bed management, patient-flow queue and Workforce providers use the central API client with authenticated organization/branch context and backend-enforced authorization. Other feature facades remain preview snapshots.
- Configuration metadata remains in the Configuration Studio feature catalogue.
- A central fetch-based JSON client at `src/app/api/api-client.ts` normalizes errors, supports abort signals and multipart bodies, attaches the Entra API bearer token and verified organization/branch context. Patient registry and organization identity workspaces are connected; other domain endpoints remain pending their own contracts.

## Progressive Web App

- Web app manifest, install prompt hook, service worker, app icons and offline fallback page are included.
- Service worker caches the application shell and static assets only.
- API and authentication paths are excluded from caching. Patient and clinical data are not intentionally stored for offline access.
- Offline mode only supports the shell fallback; live clinical and operational workflows require connectivity.

## Production integration gates

The current repository is a frontend preview, not a live hospital information system. Before production, connect and validate:
1. Authentication, identity verification and account lifecycle.
2. Tenant, branch, role and resource-level authorisation.
3. Patient identity, family relationship and consent services.
4. Appointment availability, reservation and clinic notifications.
5. EHR/EMR, clinical notes, orders, medication safety and signed records.
6. Nursing observations, alerting, escalation and clinical governance.
7. Admission, bed management and housekeeping APIs.
8. LIS, analyser connectivity, result verification and reporting.
9. RIS/PACS, DICOM storage/viewing and imaging integrations.
10. Formulary, prescription validation, dispensing and inventory ledger.
11. Insurer eligibility, benefits, policy verification, preauthorisation, claims submission, document exchange and adjudication.
11. Secure document storage, retention, version control and immutable audit.
12. Payment gateway, insurer eligibility, claims and accounting.
13. Workforce is connected for staff profiles, shift templates/assignments, manual attendance and leave review; remaining gates are payroll, statutory deductions, attendance devices, advanced roster rules and professional credential verification.
14. Enterprise HRMS recruitment, employee lifecycle, contracts, onboarding, learning, performance and statutory HR records.
15. Ledger activity reports, bank reconciliation, accounts payable/receivable, billing-to-ledger posting, tax/statutory finance reporting and external ERP integration.
16. RFQ/tendering, quotation evaluation, contracts, vendor payment/AP matching, inventory hand-off, stock/batch integration and external supplier/ERP connections.
14. Security monitoring, managed devices, session control and incident response.
15. Server-side configuration, subscription/licensing and feature entitlements.
16. Clinical intelligence data pipelines, model evaluation, model monitoring and clinical governance for any future clinical AI.
17. Production integration runtimes, secret management, terminology services, message queues and interoperability conformance testing.
18. Hospital Operations read models, cross-domain data freshness/provenance, authorised reporting, operational alert acknowledgement and audit.
19. Diagnostic service integrations for ECG, pulmonary function, endoscopy and other specialty services, with clinical governance and results lifecycle contracts.

All data currently shown is fictional. Local workflow actions must not be used to make clinical decisions, deliver care, charge patients, determine insurance coverage or demonstrate regulatory compliance.

| Veterinary | Species-aware animal directory, owner reference and vaccination review | Fictional VET identity namespace; isolated from human patient records; no live veterinary clinical, pharmacy or billing APIs |
| Home healthcare | Visit planning board, care needs, visit windows, caregiver labels and assignment review | Fictional preview; no dispatch, GPS, workforce assignment or visit documentation API |
| Maternity services | Antenatal, birth-planning and postnatal journey coordination with administrative checklist | Fictional preview; no diagnosis, fetal monitoring, clinical decision support or delivery record API |
| Configuration Studio expansion | Ecosystem module catalogue for veterinary, home healthcare and maternity | Local configuration draft only; no server entitlements or specialty permissions |
| Sentinel resilience | Service-continuity readiness register for outage, identity, integration and recovery exercises | Planning checklist only; no live monitoring, incident response, paging or backup verification |

- Veterinary uses a dedicated VET identity namespace and never reuses human patient identifiers or EHR records.
- Home healthcare does not create a second workforce or dispatch engine; Workforce remains source of staff and roster data.
- Maternity is a care coordination preview, not a clinical protocol or risk engine.
- Sentinel resilience extends the existing security workspace and does not create a duplicate incident engine.

\n## Stage 1 — Authentication and platform integration\n\n| Capability | Implementation | Status |\n|---|---|---|\n| Microsoft Entra OIDC PKCE | MSAL Browser authorization-code flow | Implemented; environment registration required |\n| Secure API token | Silent API-scope acquisition, Bearer header, sessionStorage cache | Implemented |\n| Identity bootstrap | `GET /api/v1/identity/me` | Implemented |\n| Organization and branch context | Server-provided membership/branch selectors and request headers | Implemented |\n| Organization user administration | User/role listing, membership provisioning, role/status/branch changes | Implemented |\n| Backend authentication hardening | Fail-fast OIDC configuration, strict JWT validation, restricted CORS | Implemented |\n| Production Entra registration and secrets | External environment configuration | Required before deployment |\n\n**Stage 1 validation:** 19 frontend test files / 67 tests passed; ESLint, strict TypeScript and production build passed. Backend validation: 23 tests passed, build and PostgreSQL migration checks passed. Validated frontend head `46bd45db25ab4276dd48af081b67c99b672eaf94`; backend head `53e65e4481c192008654aabaf72f738921b7119d`.

- [Frontend CI](https://github.com/abilashambattmukundan/VitaCore-Frontend/actions/runs/49388112931)
- [Backend CI](https://github.com/abilashambattmukundan/VitaCore-backend/actions/runs/49387254454)

See [Stage 1 detail](milestone-8-stage-1-identity-integration.md).\n
\n## Stage 2 — Patient core and family services\n\n| Capability | Status | Integration boundary |\n|---|---|---|\n| Patient directory | Implemented | Authenticated branch-scoped list/search, capped at 100 results |\n| Patient registration | Implemented | Server MRN uniqueness, branch validation and audit event |\n| Family directory | Implemented | Families visible only through active patient members in the selected branch |\n| Family creation and first member | Implemented | One database save for family and initial membership; audit events for both |\n| Additional family members | Existing API retained | Explicit family management permission; family membership does not imply representative authority |\n| Patient consent history | Implemented | Organization-scoped consent list |\n| Consent grant and revoke | Implemented | Permission-gated, audited backend mutations |\n| Patient identity verification | Not connected | Requires external identity provider contract and verified evidence flow |\n| Patient self-service portal | Not connected | No self-service identity or patient access token model yet |\n| Appointments, messaging and clinical records | Not connected | Separate scheduling, communication and clinical service contracts required |\n\n**Stage 2 validation:** 20 frontend test files / 71 tests passed; ESLint zero warnings, strict TypeScript and production build passed. Backend: 23 tests passed, .NET build and PostgreSQL migration checks passed. Validated frontend head `3d9415173b5e98d5fe3ad95184cb52b90592f7cd`; backend head `fdb81f3509ee4f6ed05db8cbd4e129c85f7d03ff`.

- [Frontend push CI](https://github.com/abilashambattmukundan/VitaCore-Frontend/actions/runs/49390628490)
- [Frontend PR CI](https://github.com/abilashambattmukundan/VitaCore-Frontend/actions/runs/49390642744)
- [Backend push CI](https://github.com/abilashambattmukundan/VitaCore-backend/actions/runs/49389653146)
- [Backend PR CI](https://github.com/abilashambattmukundan/VitaCore-backend/actions/runs/49389665166)

See [Stage 2 closeout](milestone-9-stage-2-patient-core.md).\n