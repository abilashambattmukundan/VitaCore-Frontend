# Stage 4C — Clinical departments and work queues

## Delivered

- Branch-scoped clinical department directory and department membership API client.
- Department workspace in the Clinical Workspace navigation.
- Authorized department creation, membership grant/revoke, member roster, and assigned order queue views.
- Queue-only users receive only their own active department list; they do not receive the full department directory.
- Work queue shows submitted, accepted and in-progress orders for the selected department.
- Current final laboratory/imaging results support append-only department receipt acknowledgements. Acknowledgement requires active department membership, `ORDER.DEPARTMENT_REVIEW`, and a reviewer other than the result author. It records receipt only; it is not clinical interpretation or sign-off.
- The UI displays a clear permission boundary when a user cannot access the feature.

## Backend contract

- GET /api/v1/organizations/{organizationId}/departments
- GET /api/v1/organizations/{organizationId}/departments/my
- POST /api/v1/organizations/{organizationId}/departments
- GET /api/v1/organizations/{organizationId}/departments/{departmentId}/memberships
- POST /api/v1/organizations/{organizationId}/departments/{departmentId}/memberships
- DELETE /api/v1/organizations/{organizationId}/departments/{departmentId}/memberships/{membershipId}
- GET /api/v1/organizations/{organizationId}/departments/{departmentId}/queue

Department membership is bound to organization, branch, department and active external identity. Order assignment and department execution require active membership; the assignee must also have active organization and branch membership.

## Permissions

- DEPARTMENT.READ
- DEPARTMENT.MANAGE
- ORDER.DEPARTMENT_QUEUE_READ
- Existing order assignment/accept/execute permissions remain required for lifecycle commands.

## Remaining work

- Department-owned clinical interpretation/sign-off lifecycle beyond the implemented operational receipt acknowledgement.
- Department-owned clinical interpretation/sign-off and replacement-chain navigation beyond the current operational workflows.
- Department-specific SLAs, escalation and on-call routing.
- Validated LIS, PACS, pharmacy and external clinical system integrations.
