# Frontend API boundary

The application uses a central fetch-based JSON client in `api-client.ts`.

- Configure the service root with `VITE_API_BASE_URL`; the default is the relative path `/api/v1`.
- Use `apiGet`, `apiPost`, `apiPut`, `apiPatch` and `apiDelete` from feature service modules.
- Requests include same-origin credentials by default so a future backend can use secure HttpOnly cookie sessions.
- Do not store access tokens, refresh tokens, national identifiers or clinical data in local storage.
- Multipart payloads are supported through `FormData`; the client leaves the multipart content type boundary to the browser.
- Errors are normalized as `ApiError` with HTTP status, optional service code and response details.

The current workspaces still use feature-scoped local provider facades. No API endpoints are called yet. Connect a feature only after the backend contract, authorization model, tenant/branch scope, validation and audit requirements are agreed.
