# Birthday Reminder

A simple, responsive birthday countdown board built with React, Vite and Tailwind CSS.

Live preview: https://reminder-liart.vercel.app/

## Run locally

```bash
npm ci
npm run dev
```

Run `npm run lint`, `npm test` and `npm run build` to verify changes.

## How it works

Birthdays are listed in `src/utils/birthdays.js` using consistent `MM-DD` month/day values. They recur annually, so historical birth years are intentionally ignored. Cards are ordered by the *next occurrence*, not the original year. February 29 birthdays are displayed on their next actual leap day. The timer and sorting use the viewer's local timezone.

Use the **Notifications** bell in the header to see birthdays happening within seven days, mark notices as read, and enable browser alerts. The dashboard also shows total birthdays, today's birthdays, and celebrations in the next week. In-app notices are always visible without requesting browser notification permission. With browser notification permission and alerts enabled, the app attempts one desktop notification per person on the day before and on their birthday; local browser storage reduces repeat alerts. Browser alerts require HTTPS and an open website: they are **not reliable background push notifications** when the website or browser is closed. The app does not send SMS or WhatsApp messages. Adding or editing birthdays currently requires editing the source file.
