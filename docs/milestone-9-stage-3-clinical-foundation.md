# Stage 3 — Clinical Encounter and EMR Foundation

## Delivery scope

- Branch-scoped encounter listing, creation, detail, completion and cancellation.
- Clinical observations with value, unit, effective time and authenticated recorder.
- Draft clinical notes with author attribution, author-only draft updates and a sign action. Signed notes are immutable.
- Coded diagnosis records with primary-diagnosis uniqueness guard.
- Draft-only medication plans. No prescription or dispensing lifecycle is implied.
- Dedicated `CLINICAL.READ` and `CLINICAL.MANAGE` authorization policies.
- Audit events for encounter, observation, note, diagnosis and medication-plan creation, note signing, completion and cancellation.
- Frontend Clinical Workspace connected to authenticated backend APIs and current organization/branch context.

## API base

`/api/v1/organizations/{organizationId}/clinical`

| Method | Route | Function |
|---|---|---|
| GET / POST | `/encounters` | List / create encounters |
| GET | `/encounters/{encounterId}` | Read encounter |
| POST | `/encounters/{encounterId}/complete` | Complete after signed note exists |
| POST | `/encounters/{encounterId}/cancel` | Cancel in-progress encounter |
| GET / POST | `/encounters/{encounterId}/observations` | Read / record observations |
| GET / POST | `/encounters/{encounterId}/notes` | Read / create note drafts |
| POST | `/encounters/{encounterId}/notes/{noteId}/sign` | Sign draft note |
| GET / POST | `/encounters/{encounterId}/diagnoses` | Read / record diagnoses |
| GET / POST | `/encounters/{encounterId}/medication-plans` | Read / create draft medication plans |

All requests require the validated identity and matching organization and branch context. Patient ownership is checked against the selected organization and branch when creating encounters. Encounter child resources are resolved through the branch-scoped parent encounter. API authorization remains authoritative.

## Validation rules

- Encounter starts `IN_PROGRESS`; only in-progress encounters can accept additional clinical records, be completed or cancelled.
- Completion requires at least one signed clinical note.
- Notes start as `DRAFT`; a non-empty draft can be signed by the authenticated identity; signed notes cannot be edited.
- Observation input must contain exactly one numeric or text value.
- A single primary diagnosis is allowed per encounter.
- Medication plans are always `DRAFT`.
- Clinical records are not hard-deleted. Audit events record material state changes.

## Explicit exclusions / go-live dependencies

This stage is an EMR foundation, not a clinically validated or production-ready EHR. It does not include credential/privilege verification for clinicians, terminology service validation, allergy reconciliation, drug catalog and interaction checks, prescribing/e-prescribing, pharmacy dispatch, amendment/correction workflows, consent-purpose enforcement for every clinical read, clinical decision support, FHIR/HL7 exchange, external device integration, clinical document delivery, retention/legal hold, or formal clinical safety review. These need dedicated implementation, external configuration and clinical governance before patient-care go-live.
