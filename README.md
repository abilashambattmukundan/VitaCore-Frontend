# HuNova VitaCore — Frontend

Premium, configurable healthcare operating system frontend.

## Stack
- React 19 + TypeScript + Vite
- Tailwind CSS 4 foundation and custom responsive design system
- Lucide icons, Recharts and Three.js foundations
- PWA architecture planned as a foundation requirement

## Current implementation
- Hospital operations overview with responsive shell, theme switching, queue, appointments and department panels.
- Patient & Family workspace with family roster, linked family identity presentation, individual profiles, identity-verification handoff, insurance document selection, health-record previews and appointment-service selection.
- Doctor discovery and appointment request workspace with specialty and visit-mode filters, clinician profiles, family-member selection and local request tracking.
- Hospital Configuration Studio with organisation models, specialty and module selection, branch and department setup, suggested modules and configuration review.
- Clinical Workspace with encounter search and status filters, patient context, vitals, allergies, history, consultation-note drafts, diagnosis fields, treatment-plan and medication-record previews, follow-up fields and local encounter creation.
- Nursing & Care Team workspace with patient assignments, acuity labels, care-task tracking, observation entries, shift-handover drafts and a local escalation log.
- Admission & Bed Management workspace with ward/bed inventory, derived occupancy metrics, admission creation, bed transfers, discharge-pending workflow and housekeeping readiness transitions.
- Laboratory & Diagnostics workspace with test catalogue, lab order creation, specimen collection and processing states, unverified result entry, local verification and report previews.
- Radiology & Imaging workspace with imaging requests, X-ray/CT/MRI/ultrasound modalities, local scheduling, acquisition tracking, report drafts, radiologist verification controls and study-status worklists.
- Pharmacy & Medication Management workspace with a sample formulary, batch-level stock inventory, expiry/reorder alerts, medication-request review, local stock movements and movement history.
- Billing & Insurance workspace with itemised patient invoices, estimates, partial-payment balances, local payment/refund entries, individual and family insurance policy views, claim lifecycle previews, preauthorisation references and revenue/claims reporting.
- Workforce & HR workspace with staff profiles, department and branch directory, shift templates, attendance status register, leave requests and review, salary estimates with adjustment previews, and professional credential expiry watchlists.\n- Medical Records & Document Management workspace with longitudinal patient record timeline, document categories and search, metadata-only attachment previews, consent-scoped access grant/revocation previews, version history and restore-to-draft workflow, and access audit-history preview.
- Demonstration data is isolated from feature UI and must be replaced by API providers before production. Medical-record content, consent grants, version history and audit events are fictional and browser-local; no secure document storage, identity/consent enforcement or immutable audit service is connected.

## Product principles
- A configurable platform for single-specialty clinics, dental, dermatology/skincare, veterinary, general hospitals and multi-specialty hospital networks.
- Individual patient identity and records remain distinct, even when patients are connected through a family ID.
- Family insurance and individual policies must be supported independently.
- National ID / medical-card verification must happen through approved secure identity providers; never collect or store raw national ID values in ordinary frontend forms.
- Specialty catalog, departments, care pathways and workflows are tenant-configurable.
- Build each feature as a clear boundary with focused components, types, schemas, API services and tests. Keep components comfortably below 700–750 lines.

## Clinical safety and integration
All names, patient IDs, metrics, appointments, insurance balances and records currently shown are fictional UI demonstration data. These frontend slices do not perform identity verification, submit insurance claims, reserve real appointment slots, persist tenant configuration, create signed clinical records, issue prescriptions, administer medication, monitor patients, send clinical escalations or access clinical systems. Radiology preview data includes no actual medical images, PACS/DICOM integration or clinical interpretation. Pharmacy preview data does not create prescriptions, validate medication safety, dispense medicines or update a live stock ledger. Billing preview data does not charge payment methods, initiate refunds, submit claims, confirm insurer decisions, calculate actual policy entitlements or update an accounting ledger. Role controls in the frontend are presentation-only and are not authorization boundaries. Those actions require authenticated backend APIs, consent enforcement, audit logging and approved integrations.

## Local development
```bash
npm install
npm run dev
npm run typecheck
npm run build
```
