import { countdownTo, daysUntilBirthday } from '../utils/birthdays';

function TimeUnit({ value, label }) {
  return (
    <div className="min-w-0 text-center">
      <div className="rounded-md bg-white px-2 py-2 text-xl font-bold tabular-nums text-slate-900">{String(value).padStart(2, '0')}</div>
      <span className="text-xs text-slate-300">{label}</span>
    </div>
  );
}

export default function Fg({ data, now }) {
  const { days, hours, minutes, seconds, isToday, target } = countdownTo(data.date, now);
  const calendarDays = daysUntilBirthday(data.date, now);
  const dateLabel = new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric' }).format(target);

  return (
    <article className="w-full max-w-xs rounded-xl border border-slate-600 bg-slate-800 p-5 shadow-lg">
      <h2 className="mb-1 break-words text-xl font-semibold">{data.name}</h2>
      <p className="mb-1 text-sm capitalize text-slate-300">Birthday · {dateLabel}</p>
      <p className="mb-4 text-sm font-medium text-amber-300">
        {isToday ? '🎉 Happy birthday!' : calendarDays === 1 ? 'Tomorrow!' : `In ${calendarDays} days`}
      </p>
      <div className="grid grid-cols-4 gap-2" aria-label={isToday ? 'Birthday is today' : 'Time until birthday'}>
        {isToday ? <p className="col-span-4 py-3 text-center font-semibold">Celebrate today 🎂</p> : (
          <>
            <TimeUnit value={days} label="days" />
            <TimeUnit value={hours} label="hours" />
            <TimeUnit value={minutes} label="minutes" />
            <TimeUnit value={seconds} label="seconds" />
          </>
        )}
      </div>
      <p className="mt-4 text-center text-sm text-slate-300">{data.desc}</p>
    </article>
  );
}
