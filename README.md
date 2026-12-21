# PowerPit website

The public website for PowerPit, power bank rental stations in Phoenix, Arizona.

A plain static site: no build step, no framework.

```
index.html     the page
styles.css     animations and a few shared styles
script.js      the "How long do you need it?" price checker
assets/        logo, racer mascot, favicon
```

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Put it online

Any static host works. For example:

- **Vercel or Netlify:** import this repo, no build command, output folder `.` (the repo root).
- **GitHub Pages:** Settings → Pages → Deploy from branch `main`, folder `/ (root)`.

## Before launch

- Replace `[YOUR EMAIL]` (the "Get a station for your business" button and the footer's Contact link) with the real contact address.
- Prices on the page match the stations: $0.50 to start, $2 for every 30 minutes, $16 max per rental, only $0.50 if returned within 1 minute, $5 card hold, $45 lost fee after 24 hours. If the pricing plan changes in the dashboard, update `index.html` and `script.js` to match.

## Where it came from

Designed in Claude Design (canvas "PowerPit website"). The page was converted from the design's `Main.dc.html` to plain HTML.
