# Yaana — Transport Business Manager

A simple phone app for Indian truck owners: trips, expenses, money from parties, driver advances and truck papers. It works offline, installs on Android (as an APK) or iPhone (Add to Home Screen), and backs up to the owner's Google Drive.

It is plain HTML and JavaScript: no build step, no server.

## What it does

- **Trips:** truck, driver, party, from, to, date, freight. Bilty no., goods, weight and advance under "More". Trip profit = freight − its expenses.
- **Expenses:** type, amount, truck, paid by (driver from advance, cash, UPI / bank), bill photo. Diesel can take litres and km reading for mileage. Expenses for a truck go to its running trip.
- **Money:** cash in hand, bank and UPI, what each party owes, what each driver holds or is owed. Payments not tied to a trip go to the oldest unpaid trips first.
- **Trucks:** papers (insurance, PUC, fitness, permit, road tax, RC) with dates and photos, profit this month, mileage.
- **Alerts:** papers and licences ending within 30 days, party dues older than 30 days. The bell shows how many are new.
- **6 reports:** monthly profit, trip profit, truck profit, expenses by type, party dues, driver balances. Excel or PDF.
- **Settings:** business details, expense types, theme, language, text size, backup, app lock (PIN).

Money is stored in paise (whole numbers). Data from Yaana 1–2 on the same phone is carried over automatically on first open.

## Files

| File | What it is |
|---|---|
| `index.html`, `skins.css` | The page and its look (Graphite and emerald, light and dark) |
| `js/core.js` | Data, phone storage, carrying over old data, helpers |
| `js/calc.js` | All sums: trip profit, party dues, driver balances, cash and bank, mileage, alerts |
| `js/ui.js` | Icons, navigation, phone back button, menu, sheets, photos |
| `js/screens.js` | Home, Trips, trip page, Money, parties, drivers, Trucks, Alerts, expenses |
| `js/forms.js` | Forms: trip, expense, money received, driver advance, truck, driver, party, truck papers |
| `js/settings.js` | Settings, backup file, app lock, first-run setup, help |
| `js/reports.js` | The 6 reports with Excel and PDF |
| `js/google.js` | Google sign-in, Drive backup and restore |
| `js/demo.js` | Sample data ("Explore with sample data") |
| `js/boot.js`, `js/config.js` | Start-up; the Google client ID |
| `manifest.json`, `sw.js`, `icon.svg`, `icons/` | Installable and offline |
| `fonts/`, `vendor/` | Bricolage Grotesque and Hind Vadodara (OFL); SheetJS for Excel (Apache 2.0) |

## Step 1: Put the app online

GitHub Pages: repo **Settings → Pages → Deploy from a branch → main / (root)**. The address is `https://jaylunagariya15.github.io/Yaana-manager/`. Every push updates it.

## Step 2: Turn on Google sign-in and Drive backup (once, about 15 minutes)

Works from a phone browser ("Desktop site" mode helps). Google sometimes renames menus; pick the closest match.

1. **Project:** console.cloud.google.com → project picker → **New project** → `Yaana` → Create, and select it.
2. **Drive:** **APIs & Services → Library** → **Google Drive API** → **Enable**.
3. **Describe the app:** **Google Auth Platform** (older: OAuth consent screen) → Get started. App name `Yaana`, your email, audience **External**, accept → Create. Then **Data access → Add or remove scopes** → tick `.../auth/drive.file` → Update → Save.
4. **Client ID:** **Clients → Create client** → **Web application**, name `Yaana app`. Under **Authorized JavaScript origins** add your address from Step 1 exactly, with no slash at the end. Create, then copy the Client ID (`123…apps.googleusercontent.com`).
5. **Who can sign in:** in **Audience**, add your and your staff's emails under **Test users**, or tap **Publish app** so any Google account can sign in. Yaana only asks for name, email and `drive.file` (it sees only files it created), which Google treats as non-sensitive, so there is no security review.
6. **Put it in the app:** paste it between the quotes in `js/config.js` (`googleClientId: ''`) and push, or send it to Claude. To try it on one phone only: Settings → Backup → paste it in "Google client ID" → Save. The app refuses anything that isn't a real client ID (it ends with `.apps.googleusercontent.com`).

**How it works then:** first time, Sign in with Google → allow Drive → choose a 4-digit PIN. Every day, the PIN opens the app offline. Once a day, when online, a backup goes to Drive folder **Yaana Backups** (last 7 kept; bill photos in **Photos**, each once). On a new phone, sign in with Google and tap **Restore**. Forgot PIN: tap **Forgot PIN? Sign in with Google** on the lock screen.

**If something goes wrong:**
- "Google sign-in is not set up" or "Client missing a project id / invalid_client": the client ID is missing or wrong (step 6).
- "origin_mismatch" or "redirect_uri_mismatch": the address in step 4 doesn't exactly match the one you open.
- "Access blocked" or "not a test user": add that email as a test user, or publish the app.
- The Google window doesn't return to the APK: tell Claude; sign-in can open differently.

Skipping this step is fine: the app works without Google, and you can download backup files by hand.

## Step 3: Make the APK (free, PWABuilder)

1. Go to **pwabuilder.com**, paste your address, tap **Start**.
2. **Package for stores → Android**. Package ID like `com.yourbusiness.yaana` (can never change), app name `Yaana`, signing key: **create a new key**.
3. The download has an `.apk` (install on phones), an `.aab` (Play Store only), a signing key with its passwords, and `assetlinks.json`.

**Keep the signing key and passwords safe** (for example in Google Drive). Every update needs the same key.

**Remove the address bar (once):** the `assetlinks.json` must be at the top of your site. On GitHub Pages that is the `jaylunagariya15.github.io` repo, in `.well-known/assetlinks.json` (with an empty `.nojekyll` file). Every app's entry goes in that one file.

**Install:** send the `.apk` by WhatsApp or Drive, open it, allow installing from this source.

## Things to know

- **Android developer verification:** Google is adding identity checks for apps installed outside the Play Store, rolling out to all countries from January 2027. For staff use, verify yourself in the Android Developer Console or publish on Google Play (use the `.aab`; new personal accounts need a 12-tester, 14-day closed test first).
- **Where data is kept:** on each phone (IndexedDB), so it works with no internet. The app asks the phone to keep its storage and warns when space is low. Each phone has its own data unless cloud sync is on.
- **Fully offline:** fonts, Excel export and the sync library are bundled. Internet is only for Google backup and cloud sync.

## Version history

- **v3.0** Rebuilt simpler: 4 tabs (Home, Trips, Money, Trucks), short forms, bell with a count of new alerts, theme only in Settings, separate Language and Text size settings, menu with only Settings, Help and Lock app. Removed for now: invoices, vendors and vendor bills, credit notes, tax records, cashbook, approvals, custom fields, simple/full mode, users and roles, tyres, service plans, work orders, Supabase sync, extra reports. Safer backup: a new phone never backs up before it restores.
- **v2.1** Android back button stays inside the app.
- **v2.0** Graphite and emerald theme and icon.
- **v1.0–1.9** First full version from the PRD, Heritage design, Google Drive backup, Yaana name and logo.
