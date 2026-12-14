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

## Other domain integrations

The patient-care API adapter describes the verified backend patient/family/consent/representative/insurance metadata contracts, but the patient-facing workspaces have not yet been migrated from their isolated preview providers. Other clinical, department and enterprise workspaces remain preview-only until their backend contracts are implemented and connected.

Multipart payloads are supported through `FormData`; the client leaves the multipart content-type boundary to the browser. Errors are normalized as `ApiError` with HTTP status, optional service code and response details.

Never connect a feature to guessed endpoints. Each domain must have an agreed contract, tenant/branch scope, permissions, validation, consent and audit requirements before live integration.
