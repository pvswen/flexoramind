// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { localDateKey, parseDateKey, calendarDayDifference, addCalendarDays, dateKeyFromTimestamp } from '../utils/dateKey';
import { trustedDeveloper, writableUserDocument, isProfilePhotoUrl } from '../services/userDocument';
import { hasActiveProAccess } from '../billing/entitlements';

describe('privileges and profile persistence', () => {
  it('never grants developer access from editable profile fields', () => {
    expect(trustedDeveloper({ name: 'Pedro Vinicius', role: 'admin', isPro: true })).toBe(false);
    expect(trustedDeveloper({ isDeveloper: 'true' })).toBe(false);
    expect(trustedDeveloper({ isDeveloper: true })).toBe(true);
    expect(writableUserDocument({ name: 'Pedro Vinicius', isDeveloper: true, isPro: true, plan: 'pro', deletionStatus: 'pending' })).toEqual({ name: 'Pedro Vinicius' });
  });
  it('does not persist a Base64 avatar or invalid numeric values', () => {
    expect(writableUserDocument({ photoURL: 'data:image/jpeg;base64,AAAA', weight: NaN })).toEqual({});
    expect(isProfilePhotoUrl('javascript:alert(1)')).toBe(false);
    expect(isProfilePhotoUrl('https://example.com/avatar.jpg')).toBe(true);
  });
  it.each(['past_due', 'incomplete', 'canceled', 'unpaid', 'paused'] as const)('does not grant unpaid access: %s', status => {
    expect(hasActiveProAccess({ plan: 'pro', status, currentPeriodEnd: '2099-01-01' })).toBe(false);
  });
  it('retains access until a scheduled cancellation actually occurs', () => {
    expect(hasActiveProAccess({ plan: 'pro', status: 'active', cancelAtPeriodEnd: true })).toBe(true);
  });
});

describe('local calendar days', () => {
  it.each(['America/Sao_Paulo', 'America/New_York', 'Pacific/Honolulu', 'UTC'])('preserves calendar days in %s', timezone => {
    const original = process.env.TZ;
    process.env.TZ = timezone;
    try {
      expect(localDateKey(new Date(2026, 8, 4, 23, 59))).toBe('2026-09-04');
      expect(localDateKey(new Date(2026, 8, 5, 0, 1))).toBe('2026-09-05');
      expect(addCalendarDays('2018-11-03', 1)).toBe('2018-11-04');
      expect(addCalendarDays('2026-03-08', 1)).toBe('2026-03-09');
    } finally { if (original === undefined) delete process.env.TZ; else process.env.TZ = original; }
  });
  it('preserves the local day around midnight and parses without UTC shifts', () => {
    const day = new Date(2026, 8, 4, 23, 59);
    expect(localDateKey(day)).toBe('2026-09-04');
    expect(dateKeyFromTimestamp(day.toISOString())).toBe('2026-09-04');
    expect(localDateKey(parseDateKey('2026-09-04'))).toBe('2026-09-04');
    expect(addCalendarDays('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('counts calendar days across DST rather than elapsed 24-hour intervals', () => {
    expect(calendarDayDifference('2026-03-09', '2026-03-07')).toBe(2);
    expect(calendarDayDifference('2018-11-05', '2018-11-03')).toBe(2);
  });
  it('rejects impossible dates', () => {
    expect(() => parseDateKey('2026-02-30')).toThrow();
    expect(() => localDateKey(new Date('invalid'))).toThrow();
  });
});
