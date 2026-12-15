# Stage 4E — Clinical order replacement

## Delivered first slice

- Permission-gated replacement action for draft, submitted, accepted and in-progress orders.
- Replacement form requires a new order number and a reason.
- The API returns the new order with its source order ID and replacement reason.
- The original order is cancelled with a status-history event; the replacement starts as a new draft.
- Patient, encounter, category, priority, coding, indication, instructions, department and medication specification are carried forward.
- The frontend sends an idempotency key and reloads the encounter order list after replacement.
- Replaced orders display their source-order reference and reason.

## Backend contract

- POST /api/v1/organizations/{organizationId}/orders/{orderId}/replace
- Requires ORDER.REPLACE, ORDER.CANCEL and ORDER.CREATE.
- Requires active department membership when the source order is assigned to a department.
- A source order can have only one direct replacement; replacement chains can continue from the new order.
- Completed, cancelled and rejected orders cannot be replaced through this workflow.

## Remaining

- Complete replacement-chain navigation and cross-order audit timeline are now connected to the audited backend endpoint. The UI displays the original order, every replacement, status events, actors, timestamps and reasons.
- Replacement after completion through governed new-order workflows, not direct mutation.
- Specialty-specific replacement validation and medication safety re-assessment.
- Full E2E tests for permission, concurrency and idempotency cases.
