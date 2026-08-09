# Rehbar — Business Directory (Search & Filter UI)

A simple front-end web project that displays a directory of businesses in Pakistan. Users can browse, search, and filter businesses by category, city, or keyword.

*Last updated: August 2026*

## Features

- **Business Cards** — Each business is shown as a card with its name, category, city, and contact info.
- **Category Filter** — Filter by Hotel, Restaurant, or IT Company.
- **City Filter** — Dropdown populated from the CSV data.
- **Keyword Search** — Live search that matches against business names and descriptions.
- **Detail Modal** — Click any card to see full details in a popup.
- **Responsive Layout** — Works on desktop (multi-column grid) and mobile (single column).

## File Structure

```
BD Website/
├── index.html                ← Main HTML page
├── style.css                 ← All styling
├── script.js                 ← JavaScript logic (CSV loading, filtering, modal)
├── businesses_pakistan.csv    ← Sample business data (21 entries)
└── README.md                 ← This file
```

## Tech Stack

- HTML5, CSS3, Vanilla JavaScript
- [PapaParse](https://www.papaparse.com/) (loaded via CDN) for CSV parsing

No frameworks, no build tools, no npm.

## How to Run

> **Important:** Because the app loads a CSV file using `fetch`, you need to serve it from a local web server. Opening `index.html` directly with `file://` may be blocked by browser security (CORS).

### Option 1 — VS Code Live Server (easiest)
1. Install the **Live Server** extension in VS Code.
2. Right-click `index.html` → **Open with Live Server**.

### Option 2 — Python HTTP Server
```bash
# Navigate to the project folder, then run:
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

### Option 3 — Node.js
```bash
npx -y serve .
```

## Sample Data

The `businesses_pakistan.csv` file contains 21 sample businesses across 3 categories (Hotel, Restaurant, IT Company) and cities including Lahore, Karachi, Islamabad, Peshawar, Murree, Multan, and Rawalpindi.

## Author

Created as a student project for learning HTML, CSS, and JavaScript.

© August 2026
