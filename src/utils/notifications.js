import { daysUntilBirthday } from './birthdays.js';

// In-page notifications work only when the browser allows them and the app is open.
const STORAGE_PREFIX = 'birthday-reminder:notification:';

export function pendingBirthdayNotifications(items, now = new Date()) {
  return items.flatMap((person) => {
    const days = daysUntilBirthday(person.date, now);
    if (days !== 0 && days !== 1) return [];
    const occasion = days === 0 ? 'today' : 'tomorrow';
    const eventDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    const dateKey = [eventDate.getFullYear(), String(eventDate.getMonth() + 1).padStart(2, '0'), String(eventDate.getDate()).padStart(2, '0')].join('-');
    return [{
      id: `${STORAGE_PREFIX}${person.id}:${dateKey}:${occasion}`,
      title: days === 0 ? `🎂 Today is ${person.name}'s birthday!` : `🎁 ${person.name}'s birthday is tomorrow!`,
      body: days === 0 ? 'Remember to wish them a happy birthday.' : 'Get ready to wish them tomorrow.',
    }];
  });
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
      // Storage can be blocked, or the browser can reject notifications.
      // Do not break the page when either happens.
    }
  }
  return shown;
}
