/** Number of monthly card charges left in the 12-month contract year, counting the pending month itself.
 *  Example: month 7 paid, month 8 pending → 8,9,10,11,12 = 5. Month 13 starts a new year → 12. */
export function remainingPayments(pendingMonth: number): number {
  if (!Number.isInteger(pendingMonth) || pendingMonth < 1) return 0;
  const inYear = ((pendingMonth - 1) % 12) + 1;
  return 12 - inYear + 1;
}
