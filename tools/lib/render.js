'use strict';
// Static HTML templates. Every value is HTML-escaped.
// The contact page shows ONLY what the person chose: display name, an optional "away" note, WhatsApp
// buttons (ready-made messages + own message), an optional backup contact, and optional links.
// The phone number is NEVER displayed as text and there is no call button; it is used only inside the
// WhatsApp links (wa.me), which WhatsApp itself needs to open the chat.
const I18N = require('./i18n');
const { displayCode } = require('./codes');

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// WhatsApp click-to-chat link: international number, digits only, no "+"; optional pre-filled text.
const waLink = (p, text) => `https://wa.me/${String(p).replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
const linkHost = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (_) { return ''; } };

const ICON = {
  phone: '<path d="M5 3.5h3.5l1.5 4.5-2.2 1.6a12 12 0 0 0 6.6 6.6L16 14l4.5 1.5V19a2 2 0 0 1-2 2C10.4 21 3 13.6 3 5.5a2 2 0 0 1 2-2Z"/>',
  chat: '<path d="M4 20.5l1.2-3.6A8.5 8.5 0 1 1 8.4 19.6Z"/><path d="M9.2 8.6c.3 2.4 2 4.4 4.6 5.4l1.2-1.3 1.9.9-.4 1.6c-3.8.2-7.3-3.2-7.4-6.9l1.6-.4.9 1.9Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6.5 8-6.5s7.2 2.5 8 6.5"/>',
  pause: '<rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/>',
  qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2"/><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 18.5v2M18.5 14h2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6 8.5-6"/>',
  note: '<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4M8.5 9h7M8.5 12.5h5"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor"/>',
  facebook: '<path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8.9v3h2.6V21"/>',
  tiktok: '<path d="M14 3.5v11.2a3.8 3.8 0 1 1-3.8-3.8"/><path d="M14 3.5c.4 2.6 2.2 4.4 5 4.6"/>',
  x: '<path d="M4.5 4.5l15 15M19.5 4.5l-15 15"/>',
  linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16"/>',
  youtube: '<rect x="2.8" y="5.5" width="18.4" height="13" rx="3.5"/><path d="M10.2 9.2v5.6l4.8-2.8z" fill="currentColor"/>',
  snapchat: '<path d="M12 3.8c2.8 0 4.6 2 4.6 4.8v2.3l1.8-.5-.6 1.9 1.7 1.3c-1 .9-2.3 1.2-3 1.4-.3 1.2-.6 2-1.9 2-1 0-1.4.9-2.6.9s-1.6-.9-2.6-.9c-1.3 0-1.6-.8-1.9-2-.7-.2-2-.5-3-1.4l1.7-1.3-.6-1.9 1.8.5V8.6c0-2.8 1.8-4.8 4.6-4.8z"/>',
  telegram: '<path d="M20.5 4 3.5 11l5.6 2.1L19 6.5l-7.4 8.1.2 5 3.1-3.4 3.7 2.8z"/>',
  maps: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  website: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5s1.1-6.1 3.5-8.5z"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON[n]}</svg>`;

/** Shared page frame. The <title> and description never contain personal data (link previews, history). */
function page({ base, lang, title, robots = 'noindex, nofollow, noarchive', altHref, body, extraHead = '' }) {
  const t = I18N[lang];
  const A = `${base}/assets`;
  return `<!doctype html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F4F8FB">
<meta name="robots" content="${robots}">
<meta name="referrer" content="no-referrer">
<title>${esc(title)}</title>
<meta name="description" content="${esc(t.meta_description)}">
<link rel="icon" type="image/png" href="${A}/brand/favicon-48.png">
<link rel="apple-touch-icon" href="${A}/brand/apple-touch-icon.png">
<link rel="preload" href="${A}/fonts/${lang === 'ar' ? 'alexandria-arabic-400-normal' : 'manrope-latin-400-normal'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${A}/css/base.css">
<link rel="stylesheet" href="${A}/css/site.css">
${extraHead}</head>
<body class="pub">
<header class="pub-top">
  <a href="${base}/${lang === 'en' ? 'en/' : ''}"><img src="${A}/brand/tawaslo-logo.png" alt="Tawaslo — تواصلو" width="137" height="36"></a>
  ${altHref ? `<a class="lang" href="${altHref}" lang="${t.other}" hreflang="${t.other}">${t.other_label}</a>` : ''}
</header>
<main class="pub-main">
${body}
</main>
<footer class="pub-foot">
  <img src="${A}/brand/tawaslo-mark.png" alt="" width="34" height="30">
  <div class="tag">${esc(t.footer)}</div>
</footer>
</body>
</html>
`;
}

function supportButtons(site, t) {
  if (!site || (!site.support_phone && !site.support_email)) return '';
  return `<div class="support">${site.support_phone ? `<a class="btn" href="tel:${esc(site.support_phone)}">${icon('phone')} ${esc(t.contact_brand)}</a>` : ''}${site.support_email ? `<a class="btn" href="mailto:${esc(site.support_email)}">${icon('mail')} ${esc(t.email_brand)}</a>` : ''}</div>`;
}

/** Active record. Only the fields the person chose are shown; the number never appears as text. */
function contactPage(rec, { base, lang }) {
  const t = I18N[lang];
  const self = `${base}/q/${rec.code}/`;
  const msg = (text) => `${t.msg_prefix}\n${text}`;
  const away = rec.away_message ? `<div class="away">${icon('note')}<div><b>${esc(t.away_label)}</b><p dir="auto">${esc(rec.away_message)}</p></div></div>` : '';
  const wa = rec.whatsapp ? `<section class="sec">
    <h2>${esc(t.wa_title)}</h2>
    <p class="sec-hint">${esc(t.wa_hint)}</p>
    <div class="quick">
      ${t.quick.map(([e, label, text]) => `<a class="qbtn" href="${esc(waLink(rec.whatsapp, msg(text)))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t.wa_aria)}: ${esc(label)}"><span class="qe" aria-hidden="true">${e}</span><span>${esc(label)}</span></a>`).join('\n      ')}
    </div>
    <a class="btn btn-dark btn-xl" href="${esc(waLink(rec.whatsapp, t.msg_prefix + '\n'))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t.wa_aria)}">${icon('chat')} ${esc(t.wa_custom)}</a>
    ${rec.backup_whatsapp ? `<div class="backup"><span>${esc(t.backup_title)}</span><a class="btn btn-primary" href="${esc(waLink(rec.backup_whatsapp, msg(t.quick[4][2])))}" target="_blank" rel="noopener noreferrer" dir="auto">${icon('chat')} ${esc(t.backup_btn(rec.backup_label))}</a></div>` : ''}
  </section>` : '';
  const links = rec.links.length ? `<section class="sec">
    <h2>${esc(rec.whatsapp ? t.links_title : t.links_title_only)}</h2>
    <div class="links">
      ${rec.links.map((l) => `<a class="lbtn lt-${l.type}" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer nofollow">${icon(l.type)}<span><b>${esc(t.link[l.type])}</b><small class="ltr">${esc(linkHost(l.url))}</small></span></a>`).join('\n      ')}
    </div>
  </section>` : '';
  const body = `<article class="ccard">
  <div class="ccard-head">
    <span class="ccard-ico">${icon('user')}</span>
    <p class="ccard-label">${esc(t.contact_label)}</p>
    <h1 dir="auto">${esc(rec.name)}</h1>
  </div>
  ${away}
  ${wa}
  ${links}
</article>
<p class="code-ref ltr">TAWASLO · ${esc(displayCode(rec.code))}</p>`;
  return page({ base, lang, title: `${t.page_title} · Tawaslo`, altHref: lang === 'ar' ? `${self}en/` : self, body });
}

/** Hidden / retired / unassigned: no name, no number, no links. */
function inactivePage(code, { base, lang, site, unassigned = false }) {
  const t = I18N[lang];
  const title = unassigned ? t.unassigned_title : t.inactive_title;
  const text = unassigned ? t.unassigned_text : t.inactive_text;
  const self = `${base}/q/${code}/`;
  const body = `<article class="vcard state">
  <div class="ico">${icon('pause')}</div>
  <h1>${esc(title)}</h1>
  <p>${esc(text)}</p>
  ${supportButtons(site, t)}
</article>`;
  return page({ base, lang, title: `${title} · Tawaslo`, altHref: lang === 'ar' ? `${self}en/` : self, body });
}

function homePage({ base, lang }) {
  const t = I18N[lang];
  const body = `<section class="home-hero">
  <img src="${base}/assets/brand/${lang === 'ar' ? 'tawaslo-logo-ar' : 'tawaslo-logo'}.png" alt="Tawaslo — تواصلو" width="900" height="${lang === 'ar' ? 214 : 236}">
  <p>${esc(t.home_intro)}</p>
</section>
<div class="steps">
  <div class="step"><i>1</i><div><b>${esc(t.step1_t)}</b><span>${esc(t.step1)}</span></div></div>
  <div class="step"><i>2</i><div><b>${esc(t.step2_t)}</b><span>${esc(t.step2)}</span></div></div>
  <div class="step"><i>3</i><div><b>${esc(t.step3_t)}</b><span>${esc(t.step3)}</span></div></div>
</div>`;
  return page({ base, lang, title: lang === 'ar' ? 'تواصلو — امسح… واتواصلو' : 'Tawaslo — scan and connect', robots: 'index, follow', altHref: lang === 'ar' ? `${base}/en/` : `${base}/`, body });
}

/** GitHub Pages serves this for ANY unknown address. Bilingual because the language is unknown. */
function notFoundPage({ base, site }) {
  const ar = I18N.ar; const en = I18N.en;
  const body = `<article class="vcard state">
  <div class="ico">${icon('qr')}</div>
  <h1>${esc(ar.invalid_title)}</h1>
  <p>${esc(ar.invalid_text)}</p>
  <hr class="sep">
  <h2 lang="en" dir="ltr">${esc(en.invalid_title)}</h2>
  <p lang="en" dir="ltr">${esc(en.invalid_text)}</p>
  ${supportButtons(site, ar)}
  <div class="support"><a class="btn" href="${base}/">${esc(ar.go_home)} · <span lang="en">Home</span></a></div>
</article>`;
  return page({ base, lang: 'ar', title: `${ar.invalid_title} · Tawaslo`, body, extraHead: `<script src="${base}/assets/js/not-found.js" data-base="${esc(base)}" defer></script>\n` });
}

module.exports = { contactPage, inactivePage, homePage, notFoundPage, esc, waLink };
