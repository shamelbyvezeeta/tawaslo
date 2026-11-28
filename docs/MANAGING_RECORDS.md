# Managing records — the complete operating process

Everything is done on **github.com** in your **private** repository, under the **Actions** tab. You never need to edit files or write code.

A **record** = one customer = one QR code. Its 10-character **code** (e.g. `7KQ2M9XH4D`) is printed on the sticker and never changes.

## What is public
For an **active** record, anyone who scans the sticker sees only what the customer chose:
- the **display name** (first name, or first name + last initial),
- **WhatsApp buttons** (ready-made messages + "write a message") — if the customer gave a WhatsApp number,
- **link buttons** (up to 5) — if the customer gave links,
- optionally a **backup contact** button and an **away note**.

The phone number is **never shown as text** and there is **no call button**. It is used only inside the WhatsApp links, so WhatsApp shows it in the chat once someone writes. Nothing else is public: no vehicle details, no full name, no consent information. For **hidden** and **retired** records the page shows only "this sticker isn't active".

## Before you add anyone: consent
1. Explain to the customer exactly what will be public (display name, and the WhatsApp buttons and/or links they choose), on a page anyone with the QR can open — and that WhatsApp shows their number to people who message them.
2. If they give a **backup contact**, that person must agree too.
3. Get the **signed** agreement (paper or e-signature) with the date, and keep it **outside GitHub**.
4. Only then fill in the form below. The form refuses a record without the consent box ticked and a consent date.

## 1. Add a customer (and generate their QR)
1. Repository → **Actions** → **Add record** → **Run workflow**.
2. Fill in:
   - **Display name** — e.g. `Ahmed M.` or `أحمد م.`. Letters only, max 30 characters.
   - **WhatsApp** — Egyptian mobile (010/011/012/015). **Leave empty for "links only".**
   - **Links** — up to 5 full `https://` addresses separated by spaces (Instagram, Facebook, TikTok, website, Google Maps…). **Leave empty for "WhatsApp only".** WhatsApp links, phone numbers and e-mails are refused here.
   - At least **one** of WhatsApp or links is required.
   - Optional: **backup label** (e.g. `أخويا`) + **backup WhatsApp** — both or neither.
   - Optional: **away note** — up to 120 characters, no links or numbers.
   - **Tick the consent box** and enter the **consent date** (e.g. `2026-11-28`).
3. Click **Run workflow**. After 1–3 minutes the run shows a green tick ✅ with the **new code** and the **page address**.
4. If the run is red ❌, open it: the summary says what to fix (it never repeats the values). Nothing was saved.

## 2. Download and print the sticker
1. Open the green **Add record** run → scroll to **Artifacts** → download **sticker-files-<CODE>** (a zip).
2. Open `<CODE>-1-proof.pdf` and scan it from the screen with your phone: it must open the right page.
3. Send the printer `<CODE>-2-print-cmyk.pdf`, `<CODE>-3-print-white.pdf` and `<CODE>-4-cut.pdf` with [STICKER_PRINT_SPECIFICATIONS.md](STICKER_PRINT_SPECIFICATIONS.md).
4. Install the sticker on the **inside** of the rear window, then scan it from outside.

The sticker files contain only the QR code and the code — no name or number. Lost the zip, or need a reprint? **Actions → Make sticker files** → enter the code → download **sticker-files**. See [QR_AND_STICKERS.md](QR_AND_STICKERS.md).

## 3. Change details (name, WhatsApp, links, backup, away note)
**Actions → Manage record → Run workflow**, code, **What to do**: `update-details`.
- **Empty field = keep** the current value.
- **A single `-` = remove** it. Examples: WhatsApp `-` → the page becomes **links only**; links `-` → **WhatsApp only**; away note `-` → note removed.
- New links **replace** the whole old list.
- **Tick the consent box** and enter the date the customer agreed to the new details.

The same sticker keeps working — no reprint needed.

## 4. Turn the page OFF and ON (whenever the customer asks)
- **Turn off**: Manage record → code → `hide`. The page shows "not active"; the details stay in the private record.
- **Turn on**: Manage record → code → `reactivate`. The page is back.
- The change is live about 2 minutes after the run (phones may show the old page for up to 10 minutes).

## 5. Retire a record
Manage record → code → `retire`. This:
- erases every personal detail (name, numbers, links, backup, note) and the consent from the current record,
- makes the page show "not active",
- keeps the code reserved forever (it is never given to someone else).

Retiring cannot be undone. If the same person wants the service again later, use **Add record** (new code, new sticker, new consent).

## 6. Consent withdrawal
When a person withdraws consent (by phone, message or in person):
1. **Immediately**: Manage record → `retire` (or `hide` first if you must confirm the request — but retire as soon as it is confirmed).
2. Note the date of withdrawal on their signed form (offline).
3. Ask them to remove the sticker, or remove it yourself.
4. Tell them the page stops showing their details within ~10 minutes, and that copies others already made (call logs, screenshots, WhatsApp chats) cannot be recalled.

## 7. Deletion request ("delete everything about me")
Retiring removes the data from the **current** files and from the website, but **older versions remain in the repository history**. To delete those too, follow **"Complete deletion"** in [PRIVACY_AND_PUBLIC_DATA.md](PRIVACY_AND_PUBLIC_DATA.md). It needs a computer with Git (about 30 minutes, or ask a technical helper), and deleting the related workflow runs.

## Record file reference (for information)
You normally never edit these files, but this is what the forms write in `records/<CODE>.json`:

| Field | Values |
|---|---|
| `status` | `active` (page on), `hidden` (page off), `retired` (closed, data erased), `unassigned` (blank code made in advance, no data yet) |
| `name` | display name only — e.g. `"Ahmed M."` |
| `whatsapp` | `"+201XXXXXXXXX"` or `""` (links only) |
| `links` | list of up to 5 `https://` addresses, or `[]` (WhatsApp only) |
| `backup_label`, `backup_whatsapp` | optional second contact, both or neither |
| `away_message` | optional note, up to 120 characters |
| `consent_confirmed` | `true` for active/hidden |
| `consent_date` | `"YYYY-MM-DD"` for active/hidden |

All personal fields are empty when retired or unassigned. Any other field is refused. If someone edits a file by hand and makes a mistake, the **Publish website** run fails, explains the problem, and the live site stays unchanged.

## Admin site (easiest)
Everything above can also be done from the admin site: **https://tawaslo.github.io/admin/**
- **Generate codes in bulk:** make e.g. 50 blank codes at once (status `unassigned`), download all the stickers, print them, and hand them out.
  A blank sticker's page says "this sticker isn't set up yet" until you fill in its owner's details.
- **Fill in a blank code:** open it from *Customers → Available*, enter the details, save → the page goes live.
