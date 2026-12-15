import { initialClaims, initialPolicies } from "../../billing/providers/billing-provider";

// Read-only facade: billing remains the owner of policy and claim records.
export const insurancePolicies = initialPolicies;
export const insuranceClaims = initialClaims;
export const getCoverageUsage = (policy: (typeof insurancePolicies)[number]) =>
  policy.annualLimit > 0 ? Math.min(100, Math.round((policy.usedAmount / policy.annualLimit) * 100)) : 0;
