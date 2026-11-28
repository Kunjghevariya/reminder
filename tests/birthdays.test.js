import test from 'node:test';
import assert from 'node:assert/strict';
import { nextBirthday, countdownTo, daysUntilBirthday, sortBirthdays } from '../src/utils/birthdays.js';

test('rolls a past birthday into the following year', () => {
  assert.equal(nextBirthday('04-04', new Date(2026, 10, 29)).getFullYear(), 2027);
});
test('treats a birthday occurring today as today', () => {
  const now = new Date(2026, 10, 29, 16, 45);
  assert.equal(countdownTo('11-29', now).isToday, true);
  assert.equal(daysUntilBirthday('11-29', now), 0);
});
test('counts tomorrow in calendar days', () => {
  assert.equal(daysUntilBirthday('11-30', new Date(2026, 10, 29, 23, 59)), 1);
});
test('uses the next leap day for February 29', () => {
  assert.equal(nextBirthday('02-29', new Date(2025, 2, 1)).getFullYear(), 2028);
});
test('rejects invalid calendar dates and formats', () => {
  for (const date of ['02-30', '13-01', '09-31', '2026-04-04']) {
    assert.throws(() => nextBirthday(date));
  }
});
test('never displays negative units', () => {
  const result = countdownTo('01-01', new Date(2026, 10, 29));
  assert.ok([result.days, result.hours, result.minutes, result.seconds].every(value => value >= 0));
});
test('sorts by next occurrence without mutating input', () => {
  const values = [{ name: 'April', date: '04-04' }, { name: 'December', date: '12-03' }];
  const sorted = sortBirthdays(values, new Date(2026, 10, 29));
  assert.equal(sorted[0].name, 'December');
  assert.equal(values[0].name, 'April');
});
