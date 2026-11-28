import { daysUntilBirthday } from './birthdays.js';

const RECEIPT_PREFIX = 'birthday-reminder:notification:';
export const READ_STORAGE_KEY = 'birthday-reminder:read-alerts';
export const ALERTS_ENABLED_KEY = 'birthday-reminder:browser-alerts-enabled';

function eventDateFor(days, now) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
}

function eventKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function upcomingBirthdayAlerts(items, now = new Date(), withinDays = 7) {
  return items.flatMap((person) => {
    const days = daysUntilBirthday(person.date, now);
    if (days > withinDays) return [];
    const occasion = days === 0 ? 'today' : days === 1 ? 'tomorrow' : 'upcoming';
    const title = days === 0
      ? `🎂 It's ${person.name}'s birthday today!`
      : days === 1
        ? `🎁 ${person.name}'s birthday is tomorrow!`
        : `🎉 ${person.name}'s birthday is in ${days} days`;
    return [{
      id: `${person.id}:${eventKey(eventDateFor(days, now))}:${occasion}`,
      personId: person.id,
      name: person.name,
      days,
      title,
      body: days === 0 ? 'Wish them a happy birthday!' : 'Plan your birthday wishes ahead of time.',
    }];
  }).sort((a, b) => a.days - b.days || a.name.localeCompare(b.name));
}

// System notifications are intentionally limited to tomorrow and today.
export function pendingBirthdayNotifications(items, now = new Date()) {
  return upcomingBirthdayAlerts(items, now, 1).map(({ id, title, body }) => ({
    id: `${RECEIPT_PREFIX}${id}`,
    title,
    body,
  }));
}

export function loadReadAlerts(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(READ_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveReadAlerts(storage, ids) {
  try {
    // Bound stored data, retaining recent items only.
    storage.setItem(READ_STORAGE_KEY, JSON.stringify(ids.slice(-100)));
  } catch {
    // Private browsing can block storage.
  }
}

export function showBirthdayNotifications(items, now = new Date()) {
  if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') return 0;
  let shown = 0;
  for (const notification of pendingBirthdayNotifications(items, now)) {
    try {
      if (window.localStorage.getItem(notification.id)) continue;
      new Notification(notification.title, { body: notification.body, tag: notification.id });
      window.localStorage.setItem(notification.id, '1');
      shown += 1;
    } catch {
      // Browser or storage permissions can block system notifications.
    }
  }
  return shown;
}
