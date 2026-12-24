# DailyFix — All-in-one Daily Life Assistant

A mobile-first daily-life organiser built with HTML, CSS and vanilla JavaScript for a HISSAN hackathon demonstration.

## Run it
1. Extract `DailyFix.zip`.
2. Open `index.html` in Chrome, Firefox or another modern browser.
3. No installation, API key or server is needed for the local demo.

## Features
- Dashboard overview of pending tasks, spending and shopping items
- Task manager with due dates, completion and filters
- Expense tracker with categories and monthly budget
- Shopping list with estimated item prices and total
- Bill reminders with due/overdue status
- Quick note saved automatically
- Light/dark theme
- Responsive mobile-first layout
- Browser LocalStorage persistence

## Files
- `index.html` — page structure
- `style.css` — responsive styling
- `script.js` — app logic and browser storage

## Important limitations
This is a working front-end prototype. Data is saved only in the browser and device where it is entered. It is not synced between family members or devices. Bill reminders are shown inside the app; browser push notifications are not included. A real multi-user release would need authentication, a backend and a database.

## Hackathon demo suggestion
1. Add a task: "Buy vegetables".
2. Add an expense: "Bus fare", Rs 50, Transport.
3. Set a monthly budget, e.g. Rs 15,000.
4. Add shopping items and enter estimated prices.
5. Add an electricity bill due in a few days.
6. Show the dashboard updating automatically.
7. Refresh the browser to demonstrate saved data.

## Future scope
- Shared family accounts and cloud sync
- Actual browser notifications for bill due dates
- Nepali calendar and local language support
- Export monthly expenses to CSV/PDF
- Optional local service and emergency directory
