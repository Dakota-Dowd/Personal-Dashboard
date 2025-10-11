Reflection Dashboard

A minimal, Apple-inspired personal reflection dashboard built with pure HTML, CSS, and JavaScript.

Features:
- Header with current date/time and greeting
- Random inspirational quote on each page load (edit the QUOTES array in script.js)
- Four goal tabs: Spiritual, Physical, Professional, Social
- Financial tab with Net Worth tracker (Chart.js) and Budget progress
- Weekly Reflections area that autosaves
- All data persisted to localStorage
- CSV export for net worth history

How to use:
1. Open `index.html` in your browser.
2. Switch between tabs. The app defaults to the Spiritual tab.
3. Enter goals, systems, budget, and net worth data. Data saves automatically.
4. Click "Add Data Point" under Net Worth to add a point to the chart.
5. Click "Export to CSV" to download `networth.csv` with all saved data.

Customization:
- Replace the `QUOTES` array in `script.js` with your own quotes.
- Tweak colors and shadows in `styles.css`.

Notes:
- Uses Chart.js via CDN for net worth charting.
- Designed to be responsive: tabs stack on narrow screens and sit inline on desktop.
