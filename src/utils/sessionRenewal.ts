// The session cookie lasts a day, while Firebase keeps the user signed in; renewing well before then keeps the two together.
export const SESSION_RENEW_AFTER_MS = 60 * 60 * 1000;
const STORAGE_KEY = 'sessionBakedAt';

export const isRenewalDue = (bakedAt: string | null, now: number): boolean => {
  const at = Number(bakedAt);
  return !bakedAt || !Number.isFinite(at) || at > now || now - at >= SESSION_RENEW_AFTER_MS;
};

export const markSessionBaked = () => {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Storage is blocked: the session is just renewed more often
  }
};

export const sessionRenewalDue = (): boolean => {
  try {
    return isRenewalDue(localStorage.getItem(STORAGE_KEY), Date.now());
  } catch {
    return true;
  }
};
