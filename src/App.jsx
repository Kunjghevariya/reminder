import { useEffect, useState } from 'react';
import Fg from './components/Fg';
import { birthdays, sortBirthdays } from './utils/birthdays';
import { showBirthdayNotifications } from './utils/notifications';

function notificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [permission, setPermission] = useState(notificationPermission);

  useEffect(() => {
    // One timer drives the entire page, including sorting when the date changes.
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    const refresh = () => setNow(new Date());
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const dateKey = [now.getFullYear(), now.getMonth(), now.getDate()].join('-');
  useEffect(() => {
    // Also checks on mount and when a new calendar day begins.
    if (permission === 'granted') showBirthdayNotifications(birthdays);
  }, [dateKey, permission]);

  async function enableNotifications() {
    if (notificationPermission() !== 'default') {
      setPermission(notificationPermission());
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') showBirthdayNotifications(birthdays);
    } catch {
      setPermission(notificationPermission());
    }
  }

  const upcoming = sortBirthdays(birthdays, now);

  return (
    <main className="min-h-screen px-4 py-8 sm:px-8">
      <h1 className="mb-2 text-center text-4xl font-bold sm:text-6xl">Birthday Reminder</h1>
      <p className="mb-4 text-center text-slate-300">Upcoming birthdays, always in date order</p>
      <div className="mb-8 text-center">
        {permission === 'default' && (
          <button type="button" onClick={enableNotifications} className="rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            🔔 Enable birthday notifications
          </button>
        )}
        {permission === 'granted' && <p className="text-sm text-green-300">🔔 Birthday alerts enabled while this site is open</p>}
        {permission === 'denied' && <p className="text-sm text-amber-200">Notifications blocked. Allow them in your browser's site settings to enable alerts.</p>}
        {permission === 'unsupported' && <p className="text-sm text-slate-300">This browser does not support notifications.</p>}
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-5">
        {upcoming.map((item) => <Fg key={item.id} data={item} now={now} />)}
      </div>
    </main>
  );
}
