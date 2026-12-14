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
- Added family group directory, create-family-with-first-member workflow and additional patient linking to an existing family.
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

**Frontend validated head:** `3d9415173b5e98d5fe3ad95184cb52b90592f7cd`
- **20 test files / 71 tests passed**
- ESLint with zero warnings passed.
- Strict TypeScript passed.
- Production build passed.
- [Frontend push CI](https://github.com/abilashambattmukundan/VitaCore-Frontend/actions/runs/49390628490)
- [Frontend PR CI](https://github.com/abilashambattmukundan/VitaCore-Frontend/actions/runs/49390642744)

**Backend validated head:** `fdb81f3509ee4f6ed05db8cbd4e129c85f7d03ff`
- .NET build passed.
- **23 tests passed**.
- EF migration discovery, idempotent SQL generation and ephemeral PostgreSQL migration passed.
- [Backend push CI](https://github.com/abilashambattmukundan/VitaCore-backend/actions/runs/49389653146)
- [Backend PR CI](https://github.com/abilashambattmukundan/VitaCore-backend/actions/runs/49389665166)

The PRs remain draft and unmerged. Real deployment still requires environment-specific Entra configuration, production origins and secrets; no patient or clinical production deployment has been performed.
