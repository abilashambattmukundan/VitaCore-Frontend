# Stage 5C — Workforce, shifts, attendance and leave

**Status: Live API workspace and frontend CI validated; browser E2E remains open.**

## Connected frontend workflows

- Workforce workspace no longer imports fictional staff, shift, attendance or leave data into its production-facing UI.
- Staff profiles are loaded from the selected organization and branch. New profiles link to an existing active organization user who already has membership in the selected branch.
- Shift templates and date-based assignments are read and written through typed feature-level API methods.
- Attendance list, manual check-in and check-out use backend-persisted records. Check-in sends a fresh idempotency key.
- Leave requests and review decisions use backend APIs; review requires a reason and is permission-gated.
- Organization/branch headers are sent through the central API client; backend authorization remains authoritative.
- Payroll and professional credentials are not shown as working live features. Their backend services are not implemented.

## Permissions

- STAFF.READ / STAFF.MANAGE for staff directory and profile creation.
- IDENTITY.USER_READ is also required to select an existing branch identity when creating a staff profile.
- SHIFT.READ / SHIFT.MANAGE for shift templates and assignments.
- ATTENDANCE.READ / ATTENDANCE.MANAGE for attendance.
- STAFF.READ + WORKFORCE.LEAVE_REVIEW for leave decisions.
- UI permission gates are presentation only; every endpoint enforces server-side permissions and branch membership.

## Validation requirements

- Provider tests verify selected branch headers, typed routes and idempotency key propagation.
- Workspace tests must cover live loading, permission gating, shift assignment, attendance actions and reason-required leave review.
- Frontend CI passed on implementation commit c46838d03c693486154637e219b2eee0f4aba0fd: 96 tests across 28 files, ESLint with zero warnings, strict TypeScript checking and production build.
- Browser E2E remains required to verify organization/branch isolation, identity eligibility, duplicate assignments, idempotent attendance retries, single-use check-out and separation of duties for leave review.

## Explicit exclusions

No payroll, statutory calculations, biometric attendance, GPS/device integrations, professional credential verification, clinical privilege management, advanced roster rules or external HRMS/payroll integration is claimed.
