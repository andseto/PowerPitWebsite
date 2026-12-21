# PowerPit website

The public website for PowerPit, power bank rental stations in Phoenix, Arizona.

A plain static site: no build step, no framework.

```
index.html     the page
styles.css     animations and a few shared styles
script.js      price checker, host earnings estimate, screen promo examples, business inquiry form
assets/        logo, racer mascot, station and power bank photos, favicon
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

## Business inquiry form

"Want a station at your place?" saves each inquiry to PowerPit's Supabase database (table `host_leads`).
The key in `script.js` is the public (publishable) key: it can only add an inquiry, never read, change or delete one.
Inquiries show up in the dashboard under **Inquiries**, and you get an email once alert emails are set up.
If saving fails, the form offers to send the same details by email instead.

## Before launch

- Contact email (business button and footer): powerpitpowerbanks@gmail.com.
- The host share (10–20%) and the earnings estimate (about $4.50 a rental) are written in `index.html` and `script.js`. Update both if they change.
- Prices on the page match the stations: $0.50 to start, $2 for every 30 minutes, $16 max per rental, only $0.50 if returned within 1 minute, $5 card hold, $45 lost fee after 24 hours. If the pricing plan changes in the dashboard, update `index.html` and `script.js` to match.

## Where it came from

Designed in Claude Design (canvas "PowerPit website"). The page was converted from the design's `Main.dc.html` to plain HTML.
