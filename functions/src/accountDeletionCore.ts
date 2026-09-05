export interface DeletionSteps {
  cancelBilling(): Promise<void>;
  deleteFiles(): Promise<void>;
  deleteDocuments(): Promise<void>;
  deleteIdentity(): Promise<void>;
}

export function hasRecentAuthentication(authTime: unknown, now = Date.now()): boolean {
  if (typeof authTime !== 'number' || !Number.isFinite(authTime)) return false;
  const age = now - authTime * 1000;
  return age >= -60_000 && age <= 5 * 60_000;
}

/** Each step is retryable. Billing must stop before its customer mapping is erased. */
export async function runAccountDeletion(steps: DeletionSteps): Promise<void> {
  await steps.cancelBilling();
  await steps.deleteFiles();
  await steps.deleteDocuments();
  await steps.deleteIdentity();
}
