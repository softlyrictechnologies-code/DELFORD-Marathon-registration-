# DELFORD Marathon Registration Website

Official single-page marathon awareness and online registration website for **DELFORD Public School** (`Run Together. Grow Together. Inspire Together.`).

Built with **React 19, Vite, TypeScript, and Tailwind CSS v4**, connected to **Google Apps Script + Google Sheets** for validated registration storage and duplicate prevention.

## Project Structure

- `src/config/marathonConfig.ts` — Central configuration for event details, race categories, school contacts, logo path, route map path, and backend Apps Script URL.
- `src/components/` — All 10 page sections (countdown intro, hero, ticker, why we run, race day details, race categories, 3-step registration form, live/confirmed race bib, confirmation screen, finish-line footer, mobile sticky CTA).
- `src/utils/validation.ts` — Client-side validation, age calculation, Indian 10-digit mobile checks, and request idempotency helpers.
- `src/utils/bibExport.ts` — High-resolution (1600×1040) PNG Race Bib download generator.
- `google-apps-script/Code.gs` — Google Apps Script backend with validation, `LockService`, duplicate detection, formula-injection sanitization, and honeypot filtering.
- `vercel.json` — Static SPA build and routing configuration for Vercel.

## 1. Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## 2. Central Configuration (`src/config/marathonConfig.ts`)

Update all official marathon details in one place:

- **Registration toggle:** `registrationOpen` (`true` / `false`)
- **Backend URL:** Reads `VITE_MARATHON_APPS_SCRIPT_URL` from the environment, with a fallback to the verified live `/exec` Web App URL.
- **Event date:** Set `officialEventDateIso` (format `YYYY-MM-DD`) once confirmed so participant age is calculated relative to race day.
- **Event details:** Update `eventDetails` entries from `"To be announced"` once finalised.
- **Race categories:** Edit `categories`. Only lanes with `enabled: true` can be selected or submitted. Lane 03 stays disabled until confirmed.
- **Official school logo:** Drop the **unaltered** DELFORD Public School logo file into `public/` (e.g. `public/delford-logo.png`) and set `school.officialLogoSrc: '/delford-logo.png'`.
- **Official route map:** Drop the confirmed route map image into `public/` and set `routeMapSrc: '/route-map.png'`.

## 3. Google Apps Script Backend Setup

1. Open [script.google.com](https://script.google.com) and open your marathon project (or create a new one).
2. Copy the contents of `google-apps-script/Code.gs` into `Code.gs`.
3. Confirm `ALLOWED_CATEGORIES` matches the enabled category IDs in `src/config/marathonConfig.ts`.
4. Run `setupMarathonSheet()` once from the editor to create and format the private Google Sheet (or store an existing Sheet ID under **Project Settings → Script Properties** as `MARATHON_SPREADSHEET_ID`).
5. Deploy via **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. Copy the generated `/exec` URL into `VITE_MARATHON_APPS_SCRIPT_URL` in your `.env` / Vercel project settings.
7. Verify health check by opening the `/exec` URL in a browser; it should return:
   ```json
   { "ok": true, "message": "Registration service is running" }
   ```

> **Security note:** If you modify `Code.gs`, create a new Web App version under **Manage deployments → Edit → New version** so changes take effect live. Never set the Google Sheet itself to public view; keep access restricted to authorised school staff.

## 4. Data Privacy & Record Deletion

- This website never stores personal participant data in browser `localStorage`.
- `doGet()` returns only a non-sensitive health check (`ok: true`) and never exposes registrations.
- Formula injection protection (`safeCellText_`) is applied to every written spreadsheet cell.
- To review, correct, or delete a participant record, contact `DelfordSchool@gmail.com` or `04373-226557`.

## 5. Deploying on Vercel

1. Push this repository to GitHub.
2. Import the repository in Vercel (framework preset: **Vite**).
3. Under **Environment Variables**, set:
   ```
   VITE_MARATHON_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   ```
4. Deploy. `vercel.json` builds to `dist/` and configures SPA routing cleanly.
