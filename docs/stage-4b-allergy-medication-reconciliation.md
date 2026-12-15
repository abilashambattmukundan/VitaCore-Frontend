# Stage 4B — Allergy and medication reconciliation

## Delivered on the linked feature branches

- Patient allergy statements are stored as attributable assertions with substance, reaction, severity, clinical status, source, onset, recorder and verification metadata. New statements are always UNVERIFIED.
- An authorized verifier explicitly verifies an allergy statement. Incorrect statements are marked entered-in-error with a required correction reason, correcting actor and timestamp; the original assertion is retained and never hard-deleted.
- Patient-level allergy reconciliation starts in RECONCILIATION_REQUIRED. The reviewer must explicitly choose REVIEWED_NO_KNOWN_ALLERGIES or ALLERGIES_RECORDED.
- REVIEWED_NO_KNOWN_ALLERGIES is rejected if any active allergy assertion remains, including an unverified assertion. ALLERGIES_RECORDED requires at least one verified active allergy statement.
- If no patient-level review exists, the API reports UNKNOWN. An empty allergy list never implies no known allergies. New, verified, or entered-in-error allergy assertions automatically reopen a completed patient-level review; duplicate open reviews are prevented.
- Medication reconciliation is a versioned, source-attributed snapshot. Medication statements retain source, status, dose, route, frequency and effective period. Review requires an explicit REVIEWED_NO_CURRENT_MEDICATION or MEDICATIONS_RECORDED decision; the API rejects a negative decision if a current medication statement exists and rejects a positive decision without one. Reviewed snapshots are immutable; later changes require a new snapshot.
- Backend routes are branch-scoped, permission-gated, and reads as well as writes are audited. PostgreSQL migration and domain tests are included.
- The frontend Clinical Workspace has a dedicated permission-gated panel for allergy capture/verification, patient-level review decisions, medication reconciliation snapshots and source-aware medication statements.

## API routes

All routes are under /api/v1/organizations/{organizationId}/patients/{patientId} and require validated identity plus authorized branch context.

| Route | Purpose |
|---|---|
| GET/POST /allergies | List and record allergy statements |
| POST /allergies/{allergyId}/verify | Explicitly verify an allergy |
| POST /allergies/{allergyId}/entered-in-error | Retain and mark an incorrect assertion |
| GET/POST /allergy-reconciliation | Read or start patient-level allergy review |
| POST /allergy-reconciliation/{reconciliationId}/review | Record explicit negative or positive review decision |
| GET/POST /medication-reconciliation | Read or create reconciliation snapshots |
| GET/POST /medication-reconciliation/{reconciliationId}/statements | Read or add source-aware medication statements |
| POST /medication-reconciliation/{reconciliationId}/review | Finalize a reconciliation snapshot |

## Permissions

- ALLERGY.READ, ALLERGY.MANAGE, ALLERGY.VERIFY
- MEDICATION.RECONCILE — record and read source-aware medication history.
- MEDICATION.RECONCILE_REVIEW — separate privilege required to finalize medication reconciliation decisions.

The backend resolves the authenticated actor from validated identity claims and active identity records. Organization and branch selectors are context only and are validated server-side.

## Validation hardening added

- Medication reconciliation review is now separated from data capture/read access by the dedicated `MEDICATION.RECONCILE_REVIEW` permission. The review API enforces this server-side; the frontend only displays final decision actions when the same permission is present.
- This permission separation is an application authorization boundary, not proof of professional licensure or prescribing privilege. Credential verification remains an external governance dependency.

## Still blocked / not complete

- Credentialed prescriber verification and scoped prescribing privileges. An application verifier contract and fail-closed unavailable default now exist, but no credential source is configured.
- A governed, versioned medication safety service for allergy interaction, drug-drug interaction, dose-range, renal/hepatic, pregnancy, paediatric and formulary checks. The provider contract receives reviewed allergy and medication reconciliation context, but its default implementation reports unavailable.
- Medication order authorization and dispatch remain blocked when the safety service or prescriber privilege is unavailable.
- Consent-purpose enforcement must be applied consistently to every clinical read and command.
- Clinical result verification/sign-off, replacement-chain navigation, consent-purpose enforcement, and cross-service reconciliation remain Stage 4 work. Department queues, receipt acknowledgements, append-only amendments, entry-in-error and first-slice order replacement are implemented.
- No pharmacy, LIS, PACS, identity-provider or payer integration is claimed as live.

## Safety statement

This is a software workflow foundation, not a validated clinical protocol or clearance for patient care. No AI process authorizes, changes, discontinues or dispatches medication. Clinical decisions require appropriately credentialed human review and approved governance. Do not use this milestone for live patient care until all clinical, security, integration and deployment gates pass.
