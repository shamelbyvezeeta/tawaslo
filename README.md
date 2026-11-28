# Tawaslo · تواصلو

**امسح… واتواصلو** — scan and connect.

Tawaslo is a **QR contact service for cars**. A QR sticker inside the rear window opens a simple page where anyone who needs the owner can reach them — **without the phone number ever being shown**. Each customer chooses what their page offers:

| Option | What the person who scans sees |
|---|---|
| **WhatsApp** | Ready-made messages in one tap ("عربيتك قافلة عليّا"، "نورك والع"، "الشباك مفتوح"، "الونش جاي"…) and a "write a message" button. No number on the page. |
| **Links** | Up to 5 buttons: Instagram, Facebook, TikTok, X, LinkedIn, YouTube, Snapchat, Telegram, Google Maps, website. |
| **Both** | WhatsApp buttons and links. |

Optional extras per customer: a **backup contact** ("مش بيرد؟ ابعت لأخويا") and an **away note** ("مسافر لحد الخميس"). The page can be **turned off and on** at any time (hide / reactivate). No accounts, no payments, no server, no database. Arabic is the default language; English is one tap away.

> ⚠️ **About the hidden number.** The page never shows the number, but the WhatsApp buttons must contain it (that is how `wa.me` links work), and WhatsApp shows it inside the chat once someone sends a message. Truly anonymous messaging needs a relay server — see "Next phase" below.

## How it works

```
records/7KQ2M9XH4D.json   (PRIVATE repository)
        │  GitHub Actions: check → build → publish
        ▼
https://<site>/q/7KQ2M9XH4D   (PUBLIC GitHub Pages page = the address inside the QR)
```

| I want to… | Use | Guide |
|---|---|---|
| Put the site online (once) | Private repository + GitHub Pages | [docs/SETUP_GITHUB_PAGES.md](docs/SETUP_GITHUB_PAGES.md) |
| Add a customer and get their sticker | **Actions → Add record** | [docs/MANAGING_RECORDS.md](docs/MANAGING_RECORDS.md) |
| Change details, turn off/on, retire | **Actions → Manage record** | [docs/MANAGING_RECORDS.md](docs/MANAGING_RECORDS.md) |
| Print or reprint a sticker | **Actions → Make sticker files** | [docs/QR_AND_STICKERS.md](docs/QR_AND_STICKERS.md) |
| Handle consent withdrawal / deletion | Retire + history clean-up | [docs/PRIVACY_AND_PUBLIC_DATA.md](docs/PRIVACY_AND_PUBLIC_DATA.md) |

> 🔒 **Keep the repository private** (GitHub Pro or higher is needed for Pages from a private repository). Signed consent forms are kept **outside GitHub**.

## Repository contents

```
records/            one JSON file per customer/QR (private source data)
site.json           site settings (address, optional Tawaslo support contact)
.github/workflows/  Add record · Manage record · Publish website · Make sticker files · Check records
tools/              the small programs those workflows run (checks, build, stickers)
web/                design: CSS, fonts, Tawaslo logo files, 404 helper script
assets/brand/       Tawaslo logo masters (PNG)
sticker/            master sticker design files (90 × 130 mm)
docs/               guides, privacy, sticker print specification, brand guidelines
tests/              automated tests (developers)
```

## For developers (optional)

```bash
npm ci
npm run validate                                          # check records/ and site.json
PAGES_BASE_URL=https://example.github.io/qr npm run build && npm run serve   # preview locally
npm run stickers -- --code 7KQ2M9XH4D                     # print files into _stickers/
npm test                                                  # needs Chrome + poppler-utils
```

## Next phase (needs a small server — not included)
- Fully anonymous messages (relay, number never reaches the sender).
- Customers turning their page on/off themselves, or on a schedule.
- Partner discounts tracking (car washes, service centres).

Tawaslo is built on the Lamma Car v3.0.0 contact-only code base.
