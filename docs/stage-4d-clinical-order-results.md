# Stage 4D — Clinical order results and amendments

## Delivered first slice

- Typed API methods for listing, recording and amending clinical order results.
- Laboratory and imaging orders expose a result panel in the encounter workspace.
- Result entry distinguishes preliminary and final status and supports value, report, image-reference and note record types.
- Type-specific minimum data is enforced by the backend and reflected in the UI.
- A laboratory or imaging order can be completed only with its current final result record.
- Amendments are append-only, require a reason, supersede the prior result and update the completed order's current result reference.
- A current result can be entered in error with a mandatory reason. If it was the result for a completed order, the order reopens and requires a new final result before completion.
- Department receipt acknowledgement is append-only, permission-gated, requires active membership and a reviewer other than the result author. It records receipt only, not clinical interpretation or sign-off.
- The UI does not claim LIS or PACS connectivity; the current entry source is explicitly MANUAL.

## Backend contract

- GET /api/v1/organizations/{organizationId}/orders/{orderId}/results
- POST /api/v1/organizations/{organizationId}/orders/{orderId}/results
- POST /api/v1/organizations/{organizationId}/orders/{orderId}/results/{resultId}/amend
- POST /api/v1/organizations/{organizationId}/orders/{orderId}/results/{resultId}/enter-in-error
- GET/POST /api/v1/organizations/{organizationId}/orders/{orderId}/results/{resultId}/acknowledgements

Result rows are immutable. Corrections create a new result with a supersedes reference. A completed laboratory or imaging order must point to the latest final/amended result. A superseded or preliminary result cannot complete the order.

## Remaining

- Explicit replacement-result linkage and replacement-order governance beyond the current reopened-order flow.
- Clinical result interpretation/sign-off, verification, escalation and SLA workflows beyond receipt acknowledgement.
- Replacement-chain navigation and specialty-specific replacement governance.
- Governed LIS/PACS adapters, external result provenance validation and inbound message reconciliation.
- Full end-to-end UI tests across result correction and department handoff.
