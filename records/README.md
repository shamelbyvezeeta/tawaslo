# Records

One file per person and QR sticker. **The file name is the code** printed in the QR (e.g. `7KQ2M9XH4D.json` → page `…/q/7KQ2M9XH4D`).

Use the GitHub Actions forms — you don't need to edit these files:
- **Actions → Add record**: new person.
- **Actions → Manage record**: change details, hide (turn off), reactivate (turn on), retire.

| Field | What it is |
|---|---|
| `status` | `active` (page on) / `hidden` (page off, data kept) / `retired` (stopped for good, data erased) / `unassigned` (blank code printed in advance; the page says "not set up yet") |
| `name` | Display name only, e.g. "Ahmed M." |
| `whatsapp` | Egyptian mobile (010/011/012/015) for WhatsApp messages — or `""` for **links only** |
| `links` | Up to 5 https links the person wants to show (Instagram, Facebook, TikTok, website, Google Maps…) — or `[]` for **WhatsApp only** |
| `backup_label`, `backup_whatsapp` | Optional second contact, e.g. "أخويا" + their mobile (both or neither) |
| `away_message` | Optional short note, e.g. "مسافر لحد الخميس" (no links, no numbers) |
| `consent_confirmed`, `consent_date` | `true` and the date the person agreed (`YYYY-MM-DD`) |

A record needs **WhatsApp, links, or both**. The phone number is **never displayed** on the page; it is used only inside the WhatsApp button.

- `_TEMPLATE.json` is an example and is never published.
- `TESTCARD01.json` is a fictional, hidden sample used to check the first deployment. Delete it (or retire it) before launch.

🔒 This folder must stay in a **private** repository. Signed consent forms are kept outside GitHub. Full guide: [docs/MANAGING_RECORDS.md](../docs/MANAGING_RECORDS.md)
