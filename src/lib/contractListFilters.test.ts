import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
const expect = (actual: boolean) => ({ toBe: (expected: boolean) => assert.equal(actual, expected) });
import { matchesContractDate, matchesContractSearch, matchesContractTab } from './contractListFilters';
const row = { customer_name: 'Ayşe', customer_email: 'ayse@example.test', customer_phone: '0532 123 45 67', package_name: 'Expert OS', customer_type: 'individual', status: 'pending', created_at: '2026-11-29T12:00:00Z' };
describe('contract list filters', () => {
  test('search includes phone numbers', () => {
    expect(matchesContractSearch(row, '123 45')).toBe(true);
    expect(matchesContractSearch(row, '9999')).toBe(false);
  });
  test('pending tab does not imply paid or approved', () => {
    expect(matchesContractTab(row, 'pending')).toBe(true);
    expect(matchesContractTab(row, 'approved')).toBe(false);
  });
  test('company tab selects only companies', () => {
    expect(matchesContractTab(row, 'company')).toBe(false);
    expect(matchesContractTab({ ...row, customer_type: 'company' }, 'company')).toBe(true);
  });
  test('last seven days includes seven Istanbul calendar days', () => {
    const now = new Date('2026-11-29T12:00:00Z');
    expect(matchesContractDate('2026-11-22T21:00:00Z', '7', '', '', now)).toBe(true);
    expect(matchesContractDate('2026-11-22T20:59:59Z', '7', '', '', now)).toBe(false);
  });
  test('month uses Istanbul timezone', () => {
    const now = new Date('2026-11-29T12:00:00Z');
    expect(matchesContractDate('2026-10-31T21:00:00Z', 'month', '', '', now)).toBe(true);
    expect(matchesContractDate('2026-10-31T20:59:59Z', 'month', '', '', now)).toBe(false);
  });
  test('custom endpoints are inclusive', () => {
    expect(matchesContractDate(row.created_at, 'custom', '2026-11-29', '2026-11-29')).toBe(true);
    expect(matchesContractDate(row.created_at, 'custom', '2026-11-30', '')).toBe(false);
  });
});