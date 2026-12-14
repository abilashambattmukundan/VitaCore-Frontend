# Milestone 7 — Advanced Ecosystem

## Delivered frontend workspaces
- Veterinary: species-aware animal register with a dedicated VET identity namespace, owner reference and vaccination review status. It never reuses human patient identifiers.
- Home healthcare: visit planning, care needs, planned windows, team labels and assignment-review filtering. Workforce remains the source of staff identity and roster data.
- Maternity: antenatal, birth-planning and postnatal coordination directory plus a local administrative checklist. It is not a clinical protocol or risk engine.
- Configuration Studio expansion: ecosystem capabilities are represented in the tenant module catalogue; settings remain local drafts and are not entitlements.
- Sentinel expansion: continuity readiness register extends the existing security workspace; it is not a second monitoring or incident engine.

## Backend boundary
The backend repository currently exposes only its README at main. No verified API contracts exist for these workstreams. No endpoints have been invented or connected. All records and actions are fictional frontend previews.

## Validation gate
Run the complete Vitest suite, ESLint with zero warnings, strict TypeScript and production build in CI. Do not mark M7 validated until workflow results are reviewed.