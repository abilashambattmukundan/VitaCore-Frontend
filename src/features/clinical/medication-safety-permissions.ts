export function hasMedicationReconciliationReviewPermission(permissions: string[]): boolean {
  return permissions.includes("MEDICATION.RECONCILE_REVIEW");
}
