# Stage 6C — Accounts payable workspace integration

## Scope

The frontend will consume the backend Stage 6C accounts-payable contract. It must not calculate or authorize accounting outcomes independently.

## Required workspace

- Invoice register with supplier, invoice number/date, due date, amount, status and branch context.
- Invoice capture with line-level references to issued purchase-order lines and recorded goods receipts.
- Three-way match result view showing ordered, received and invoiced quantities, unit-price variance, tax summary and explicit exceptions.
- Exception resolution workflow with reason capture and server-returned status.
- Review and approval controls gated by distinct backend permissions; the invoice creator must not see an enabled approval action for their own invoice.
- Approved-invoice accounting hand-off status and journal link, without presenting an unposted journal as posted.
- Audit timeline showing actor, event, reason and timestamp.

## Integration rules

- Use a feature-scoped typed API provider and the shared authenticated API client.
- Send organization and branch context on every request; backend authorization remains authoritative.
- Use idempotency keys for invoice creation and retryable commands.
- Treat server match outcomes, totals, tolerances and exception states as authoritative.
- Never store bank credentials, card data, or raw payment secrets in browser state.
- Do not display invoices or supplier balances as live until returned by the backend.
- Keep sample fixtures isolated under `src/demo`; no fixture fallback after API errors.
- No payment initiation, GST/TDS interpretation, inventory posting or ERP connectivity is implied by this workspace.

## Frontend validation

- Permission matrix for capture, match, exception resolution, review, approval and journal hand-off.
- Creator/reviewer separation and disabled actions for unresolved exceptions.
- Loading, empty, stale, error, retry and concurrent-update states.
- Duplicate submission and idempotency replay behaviour.
- Cross-branch context change clears prior branch data.
- Tests cover all transitions and API error mappings; production build, lint and strict TypeScript must pass.


## Implementation checkpoint

Implemented in the frontend branch:
- Typed supplier invoice API methods using the shared authenticated client, branch headers and idempotency keys.
- Supplier invoice register and multi-line capture panel embedded in the procurement workspace.
- Creator-only multi-line correction for exception invoices, returning corrected invoices to draft for a fresh match.
- Match and independent approval actions, with status refresh after both match success and exception outcomes.
- Tests for API branch scoping/idempotency and workspace invoice navigation/data rendering.

Still open:
- Detailed per-line match comparison and persisted exception reasons/resolution.
- Persisted exception history/resolution and review/approval audit timeline presentation; current match responses display line-level exception reasons immediately.
- Multi-line journal account mapping and detailed journal hand-off result/audit display.
- Expanded permission, branch-switch, error/retry and concurrent-update tests; UI for FX exception handling remains out of scope until the approved FX workflow is defined.

This checkpoint is progress, not the Stage 6C exit gate.