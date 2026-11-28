export const hasSpecialistNotes = (count: number | undefined) => (count ?? 0) > 0;

export const isCallbackDue = (callbackAt: string | null, now: number) => {
  if (!callbackAt) return false;
  const time = new Date(callbackAt).getTime();
  return Number.isFinite(time) && time <= now;
};