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

The countdown is for display while the page is open; it does not send background notifications. Adding or editing birthdays currently requires editing the source file.
