# Frontend API boundary

The application uses a central fetch-based JSON client in `api-client.ts`.

## Authentication and request context

- `AuthProvider` uses Microsoft Entra ID through MSAL Browser with the authorization-code flow and PKCE.
- Configure `VITE_ENTRA_CLIENT_ID`, `VITE_ENTRA_TENANT_ID`, `VITE_ENTRA_API_SCOPE`, optional `VITE_ENTRA_REDIRECT_URI`, and `VITE_API_BASE_URL`.
- MSAL uses session storage. No client secret, ID-token-as-API-token or local authentication bypass is used.
- The API client silently acquires the delegated API access token and sends it as `Authorization: Bearer`.
- Authenticated organization and branch selectors are sent as `X-Organization-Id` and `X-Branch-Id`. The backend independently validates both against the user's effective memberships.
- Configure a same-origin reverse proxy in production where possible. Cross-origin deployments must set explicit backend CORS origins.
- Do not store access tokens, refresh tokens, national identifiers or clinical data in application local storage.

## Connected identity endpoints

The Stage 1 identity integration currently calls:
- `GET /api/v1/identity/me` — current verified identity, memberships, roles, effective permission codes and branch grants.
- `GET /api/v1/organizations/{organizationId}/users` — organization memberships and active branch grants.
- `GET /api/v1/organizations/{organizationId}/users/roles` — assignable organization roles.
- `POST /api/v1/organizations/{organizationId}/users` — provision an existing identity-provider subject into the organization.
- `PATCH /api/v1/organizations/{organizationId}/users/memberships/{membershipId}/status` — activate/deactivate membership.
- `PATCH /api/v1/organizations/{organizationId}/users/memberships/{membershipId}/role` — change role.
- `PUT/DELETE /api/v1/organizations/{organizationId}/users/memberships/{membershipId}/branches/{branchId}` — grant/revoke branch access.

User provisioning uses the verified `issuerTenantId` returned by `identity/me` and the existing identity's Entra `oid`. Email is descriptive only; this workflow does not create an Entra account or send an invitation.

## Stage 2 patient core integration

The authenticated Patient registry workspace consumes the following backend contracts:
- `GET /organizations/{organizationId}/patients?search={text}` — active patients in the selected branch, maximum 100.
- `POST /organizations/{organizationId}/patients` — register a patient using a branch-scoped MRN.
- `GET /organizations/{organizationId}/patient-families?search={text}` — families with active patient members in the selected branch.
- `POST /organizations/{organizationId}/patient-families` — create a family and optionally link its first patient in the same database save.
- `GET /organizations/{organizationId}/patient-families/{familyId}` — family members visible in the selected branch.
- `GET/POST /organizations/{organizationId}/patients/{patientId}/consents` — consent history and grant.
- `POST /organizations/{organizationId}/patients/{patientId}/consents/{consentId}/revoke` — revoke an effective consent.

The workspace requires `PATIENT.READ` to view, `PATIENT.MANAGE` to register patients and manage consent, and `PATIENT.FAMILY_MANAGE` to create and link families. The server enforces these permissions and branch context independently. Patient/family lists are search-filtered and capped at 100. Consent evidence is a secure reference only; no document contents or national identity values are sent.

## Other domain integrations

The patient-care API adapter describes the verified backend patient/family/consent/representative/insurance metadata contracts, but the patient-facing workspaces have not yet been migrated from their isolated preview providers. Other clinical, department and enterprise workspaces remain preview-only until their backend contracts are implemented and connected.

Multipart payloads are supported through `FormData`; the client leaves the multipart content-type boundary to the browser. Errors are normalized as `ApiError` with HTTP status, optional service code and response details.

Never connect a feature to guessed endpoints. Each domain must have an agreed contract, tenant/branch scope, permissions, validation, consent and audit requirements before live integration.


## Stage 3 clinical API integration

The authenticated Clinical Workspace uses `createClinicalApi` and the shared API client. The client supplies the current bearer token, selected organization and branch headers. Effective permissions are checked by the API; the frontend additionally gates clinical actions using the resolved `CLINICAL.READ` and `CLINICAL.MANAGE` permissions.

Clinical routes are documented in the backend `docs/frontend-integration-contract.md` under Stage 3. The frontend supports encounter listing/creation, observations, draft notes, author-only draft updates and signing, diagnoses, draft medication plans, cancellation and completion. The clinical workspace no longer reads from the fictional `clinical-catalog` preview provider.

Do not interpret a draft medication plan as a prescription. The current contract does not implement medication catalog validation, allergy checking, e-prescribing or pharmacy hand-off. Signed notes are immutable in this stage; correction/amendment workflows are not yet implemented.
