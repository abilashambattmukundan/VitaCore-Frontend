# Stage 6B — procurement, approvals and goods receipt

**Status: Live procurement workspace and frontend CI validated; browser E2E remains open.**

## Connected workflows

- Vendor list and creation; new vendors remain under review until an authorized separate reviewer approves or blocks them with a reason.
- Department requisition creation with a required active branch department, item description, quantity, unit, estimate and required-by date.
- Requester-only submission and separate reviewer approval/rejection with mandatory reason.
- Purchase order draft creation only from an approved requisition and active vendor; separate issue action.
- Partial or complete goods receipt against outstanding purchase order lines.
- API provider sends organization/branch headers and idempotency keys for requisition, purchase order and goods receipt creation.
- Procurement no longer uses an in-feature sample-data provider.

## Explicit exclusions

No RFQ/tendering, quote evaluation, contracts, vendor payments, AP invoice matching, supplier portals, pharmacy stock posting, inventory/batch updates or external ERP integrations are connected. Receipt records do not update Pharmacy stock.

## Validation gates

Provider tests cover branch scoping and idempotency headers. Workspace tests cover live data, permission-gated requisition creation and Pharmacy ownership disclosure. Frontend CI passed on feature head d9cea74e850cbfe00e6ac5ce5a11c15f9ef515f1: 103 tests across 30 files, ESLint with zero warnings, strict TypeScript and production build. CI: https://github.com/abilashambattmukundan/VitaCore-Frontend/actions/runs/49509196046. Browser E2E must verify branch/role separation, approvals, duplicate requests and concurrent partial receipts.
