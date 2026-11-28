# Test status — Tawaslo v1.0.0

**The automated test suite (`tests/static.test.js`) was updated for the new record model but NOT executed.** No test result is claimed.

## Checks that were done
- `node --check` on every JavaScript file in `tools/`, `web/js/` and `tests/` — no syntax errors.
- `actionlint` on all workflows — no findings.
- `npm run validate` on the repository's own records — passes.
- Validation tried by hand on fictional records: WhatsApp only, links only, both; missing both is refused; unsafe links (`http:`, `wa.me`, `tel:`, `mailto:`) refused; away note with a phone number refused; half backup contact refused; retired record with data refused.
- Add record / Manage record tried on a temporary folder: add, update with keep/remove (`-`), hide, reactivate, retire (erases all personal fields).
- Fictional sample site built and viewed in a headless browser at 390 px (WhatsApp + links + backup + away note; WhatsApp only; links only; hidden; home; English): no horizontal overflow; the number appears only inside `wa.me` links, never as page text.
- Sticker master files regenerated; the QR on the PNG decodes to the sample address.

## Not verified
- `npm test` (needs Google Chrome and poppler-utils) — run it before going live.
- Running the workflows on GitHub, publishing, the live site.
- Real phones: WhatsApp opening with the pre-filled text on iOS and Android.
- Physical sticker printing and scanning through glass (STICKER_PRINT_SPECIFICATIONS.md §9).
