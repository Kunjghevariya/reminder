// Birthdays repeat annually; calculate using local calendar dates, not Date.parse.
export const birthdays = [
  { id: 'kunj', name: 'Kunj Ghevariya', date: '04-04', desc: 'Happy birthday!' },
  { id: 'fento', name: 'Fento 🍹', date: '06-13', desc: 'Happy birthday!' },
  { id: 'lambo', name: 'Lambo 🤓🦒', date: '11-28', desc: 'Happy birthday!' },
  { id: 'lathiyo', name: 'Lathiyo 🐆', date: '12-14', desc: 'Happy birthday!' },
  { id: 'matko', name: 'Matko 🛢️', date: '09-19', desc: 'Happy birthday!' },
  { id: 'pekko', name: 'Pekko 🤖', date: '09-01', desc: 'Happy birthday!' },
  { id: 'tikadi', name: 'Tikadi 💊', date: '01-26', desc: 'Happy birthday!' },
  { id: 'kondo', name: 'Kondo 🔫🥸', date: '01-12', desc: 'Happy birthday!' },
  { id: 'vedu', name: 'Vedu 😎', date: '11-17', desc: 'Happy birthday!' },
  { id: 'divlo', name: 'Divlo 👩‍⚕️', date: '09-08', desc: 'Happy birthday!' },
  { id: 'nado', name: 'Nado 😤', date: '04-28', desc: 'Happy birthday!' },
  { id: 'bhavlo', name: 'Bhavlo 🙄', date: '12-03', desc: 'Happy birthday!' },
  { id: 'buttho', name: 'Buttho 💁‍♂️', date: '12-22', desc: 'Happy birthday!' },
  { id: 'mino', name: 'Mino 👈 👉', date: '09-30', desc: 'Happy birthday!' },
];

const DAY_IN_MS = 86_400_000;

export function nextBirthday(date, now = new Date()) {
  const match = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(date);
  if (!match || Number.isNaN(now.getTime())) throw new Error('Invalid birthday or current date');
  const month = Number(match[1]) - 1;
  const day = Number(match[2]);

  // Reject impossible dates but permit February 29.
  const validationYear = 2000;
  const validation = new Date(validationYear, month, day);
  if (validation.getFullYear() !== validationYear || validation.getMonth() !== month || validation.getDate() !== day) {
    throw new Error('Invalid birthday');
  }

  let year = now.getFullYear();
  // Leap-day birthdays occur on February 29 of the next leap year.
  while (true) {
    const candidate = new Date(year, month, day);
    if (candidate.getMonth() === month && candidate.getDate() === day) {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (candidate >= today) return candidate;
    }
    year += 1;
  }
}

export function countdownTo(date, now = new Date()) {
  const target = nextBirthday(date, now);
  const remaining = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.ceil(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const isToday = target.getFullYear() === now.getFullYear() &&
    target.getMonth() === now.getMonth() && target.getDate() === now.getDate();
  return { days, hours, minutes, seconds, isToday, target };
}

export function sortBirthdays(items, now = new Date()) {
  return [...items].sort((a, b) =>
    nextBirthday(a.date, now) - nextBirthday(b.date, now) || a.name.localeCompare(b.name)
  );
}

export function daysUntilBirthday(date, now = new Date()) {
  const target = nextBirthday(date, now);
  const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUTC = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  return Math.round((targetUTC - todayUTC) / DAY_IN_MS);
}
