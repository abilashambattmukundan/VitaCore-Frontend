# Stage 2 — Patient core and family services

## Delivered

### Backend
- Added optional server-side patient search across MRN, given name, family name and preferred name; branch scope is mandatory and result count is capped at 100.
- Added a family directory query with optional search and branch-visible member counts. A family is returned only when it has an active patient in the selected branch.
- Hardened family detail lookup so an organization family ID alone cannot reveal a family with no active patient visible in the selected branch.
- Extended family creation to optionally link the first patient in the same database save. Family creation and initial membership are audit logged; no partially-created family is left when the patient validation fails.
- Preserved explicit separation between family membership and representative authorization.
- Documented all patient/family endpoints, permissions, scope rules and data limits in the backend frontend-integration contract.

### Frontend
- Added the authenticated Patient registry workspace.
- Added branch-scoped patient directory and search.
- Added patient registration with MRN, given/family name, date of birth and optional preferred name/contact details.
- Added family group directory and create-family-with-first-member workflow.
- Added patient consent history, grant and revoke actions.
- Added permission-aware presentation and explicit organization/branch context requirements.
- Added loading, empty, error, success and refresh states.
- Kept the previous family portal preview, appointment requests, health document catalogue, insurance display and patient messaging clearly separate from live API services.

## API contracts

- `GET /api/v1/organizations/{organizationId}/patients?search={text}`
- `POST /api/v1/organizations/{organizationId}/patients`
- `GET /api/v1/organizations/{organizationId}/patient-families?search={text}`
- `POST /api/v1/organizations/{organizationId}/patient-families`
- `GET /api/v1/organizations/{organizationId}/patient-families/{familyId}`
- `POST /api/v1/organizations/{organizationId}/patient-families/{familyId}/members`
- `GET /api/v1/organizations/{organizationId}/patients/{patientId}/consents`
- `POST /api/v1/organizations/{organizationId}/patients/{patientId}/consents`
- `POST /api/v1/organizations/{organizationId}/patients/{patientId}/consents/{consentId}/revoke`

The API client attaches the Entra bearer token and selected organization/branch context. Backend policies independently require patient read/manage and family manage permissions. Patient/family searches are limited to 100 results and branch-scoped.

## Security and clinical boundaries

- Patient lists return only a minimal demographic summary; phone and email are not exposed in directory results.
- Medical record numbers are unique within an organization.
- Family visibility is based on active patient membership in the selected branch.
- Family membership does not grant representative access.
- Consent grant/revoke operations are audit logged.
- Consent evidence is stored as a secure reference; raw document contents and national identity numbers are not accepted.
- No patient self-service authentication, appointment booking, secure messaging, insurer eligibility, clinical document delivery or live EHR integration is claimed.
- The old Patients & families and Patient Portal experiences remain clearly identified as previews.

## Validation

CI results and validated commit SHAs are recorded in this document after the workflow runs complete.
