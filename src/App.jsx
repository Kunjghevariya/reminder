import { useEffect, useRef, useState } from 'react';
import Fg from './components/Fg';
import { birthdays, daysUntilBirthday, sortBirthdays } from './utils/birthdays';
import {
  ALERTS_ENABLED_KEY,
  loadReadAlerts,
  saveReadAlerts,
  showBirthdayNotifications,
  upcomingBirthdayAlerts,
} from './utils/notifications';

function permissionStatus() {
  if (typeof window === 'undefined' || !('Notification' in window) || !window.isSecureContext) return 'unsupported';
  return Notification.permission;
}

function readPreference() {
  try {
    return window.localStorage.getItem(ALERTS_ENABLED_KEY) !== 'false';
  } catch {
    return true;
  }
}

function plural(count, label) {
  return `${count} ${label}${count === 1 ? '' : 's'}`;
}

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [permission, setPermission] = useState(permissionStatus);
  const [alertsEnabled, setAlertsEnabled] = useState(readPreference);
  const [readIds, setReadIds] = useState(() => loadReadAlerts(window.localStorage));
  const [open, setOpen] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const panelRef = useRef(null);

  useEffect(() => {
    const refresh = () => {
      setNow(new Date());
      setPermission(permissionStatus());
      setRefreshVersion((version) => version + 1);
    };
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!panelRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const todayKey = [now.getFullYear(), now.getMonth(), now.getDate()].join('-');
  useEffect(() => {
    // React StrictMode may invoke this twice; storage receipts prevent duplicates.
    if (alertsEnabled && permission === 'granted' && !document.hidden) {
      showBirthdayNotifications(birthdays);
    }
  }, [todayKey, refreshVersion, alertsEnabled, permission]);

  async function enableNotifications() {
    if (permissionStatus() !== 'default') {
      setPermission(permissionStatus());
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
    } catch {
      setPermission(permissionStatus());
    }
  }

  function updateAlertsEnabled(value) {
    setAlertsEnabled(value);
    try {
      window.localStorage.setItem(ALERTS_ENABLED_KEY, String(value));
    } catch {
      // Preference still works until page reload.
    }
  }

  function markAsRead(ids) {
    setReadIds((current) => {
      const next = [...new Set([...current, ...ids])];
      saveReadAlerts(window.localStorage, next);
      return next;
    });
  }

  const alerts = upcomingBirthdayAlerts(birthdays, now);
  const readSet = new Set(readIds);
  const unreadCount = alerts.filter((alert) => !readSet.has(alert.id)).length;
  const todays = birthdays.filter((person) => daysUntilBirthday(person.date, now) === 0);
  const upcoming = sortBirthdays(birthdays, now);

  return (
    <main className="min-h-screen bg-slate-950 px-4 pb-16 pt-6 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-wrap items-start justify-between gap-5 border-b border-white/10 pb-6">
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.25em] text-violet-300">Never miss a moment</span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Birthday <span className="text-violet-400">Reminder</span></h1>
            <p className="mt-2 text-sm text-slate-400">All your favorite people, all their special days.</p>
          </div>

          <div ref={panelRef} className="relative">
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={`Notifications, ${plural(unreadCount, 'unread reminder')}`}
              aria-expanded={open}
              aria-controls="notification-panel"
              className="relative flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              <span aria-hidden="true">🔔</span> Notifications
              {unreadCount > 0 && <span className="rounded-full bg-violet-500 px-2 py-0.5 text-xs">{unreadCount}</span>}
            </button>

            {open && (
              <section id="notification-panel" aria-label="Notification center" className="absolute right-0 z-20 mt-3 w-[min(90vw,380px)] overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
                <div className="flex items-start justify-between gap-3 border-b border-white/10 px-4 py-4">
                  <div>
                    <h2 className="font-bold">Upcoming alerts</h2>
                    <p className="text-xs text-slate-400">Birthdays in the next 7 days</p>
                  </div>
                  {unreadCount > 0 && <button type="button" className="text-xs font-semibold text-violet-300 hover:text-violet-200" onClick={() => markAsRead(alerts.map((a) => a.id))}>Mark all read</button>}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {alerts.length === 0 ? (
                    <p className="px-4 py-8 text-center text-sm text-slate-400">All caught up! No birthdays in the next 7 days.</p>
                  ) : alerts.map((alert) => (
                    <button
                      type="button"
                      key={alert.id}
                      onClick={() => markAsRead([alert.id])}
                      className={`block w-full border-b border-white/5 px-4 py-3 text-left transition hover:bg-white/10 ${readSet.has(alert.id) ? 'opacity-70' : 'bg-violet-500/10'}`}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold">{alert.title}</span>
                        {!readSet.has(alert.id) && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-violet-400" aria-label="Unread" />}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">{alert.days === 0 ? 'Today' : alert.days === 1 ? 'Tomorrow' : `In ${alert.days} days`} · Click to mark as read</span>
                    </button>
                  ))}
                </div>
                <div className="border-t border-white/10 bg-slate-950/70 p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Browser pop-up alerts</p>
                  {permission === 'default' && <button type="button" onClick={enableNotifications} className="w-full rounded-lg bg-violet-500 px-3 py-2 text-sm font-semibold hover:bg-violet-400">Enable browser notifications</button>}
                  {permission === 'granted' && (
                    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                      <span>{alertsEnabled ? 'Alerts enabled' : 'Alerts paused'} <span className="block text-xs text-slate-400">Today & tomorrow, while the app is open</span></span>
                      <input type="checkbox" checked={alertsEnabled} onChange={(e) => updateAlertsEnabled(e.target.checked)} className="h-5 w-5 accent-violet-500" />
                    </label>
                  )}
                  {permission === 'denied' && <p className="text-xs text-amber-200">Browser alerts are blocked. Enable them in your browser's site settings.</p>}
                  {permission === 'unsupported' && <p className="text-xs text-slate-400">Browser pop-up notifications require a supported browser and HTTPS.</p>}
                </div>
              </section>
            )}
          </div>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-3" aria-label="Birthday overview">
          <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Total birthdays</p>
            <p className="mt-2 text-4xl font-bold">{birthdays.length}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Celebrating today</p>
            <p className="mt-2 text-4xl font-bold text-amber-300">{todays.length}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Coming in 7 days</p>
            <p className="mt-2 text-4xl font-bold text-violet-300">{alerts.length}</p>
          </div>
        </section>

        {todays.length > 0 && (
          <div className="mb-8 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-5">
            <p className="text-lg font-bold text-amber-200">🎉 It's birthday time!</p>
            <p className="mt-1 text-sm text-slate-200">{todays.map((person) => person.name).join(', ')} — don't forget to celebrate!</p>
          </div>
        )}

        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Upcoming birthdays</h2>
            <p className="mt-1 text-sm text-slate-400">Sorted by the next celebration</p>
          </div>
          <p className="text-sm text-slate-400">{plural(birthdays.length, 'person')}</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {upcoming.map((item) => <Fg key={item.id} data={item} now={now} />)}
        </div>
      </div>
    </main>
  );
}
