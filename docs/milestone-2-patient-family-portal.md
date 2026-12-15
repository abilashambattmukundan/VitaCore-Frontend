# Milestone 2 — Patient and Family Portal

## Scope and delivery

This milestone completes the frontend patient/family experience while integrating only backend contracts that exist today. It does not fabricate patient self-service endpoints or claim that local preview actions are clinical transactions.

## Delivered

- Family roster, profile selection, search, profile creation validation, identity-verification handoff and insurance/record preview surfaces.
- Patient portal overview, family profile switching, appointment request preview, record catalogue preview, insurance/consent preference preview and local message drafts.
- Doctor discovery, specialty and visit-mode filters, patient selection and local appointment request preview.
- Clear preview disclosures wherever fictional patient, insurance, appointment, record or messaging data is displayed.
- Consent controls are accessible and explicitly described as local preview state; they are not represented as effective permissions.
- Family member age validation rejects non-integer and out-of-range values.
- Typed patient-care API adapter for the existing authenticated organization endpoints: patient list/registration; consent list/grant/revoke; family create/read/member link; representative authorization list/grant/revoke; insurance coverage metadata list/create.
- Every API call requires explicit organization and branch context and sends X-Organization-Id and X-Branch-Id. Authentication remains the configured same-origin secure-cookie/OIDC boundary.
- No national ID, identity document, raw insurance policy number, clinical file or bearer token is collected or persisted by this frontend adapter.
- Integration capability map explicitly marks patient self-service authentication, appointment availability/booking, secure messaging and clinical document delivery as unavailable until backend contracts exist.

## Not in scope / blocked by missing backend contracts

The current backend does not expose patient self-service authentication/account linking, appointment availability/reservation/cancellation, secure patient messaging, or clinical document delivery. The frontend retains honest preview experiences for those areas rather than calling guessed endpoints.

The existing backend patient APIs are organization/branch-authorized staff workflows. They are not a patient portal authorization model. They must not be exposed to an end-user portal merely by hiding controls in the frontend.

## Validation

- Component tests cover family profile creation and age validation, portal profile switching, patient-specific record filtering, consent preview accessibility, local appointment request disclosure and local message-draft disclosure.
- API adapter tests cover required tenant/branch context, exact backend paths and HTTP verbs, request payloads, consent revocation, family linking, representative authority, insurance metadata and unavailable integration capability declarations.
- CI gates: tests, lint with zero warnings, strict TypeScript check and production build.

## Acceptance

- [x] Patient/family workspace experiences are complete as frontend workflows.
- [x] Preview data and non-delivered actions are clearly disclosed.
- [x] Existing backend patient/family/consent/representative/insurance contracts have typed API adapters.
- [x] Tenant and branch context is mandatory for API calls.
- [x] Sensitive identity, clinical and insurance secrets are not collected or cached.
- [x] Tests cover UI and API contract behavior.
- [x] Final GitHub Actions validation passed: 5 test files, 25 tests, lint with zero warnings, strict TypeScript check and production build.

## Final verification

- Validation workflow run #134: https://github.com/abilashambattmukundan/VitaCore-Frontend/actions/runs/49371245258 — successful.
- Verified commit: `8e5dd2a3305b8a106919119789ef2b3a94942b1d`.
- No merge was performed. The feature branch and draft PR remain available for later combined frontend review.