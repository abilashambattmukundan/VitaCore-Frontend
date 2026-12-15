# Stage 5B — Patient-flow queue

**Status: API-connected workspace implemented; frontend CI validation in progress.**

## Connected workspace

- The queue register loads branch departments, queue entries and patient details from the backend.
- Walk-in check-in creates an idempotent token through the backend; tokens are not generated locally.
- Queue filters cover department, status, priority and patient/token search.
- Department board shows active queue workload and next waiting token.
- Department staff can call next, start consultation, pause/resume, complete or cancel according to their permissions.
- Triage-authorized staff can change priority only after entering a reason.
- Queue event history and recent calls are read from persisted queue records.
- Patient names and identifiers are displayed only when patient-read access is granted.
- The production workspace does not import the demo queue catalogue.

## Permission boundaries

Queue routes require queue-specific permission plus PATIENT.READ and DEPARTMENT.READ. Call, lifecycle and triage operations are additionally checked against active membership in the selected department. The UI hides actions the current permission set does not grant.

## Explicit scope limits

- Check-in is walk-in only; appointment check-in is not connected.
- Tokens are monotonic by branch and department and do not reset daily until a branch time-zone/token policy exists.
- The department board is an authenticated internal workspace, not a public kiosk display.
- No SMS/push notification is sent and no clinician assignment is fabricated.
- Wait values are observed elapsed minutes, not predictive estimates.

## Validation

- Queue provider tests cover branch-scoped routes, idempotency headers, call-next, lifecycle, priority and event history.
- Workspace tests cover live loading, walk-in check-in, department selection for call-next and permission gating.
- Final frontend CI (tests, lint, typecheck and build) is pending.
