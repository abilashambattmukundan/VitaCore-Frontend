# Stage 5A — Inpatient ADT and bed management

**Status: API-connected workspace and CI validation passed; browser E2E remains open.**

## Connected workflows

- Ward and bed inventory is loaded from the branch-scoped backend API.
- Admission creation selects an existing active patient and an available bed; the client sends a fresh idempotency key for each new request.
- Patient transfers require a destination ward, available bed and reason.
- Discharge is split into request and confirmation. The bed remains occupied while discharge is pending and moves to cleaning only after confirmation.
- Housekeeping can mark a cleaning bed as available; bed maintenance and reservation actions require bed-management permission.
- The workspace supports ward and bed creation through the same backend APIs.
- The UI does not import the demo admission catalogue. Sample fixtures remain isolated under the demo folder and can be removed without changing the production workspace.

## Permission boundaries

- ADT.READ / ADT.MANAGE control admission access and workflow actions.
- BED.READ / BED.MANAGE control bed inventory and bed administration.
- HOUSEKEEPING.MANAGE controls cleaning completion.
- PATIENT.READ or PATIENT.MANAGE is required before the workspace retrieves patient details or offers admission creation.
- Housekeeping-only users can see cleaning work without patient identifiers or admission details.

## Automated validation

- Frontend CI passed 81 tests across 24 files, lint, TypeScript typecheck and production build.
- Component tests cover live inventory loading, admission creation, housekeeping-only access and patient-identifier restrictions.
- Backend PostgreSQL integration tests cover admission idempotency, transfer, discharge, housekeeping, immutable event history and migration application.

## Remaining

- Browser E2E tests for role/branch isolation, concurrent requests, transfer conflicts, discharge and housekeeping.
- Hospital-specific ADT/HIS integration only after provider selection, mapping, credentials, security review and operational ownership are configured.
- Public token display and notifications remain disabled until secure device provisioning and notification providers are configured.
