# Milestone 4 — Hospital Operations Workspace

## Purpose
Provide a hospital-wide operations command centre for leadership and operations coordinators. It consolidates read-only indicators from existing domain workspaces and routes staff to the system that owns each transaction. It must not become a second ADT, Smart Queue, workforce, notification, inventory or asset system.

## Delivered frontend scope
- Hospital operations command centre with daily snapshot, patient-flow indicators, bed occupancy, inpatient census and workforce attendance summary.
- Department selector and patient-flow pulse based on the existing Smart Queue provider.
- Coordination desk highlighting urgent queue entries, staffing exceptions, bed availability constraints and pending discharges.
- Deep links to Smart Queue, Admission & Beds, Workforce and Patient Safety.
- Explicit system ownership map; the operations workspace aggregates, it does not transact.
- All sample data remains in existing src/demo catalogues and is imported through a feature-level operations provider.
- Responsive desktop/tablet/mobile layouts and accessible labels.

## Reuse and no-duplication constraints
- Smart Queue remains the sole owner of queue tokens and patient flow state.
- Admission & Beds remains the sole owner of live ADT, bed placement, transfer, discharge and housekeeping workflows.
- Workforce remains the sole owner of staff, shifts, attendance and leave preview.
- Patient Safety remains the owner of safety incident review.
- Do not create duplicate notification, inventory, asset, ADT or queue engines.
- Asset, inventory, facilities, blood bank, emergency department and insurance operations are not claimed as implemented by this command centre.

## Backend and production boundary
The backend now exposes the Stage 5A branch-scoped ADT and bed lifecycle APIs. The Admission & Beds workspace consumes those APIs for wards, beds, admissions, transfers, discharge and housekeeping. The hospital operations command centre remains a read-only sample snapshot until production read models, Smart Queue, workforce attendance, asset registry, inventory ledger, maintenance, emergency department, blood bank and notification APIs are available. The command centre does not perform live clinical or administrative transactions.

## Production gates
1. Authorised operations read model with tenant, branch, department and role filtering.
2. Versioned APIs and freshness timestamps for queue, ADT, staffing, assets, inventory and service status.
3. Cross-domain correlation IDs and provenance for every aggregate.
4. Reuse the existing ADT, Asset, Inventory, Notification and Smart Queue services; no duplicate engines.
5. Operational alert thresholds, assignment, acknowledgement, escalation and immutable audit in their owning services.
6. Management reporting with reconciled source totals, drill-down and export permissions.
7. Endpoint and integration tests, concurrency and stale-data handling.
8. Accessibility, responsive, security, performance and full regression validation.

## Validation
The GitHub Actions workflow must pass the full Vitest suite, ESLint with zero warnings, strict TypeScript checking and production build. This milestone is a frontend operational overview, not a live command centre or a replacement for specialist systems.
