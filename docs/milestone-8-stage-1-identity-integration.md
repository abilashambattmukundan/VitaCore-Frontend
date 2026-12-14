# Stage 1 — Authentication and platform integration

## Delivered

- Microsoft Entra ID SPA authorization-code flow with PKCE through MSAL Browser.
- MSAL session cache uses browser session storage; no browser client secret, ID-token-as-API-token or demo authentication.
- API client silently acquires an API access token and sends a Bearer token.
- API client attaches selected organization and branch headers from authenticated session state.
- Frontend resolves `GET /api/v1/identity/me` after sign-in and uses the server response for identity, organization, role, permission and branch context.
- Organization and branch selectors are populated only from server-returned membership data.
- Organization user administration is permission-gated and connected to backend user, role, membership-status and branch-grant endpoints.
- User provisioning requires an existing Entra object ID (`oid`) and the issuer tenant ID returned by the backend. Email is descriptive only.
- Backend fails fast outside Testing if OIDC Authority or Audience is not configured.
- Backend CORS allows only configured origins and the required request headers.
- Identity response includes issuer tenant ID. Organization user list includes active branch grants.

## Environment configuration

Frontend:
- `VITE_ENTRA_CLIENT_ID`
- `VITE_ENTRA_TENANT_ID`
- `VITE_ENTRA_API_SCOPE` (exposed API scope, e.g. `api://<api-client-id>/access_as_user`)
- `VITE_ENTRA_REDIRECT_URI` (optional; defaults to SPA origin)
- `VITE_API_BASE_URL`

Backend:
- `Authentication:Authority` — tenant-specific HTTPS OIDC issuer.
- `Authentication:Audience` — exact API audience.
- `Cors:AllowedOrigins` — explicit SPA origins.
- PostgreSQL and controlled bootstrap settings.

The Entra SPA registration must include the redirect URI and delegated API permission. The API registration must expose the configured scope and grant the SPA client permission. No client secret belongs in the SPA.

## Boundaries

- No real tenant IDs, client IDs, credentials, patient records or production secrets are committed.
- No local/demo login bypass exists.
- Backend remains the authorization authority; UI filtering is not an authorization boundary.
- User creation provisions a VitaCore membership for an existing identity; it does not create an Entra account or send an invitation.
- First platform-owner bootstrap remains a controlled backend provisioning operation, not unrestricted self-service.
- Clinical and department workspaces remain preview-only until their domain APIs are delivered.

## Validation

- Frontend: **19 test files / 67 tests passed**; ESLint with zero warnings, strict TypeScript and production build passed.
- Backend: **23 tests passed**; .NET build, migration discovery, idempotent SQL generation and application to ephemeral PostgreSQL passed.
- Frontend validated documentation head: `dfdd1cf32d6a55488db468620cb284cf71f6659c`.
- Backend validated head: `53e65e4481c192008654aabaf72f738921b7119d`.
- Frontend CI: https://github.com/abilashambattmukundan/VitaCore-Frontend/actions/runs/49387867467
- Backend CI: https://github.com/abilashambattmukundan/VitaCore-backend/actions/runs/49387254454

These checks validate source and automated integration tests. A real Entra tenant/app registration, API delegated scope consent, environment-specific origins and deployment secrets still need to be configured before a real sign-in can be exercised in a deployed environment.
