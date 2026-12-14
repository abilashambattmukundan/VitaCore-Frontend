# HuNova VitaCore — Frontend

Premium, configurable healthcare operating system frontend.

## Stack
- React 19 + TypeScript + Vite
- Tailwind CSS 4 foundation and custom responsive design system
- Lucide icons, Recharts and Three.js foundations
- Progressive Web App support with manifest, install prompt, offline fallback and static asset caching; authenticated/API and sensitive data responses are excluded from service-worker caching.

## Current implementation
- Hospital operations overview with responsive shell, theme switching, queue, appointments and department panels.
- Shared design-token system, typed Button/Badge/TextField primitives, accessible focus treatment and skip navigation; feature workspaces are lazy-loaded.
- Patient & Family workspace with family roster, linked family identity presentation, individual profiles, identity-verification handoff, insurance document selection, health-record previews and appointment-service selection.
- Patient Portal workspace with family profile switching, appointment self-service requests, health record library previews, insurance summary, consent preferences and local care-team message drafts.
- Doctor discovery and appointment request workspace with specialty and visit-mode filters, clinician profiles, family-member selection and local request tracking.
- Hospital Configuration Studio with organisation models, specialty and module selection, branch and department setup, suggested modules and configuration review.
- Clinical Workspace with encounter search and status filters, patient context, vitals, allergies, history, consultation-note drafts, diagnosis fields, treatment-plan and medication-record previews, follow-up fields and local encounter creation.
- Nursing & Care Team workspace with patient assignments, acuity labels, care-task tracking, observation entries, shift-handover drafts and a local escalation log.
- Patient Safety & Quality workspace with incident reporting, severity and review workflow, corrective-action tracking, quality indicators and safety-round checklists.
- Admission & Bed Management workspace with ward/bed inventory, derived occupancy metrics, admission creation, bed transfers, discharge-pending workflow and housekeeping readiness transitions.
- Laboratory & Diagnostics workspace with test catalogue, lab order creation, specimen collection and processing states, unverified result entry, local verification and report previews.
- Radiology & Imaging workspace with imaging requests, X-ray/CT/MRI/ultrasound modalities, local scheduling, acquisition tracking, report drafts, radiologist verification controls and study-status worklists.
- Pharmacy & Medication Management workspace with a sample formulary, batch-level stock inventory, expiry/reorder alerts, medication-request review, local stock movements and movement history.
- Billing & Insurance workspace with itemised patient invoices, estimates, partial-payment balances, local payment/refund entries, individual and family insurance policy views, claim lifecycle previews, preauthorisation references and revenue/claims reporting.
- Workforce & HR workspace with staff profiles, department and branch directory, shift templates, attendance status register, leave requests and review, salary estimates with adjustment previews, and professional credential expiry watchlists.
- Medical Records & Document Management workspace with longitudinal patient record timeline, document categories and search, metadata-only attachment previews, consent-scoped access grant/revocation previews, version history and restore-to-draft workflow, and access audit-history preview.
- Smart Queue & Patient Flow workspace with patient check-in, token generation, urgency prioritisation, queue filtering, status transitions, department workload boards and local call history.
- Sentinel Security workspace with role and permission-domain review, access policy drafts, device inventory state, security event review and CSV export preview.
- Care Intelligence workspace with aggregate operational signals, data-quality indicators, model registry and governance readiness checklist; no clinical AI inference is active.
- Integration Hub workspace with FHIR R4, HL7 v2, DICOMweb, analyser, device, identity and payer connector profiles, canonical field-mapping review and integration activity previews.
- Platform workspace for hospital insight summaries, module directory, profile presentation and local notification/display preferences.
- Progressive Web App foundation with install prompt support, app manifest, offline shell and service worker caching for static application assets only.
- Central API client scaffold with typed request helpers, normalized errors, same-origin cookie credentials by default and multipart support; no feature endpoints are connected yet.
- Fictional catalogue data is isolated under `src/demo`; each feature UI imports through its own provider facade under `src/features/*/providers`, providing a clear replacement boundary for API-backed adapters. The current providers remain local preview adapters and do not call production APIs. Medical-record content, consent grants, version history and audit events are fictional and browser-local; no secure document storage, identity/consent enforcement or immutable audit service is connected.

## API integration foundation
- Configure `VITE_API_BASE_URL` through `.env`; the default service root is `/api/v1`.
- Feature service modules should call the shared `src/app/api/api-client.ts` helpers rather than creating independent HTTP clients.
- The API client does not persist bearer tokens or sensitive patient data in browser storage.
- Feature provider facades still return local snapshots until backend endpoint contracts and async loading/error states are integrated.

## PWA and offline behaviour
- The service worker caches the application shell and static assets only. API and authentication paths are excluded.
- No patient records, clinical notes, credentials, tokens or other sensitive content is intentionally persisted for offline access.
- Offline support is limited to loading the application shell; live workflows require network connectivity and connected services.

## Product principles
- A configurable platform for single-specialty clinics, dental, dermatology/skincare, veterinary, general hospitals and multi-specialty hospital networks.
- Individual patient identity and records remain distinct, even when patients are connected through a family ID.
- Family insurance and individual policies must be supported independently.
- National ID / medical-card verification must happen through approved secure identity providers; never collect or store raw national ID values in ordinary frontend forms.
- Specialty catalog, departments, care pathways and workflows are tenant-configurable.
- Build each feature as a clear boundary with focused components, types, schemas, API services and tests. Keep components comfortably below 700–750 lines.

## Clinical safety and integration
All names, patient IDs, metrics, appointments, insurance balances and records currently shown are fictional UI demonstration data. These frontend slices do not perform identity verification, submit insurance claims, reserve real appointment slots, persist tenant configuration, create signed clinical records, issue prescriptions, administer medication, monitor patients, send clinical escalations or access clinical systems. Radiology preview data includes no actual medical images, PACS/DICOM integration or clinical interpretation. Pharmacy preview data does not create prescriptions, validate medication safety, dispense medicines or update a live stock ledger. Billing preview data does not charge payment methods, initiate refunds, submit claims, confirm insurer decisions, calculate actual policy entitlements or update an accounting ledger. Role controls, device state, security event review and access policy drafts in the frontend are presentation-only and are not authorization boundaries. Smart Queue tokens and call actions are local previews only. Hospital insight values and platform preferences are fictional/session-local. The PWA caches static application resources only and does not make clinical workflows available offline. Those actions require authenticated backend APIs, consent enforcement, audit logging and approved integrations.

## Local development
```bash
npm install
npm run dev
npm run test
npm run lint
npm run typecheck
npm run build
```
