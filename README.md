# Yaana — Transport Business & Fleet Expense Manager

A mobile app for Indian transport businesses, built from the PRD "Transport Business & Fleet Expense Management System". It works offline, installs on Android (as an APK) or iPhone (Add to Home Screen), backs up to the owner's Google Drive, and can optionally sync several phones through a free Supabase database.

It is plain HTML and JavaScript: no build step, no server.

## Files

| File | What it is |
|---|---|
| `index.html`, `skins.css` | The app and its look (all colour themes) |
| `js/core.js` | Settings, Indian expense catalogue, every form's fields, phone storage |
| `js/calc.js` | Calculations: trip profit, driver settlement, mileage, balances, ageing, P&L, alerts |
| `js/ui.js` | Forms, lists, photos, themes, icons, navigation |
| `js/heritage.js` | Main screens: menu, Home, Trips, trip page, Khata, Fleet |
| `js/screens.js`, `js/screens2.js` | All other screens (settings, backup, help, lock screen) |
| `js/reports.js` | 30 reports with CSV / Excel / PDF export |
| `js/google.js` | Google sign-in, PIN, Google Drive backup and restore |
| `js/sync.js` | Optional Supabase sync (offline queue, conflict-safe) |
| `js/demo.js` | Sample data (only when you tap "Explore with sample data") |
| `js/boot.js` | Starts the app |
| `js/config.js` | Where the Google client ID goes |
| `supabase_setup.sql` | Run once in Supabase, only if you use cloud sync |
| `manifest.json`, `sw.js`, `icon.svg`, `icons/` | Make it installable and offline-ready |
| `fonts/` | Martel, Mukta, Mukta Vaani (SIL Open Font License) |
| `vendor/` | SheetJS (Excel export) and Supabase JS, with their licences |

## Step 1: Put the app online (free, Cloudflare Pages)

1. Upload these files to the GitHub repo, with `index.html` at the top level.
2. Go to dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git** and pick the repo.
3. Build command: leave empty. Output folder: `/`. Tap **Deploy**.
4. You get an address like `https://yaana-manager.pages.dev`. Every push to GitHub updates it, and installed APKs pick up the change by themselves.

## Step 2: Turn on Google sign-in and Drive backup (once, about 15 minutes)

Works from a phone browser ("Desktop site" mode helps). Google sometimes renames menus; pick the closest match.

1. **Project:** console.cloud.google.com → project picker → **New project** → `Yaana` → Create, and select it.
2. **Drive:** **APIs & Services → Library** → **Google Drive API** → **Enable**.
3. **Describe the app:** **Google Auth Platform** (older: OAuth consent screen) → Get started. App name `Yaana`, your email, audience **External**, accept → Create. Then **Data access → Add or remove scopes** → tick `.../auth/drive.file` → Update → Save.
4. **Client ID:** **Clients → Create client** → **Web application**, name `Yaana app`. Under **Authorized JavaScript origins** add your address from Step 1 exactly, with no slash at the end. Create, then copy the Client ID (`123…apps.googleusercontent.com`).
5. **Who can sign in:** in **Audience**, add your and your staff's emails under **Test users**, or tap **Publish app** so any Google account can sign in. Yaana only asks for name, email and `drive.file` (it sees only files it created), which Google treats as non-sensitive, so there is no security review.
6. **Put it in the app:** paste it between the quotes in `js/config.js` (`googleClientId: ''`) and push, or send it to Claude for an updated zip. To try it on one phone only: Menu → Backup → Google Drive backup → paste → Save.

**How it works then:** first time, Sign in with Google → allow Drive → choose a 4-digit PIN. Every day, the PIN opens the app offline. Once a day, when online, a backup goes to Drive folder **Yaana Backups** (last 7 kept; bill photos in **Photos**, each once). On a new phone, sign in with Google and tap **Restore**. Forgot PIN: tap **Forgot PIN? Sign in with Google**.

**If something goes wrong:**
- "Google sign-in is not set up": the client ID is missing (step 6).
- "origin_mismatch" or "redirect_uri_mismatch": the address in step 4 doesn't exactly match the one you open.
- "Access blocked" or "not a test user": add that email as a test user, or publish the app.
- The Google window doesn't return to the APK: tell Claude; sign-in can open differently.

Skipping this step is fine: the app works without Google, and you can download backup files by hand.

## Step 3: Make the APK (free, PWABuilder)

1. Go to **pwabuilder.com**, paste your address, tap **Start**.
2. **Package for stores → Android**. Package ID like `com.yourbusiness.yaana` (can never change), app name `Yaana`, signing key: **create a new key**.
3. The download has an `.apk` (install on phones), an `.aab` (Play Store only), a signing key with its passwords, and `assetlinks.json`.

**Keep the signing key and passwords safe** (for example in Google Drive). Every update needs the same key.

**Remove the address bar (once):** add a folder `.well-known` with that `assetlinks.json` inside to the repo and push. Check `https://your-address/.well-known/assetlinks.json` opens.

**Install:** send the `.apk` by WhatsApp or Drive, open it, allow installing from this source.

## Things to know

- **Android developer verification:** Google is adding identity checks for apps installed outside the Play Store, rolling out to all countries from January 2027. For staff use, verify yourself in the Android Developer Console or publish on Google Play (use the `.aab`; new personal accounts need a 12-tester, 14-day closed test first).
- **Where data is kept:** on each phone (IndexedDB), so it works with no internet. The app asks the phone to keep its storage and warns when space is low. Each phone has its own data unless cloud sync is on.
- **Fully offline:** fonts, Excel export and the sync library are bundled. Internet is only for Google backup and cloud sync.

## Optional: cloud sync for several phones (Supabase)

1. supabase.com → **New project**, region **Mumbai (ap-south-1)**; save the database password.
2. **SQL Editor → New query**, paste all of `supabase_setup.sql`, **Run**.
3. **Project Settings → API**: copy the **Project URL** and **anon public** key.
4. Optional: **Authentication → Providers → Email**, turn off "Confirm email".
5. In the app: Menu → Backup → **Cloud sync for several phones**. Paste URL and key, your email and a new password → **Connect & sync**.
6. Staff enter the same URL and key with their own email and password. Then on the owner's phone tap **Give staff access**, choose their role, and link drivers to their profile.

Free plan: 500 MB database, 1 GB files, pauses after 7 days idle. Move to Pro before a business depends on it.

## What it does

- **Business models:** own fleet, attached/market vehicles, broker, mixed.
- **Roles:** Owner, Accountant, Fleet Manager, Dispatcher, Driver, Cashier, Auditor, each with a PIN. Drivers see only their own trips and expenses; sensitive fields are masked for other roles.
- **Expenses:** 12 categories, about 170 types, all editable. Fields change with the type (fuel, repair, toll, fees), with who paid, GST and a duplicate warning. Approval rules decide what counts in totals.
- **Trips:** 17 statuses with a one-tap next step, LR, e-way bill with expiry warning, POD. Profit on earned and cash basis, GST kept out of revenue.
- **Driver advance → expenses → settlement**, with a copyable slip.
- **Fleet:** documents with expiry reminders, service plans, work orders, tyres, mileage alerts, FASTag (recharge as transfer, statement import, tolls matched to trips).
- **Money:** invoices with GST options, receipts with TDS, ledgers with ageing, vendor bills, cashbook, cheques, bank matching, EMI split into principal and interest.
- **30 reports** with filters and CSV / Excel / PDF export.
- **Less typing:** short forms with optional extras, smart prefills, Snap a bill, Repeat a trip, Import a list, Simple mode.
- **Indian rules** (checked Dec 2026) are suggestions your CA or RTO papers override: TDS for truck owners and contractors, GST 5% / 18% forward charge or RCM, e-way bill validity, document validity periods.
- **Look:** Graphite and emerald colours, light/dark (moon button), large text, Gujarati words under English labels.
- **Audit log** of every change; deletes can be restored.

**Not automated (by design):** filing GST or TDS, deciding tax rates, or generating e-way bills and e-invoices on government portals. The app stores the numbers and reminds you.

## Money and data rules

- Money is stored as whole paise (integers). Record IDs are random.
- Expense total = approved expenses only, excluding transfers and balance-sheet items (loan principal, GST paid, TDS, tax payments).
- Trip contribution = revenue before GST − direct trip costs.
- Driver balance = advances + reimbursements − cash returned − salary recovery − approved driver-paid expenses.
- Customer outstanding = invoice total ± credit/debit notes − receipts (including TDS).

## Version history

- **v2.1** Android back button steps back inside the app (closes the menu, sheets and forms, then goes to Home) and only leaves from Home. Shorter menu and settings with nothing repeated from the pages. One colour theme: Graphite and emerald.
- **v2.0** Professional colour themes; Graphite and emerald is the default and the app icon matches. Unused font files removed; guides merged into this README.
- **v1.9** Indian-craft colour themes (Patola, Kanjivaram, Phool Patti, Mehndi).
- **v1.8** Renamed Yaana, new Khata-truck logo, Help with 27 questions.
- **v1.7** Google sign-in + PIN, daily Google Drive backup and restore, safer phone storage.
- **v1.6** Colourful icons in light and dark.
- **v1.5** Light/dark switch in the header, dark-mode contrast fixes.
- **v1.4** Heritage layouts on every screen: drawer, Home, Trips, trip page, Khata, Fleet.
- **v1.3** Heritage design with Gujarati labels.
- **v1.2** Forms that change with the type, following Indian rules.
- **v1.1** Less typing.
