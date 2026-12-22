import { describe, expect, it } from 'vitest';

import { isRenewalDue, SESSION_RENEW_AFTER_MS } from './sessionRenewal';

const NOW = 1_800_000_000_000;

describe('isRenewalDue', () => {
  it('renews when nothing usable is stored', () => {
    expect(isRenewalDue(null, NOW)).toBe(true);
    expect(isRenewalDue('nonsense', NOW)).toBe(true);
  });

  it('leaves a recent session alone', () => {
    expect(isRenewalDue(String(NOW - 1000), NOW)).toBe(false);
  });

  it('renews an old session, or one stamped in the future', () => {
    expect(isRenewalDue(String(NOW - SESSION_RENEW_AFTER_MS), NOW)).toBe(true);
    expect(isRenewalDue(String(NOW + 5000), NOW)).toBe(true);
  });
});
