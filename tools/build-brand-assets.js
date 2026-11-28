#!/usr/bin/env node
'use strict';
// Derives the web logo files from the Tawaslo masters in assets/brand (resize/trim only — no redrawing).
//   web/brand/tawaslo-logo.png      horizontal logo (bubble mark + "tawaslo." + "تواصلو") — headers, stickers
//   web/brand/tawaslo-logo-ar.png   Arabic-only logo
//   web/brand/tawaslo-mark.png      the bubble mark alone — footer
//   web/brand/icon-512.png, apple-touch-icon.png, favicon-48.png — app/browser icons from the app icon
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

const SRC = path.join(__dirname, '..', 'assets', 'brand');
const OUT = path.join(__dirname, '..', 'web', 'brand');

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  await sharp(path.join(SRC, 'Tawaslo_Logo.png')).trim({ threshold: 1 }).resize({ width: 900 }).png().toFile(path.join(OUT, 'tawaslo-logo.png'));
  await sharp(path.join(SRC, 'Tawaslo_Logo_Arabic.png')).trim({ threshold: 1 }).resize({ width: 900 }).png().toFile(path.join(OUT, 'tawaslo-logo-ar.png'));
  await sharp(path.join(SRC, 'Tawaslo_Mark.png')).trim({ threshold: 1 }).resize({ width: 240 }).png().toFile(path.join(OUT, 'tawaslo-mark.png'));
  const icon = path.join(SRC, 'Tawaslo_App_Icon.png');
  await sharp(icon).resize(512, 512).png().toFile(path.join(OUT, 'icon-512.png'));
  await sharp(icon).resize(180, 180).png().toFile(path.join(OUT, 'apple-touch-icon.png'));
  await sharp(icon).resize(48, 48).png().toFile(path.join(OUT, 'favicon-48.png'));
  for (const f of fs.readdirSync(OUT)) {
    const m = await sharp(path.join(OUT, f)).metadata();
    console.log(`web/brand/${f}  ${m.width}×${m.height}`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
