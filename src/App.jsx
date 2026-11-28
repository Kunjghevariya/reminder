import { useEffect, useState } from 'react';
import Fg from './components/Fg';
import { birthdays, sortBirthdays } from './utils/birthdays';

export default function App() {
  const [now, setNow] = useState(() => new Date());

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

  const upcoming = sortBirthdays(birthdays, now);

  return (
    <main className="min-h-screen px-4 py-8 sm:px-8">
      <h1 className="mb-2 text-center text-4xl font-bold sm:text-6xl">Birthday Reminder</h1>
      <p className="mb-8 text-center text-slate-300">Upcoming birthdays, always in date order</p>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-5">
        {upcoming.map((item) => <Fg key={item.id} data={item} now={now} />)}
      </div>
    </main>
  );
}
