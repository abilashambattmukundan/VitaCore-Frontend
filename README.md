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
- Clinical Workspace connected to backend encounter, observation, note, diagnosis, draft medication-plan, allergy and medication-reconciliation APIs, clinical orders, result capture/amendment, result receipt acknowledgement and permission-gated order replacement.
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
- Central API client with typed request helpers, normalized errors, Entra access-token acquisition, organization/branch context headers, same-origin credentials and multipart support.
- Fictional catalogue data for not-yet-integrated modules is isolated under `src/demo`. Each feature imports through a provider facade under `src/features/*/providers`. Identity, organization/branch administration, patient/family, consent history, clinical encounters and orders/results use authenticated backend APIs. Other operational modules remain local preview adapters. Medical-record content, attachment previews, insurance and billing actions, workforce data, pharmacy stock, radiology studies and most hospital operations are still fictional/local; they are not presented as live clinical integrations.

## API integration foundation
- Configure `VITE_API_BASE_URL` through `.env`; the default service root is `/api/v1`.
- Microsoft Entra ID authorization-code flow with PKCE supplies API access tokens through MSAL; tokens are not persisted in local storage.
- The API client attaches the validated bearer token and selected organization/branch context. The backend independently validates membership, branch access and permissions.
- Connected feature providers include identity/organization administration, patient/family and consent history, clinical encounter foundation, allergy and medication reconciliation, department queues, clinical orders, result capture/amendment/entry-in-error, result acknowledgement and order replacement.
- Other feature provider facades intentionally remain local preview adapters until their backend contracts, authorization, audit and integration tests are complete.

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
Connected identity, patient/family, consent-history and clinical encounter/order workflows use authenticated backend APIs. Other names, patient IDs, metrics, appointments, insurance balances and records in unintegrated modules remain fictional UI preview data. The platform does not yet perform external identity-proofing, submit insurance claims, reserve real appointment slots, persist all tenant configuration, issue prescriptions, administer medication, monitor patients, send clinical escalations or access external clinical systems. Radiology preview data includes no actual medical images, PACS/DICOM integration or clinical interpretation. Pharmacy preview data does not create prescriptions, validate medication safety, dispense medicines or update a live stock ledger. Billing preview data does not charge payment methods, initiate refunds, submit claims, confirm insurer decisions, calculate actual policy entitlements or update an accounting ledger. Role controls, device state, security event review and access policy drafts in the frontend are presentation-only and are not authorization boundaries. Smart Queue tokens and call actions are local previews only. Hospital insight values and platform preferences are fictional/session-local. The PWA caches static application resources only and does not make clinical workflows available offline. Consent-purpose enforcement across every clinical read/action, governed medication safety assessment, prescriber credential verification, audit review and approved external integrations remain go-live dependencies. No clinical AI inference is active. LIS, PACS/DICOMweb, pharmacy, payer, device and FHIR/HL7 production connections are not claimed.

## Local development
```bash
npm install
npm run dev
npm run test
npm run lint
npm run typecheck
npm run build
```
