import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loadReadAlerts,
  pendingBirthdayNotifications,
  saveReadAlerts,
  upcomingBirthdayAlerts,
} from '../src/utils/notifications.js';

test('in-app center includes upcoming birthdays inside the next seven days only', () => {
  const birthdays = [
    { id: 'today', name: 'Today', date: '11-29' },
    { id: 'soon', name: 'Soon', date: '12-03' },
    { id: 'late', name: 'Late', date: '12-10' },
  ];
  const alerts = upcomingBirthdayAlerts(birthdays, new Date(2026, 10, 29));
  assert.deepEqual(alerts.map((a) => a.personId), ['today', 'soon']);
});

test('browser notifications are only today and tomorrow', () => {
  const birthdays = [
    { id: 'today', name: 'Today', date: '11-29' },
    { id: 'tomorrow', name: 'Tomorrow', date: '11-30' },
    { id: 'later', name: 'Later', date: '12-01' },
  ];
  const notifications = pendingBirthdayNotifications(birthdays, new Date(2026, 10, 29));
  assert.equal(notifications.length, 2);
  assert.ok(notifications[0].title.includes('Today'));
  assert.ok(notifications[1].title.includes('tomorrow'));
});

test('notification keys are unique per year', () => {
  const person = [{ id: 'person', name: 'Person', date: '04-04' }];
  const first = pendingBirthdayNotifications(person, new Date(2026, 3, 4))[0];
  const second = pendingBirthdayNotifications(person, new Date(2027, 3, 4))[0];
  assert.notEqual(first.id, second.id);
});

test('tomorrow notices work across year boundaries', () => {
  const next = pendingBirthdayNotifications([{ id: 'x', name: 'X', date: '01-01' }], new Date(2026, 11, 31));
  assert.ok(next[0].id.includes('2027-01-01'));
});

test('read state handles invalid storage and persists', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) || null, setItem: (key, value) => values.set(key, value) };
  assert.deepEqual(loadReadAlerts(storage), []);
  saveReadAlerts(storage, ['one', 'two']);
  assert.deepEqual(loadReadAlerts(storage), ['one', 'two']);
  values.set('birthday-reminder:read-alerts', 'broken JSON');
  assert.deepEqual(loadReadAlerts(storage), []);
});
