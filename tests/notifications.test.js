import test from 'node:test';
import assert from 'node:assert/strict';
import { pendingBirthdayNotifications } from '../src/utils/notifications.js';

test('notifies for birthday today and tomorrow, not distant birthdays', () => {
  const items = [
    { id: 'today', name: 'Today', date: '11-29' },
    { id: 'tomorrow', name: 'Tomorrow', date: '11-30' },
    { id: 'later', name: 'Later', date: '12-01' },
  ];
  const events = pendingBirthdayNotifications(items, new Date(2026, 10, 29, 8));
  assert.equal(events.length, 2);
  assert.ok(events[0].title.includes('Today'));
  assert.ok(events[1].title.includes('tomorrow'));
  assert.notEqual(events[0].id, events[1].id);
});

test('notification keys change with birthday year', () => {
  const person = [{ id: 'a', name: 'Test', date: '04-04' }];
  const a = pendingBirthdayNotifications(person, new Date(2026, 3, 4))[0];
  const b = pendingBirthdayNotifications(person, new Date(2027, 3, 4))[0];
  assert.notEqual(a.id, b.id);
});

test('tomorrow notification correctly handles year boundary', () => {
  const events = pendingBirthdayNotifications([{ id: 'a', name: 'Test', date: '01-01' }], new Date(2026, 11, 31));
  assert.equal(events.length, 1);
  assert.ok(events[0].id.includes('2027-01-01'));
});
