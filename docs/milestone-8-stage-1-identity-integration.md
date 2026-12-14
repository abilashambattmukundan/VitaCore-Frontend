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

CI results and exact commit SHAs are recorded in the Stage 1 closeout section of the frontend delivery matrix.
