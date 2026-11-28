#!/usr/bin/env node
// make-icons.mjs: draws the Review Stories icon (an "I" and a heart on the app's dotted,
// blob-washed page) and renders every size the app needs.
//
//   npm install      (sharp is a dev dependency)
//   npm run icons
//
// Writes: assets/icon.png, assets/adaptive-icon.png, assets/favicon.png,
//         public/icon-192.png, public/icon-512.png, public/icon-maskable-512.png,
//         public/apple-touch-icon.png, public/icon.svg
//
// The artwork is plain SVG paths, so it renders the same everywhere with no fonts needed.
// components/AppIcon.tsx draws the same shapes for the About screen; keep the two in step.

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'assets');
const PUBLIC = path.join(ROOT, 'public');

// TallyApp palette
const BG = '#EEF4FA';
const INK = '#2C3947';
const PINK = '#FE9EC7';
const BLUE = '#44ACFF';
const AQUA = '#89D4FF';

/**
 * @param glyphScale 1 for the full icon; ~0.85 keeps the artwork inside the safe zone that
 *                   Android's adaptive icon mask and "maskable" PWA icons crop to.
 */
function iconSvg({ glyphScale = 1 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <radialGradient id="pink" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${PINK}" stop-opacity="0.60"/>
      <stop offset="0.5" stop-color="${PINK}" stop-opacity="0.45"/>
      <stop offset="1" stop-color="${PINK}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="blue" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${BLUE}" stop-opacity="0.50"/>
      <stop offset="0.5" stop-color="${BLUE}" stop-opacity="0.38"/>
      <stop offset="1" stop-color="${BLUE}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="aqua" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${AQUA}" stop-opacity="0.50"/>
      <stop offset="0.5" stop-color="${AQUA}" stop-opacity="0.35"/>
      <stop offset="1" stop-color="${AQUA}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="heart" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFC2DC"/>
      <stop offset="0.5" stop-color="${PINK}"/>
      <stop offset="1" stop-color="#F57DB0"/>
    </linearGradient>
    <pattern id="dots" x="0" y="0" width="44" height="44" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="3" fill="rgba(68,172,255,0.26)"/>
    </pattern>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="3.2"/>
    </filter>
  </defs>

  <rect width="1024" height="1024" fill="${BG}"/>
  <ellipse cx="100" cy="90" rx="660" ry="560" fill="url(#pink)"/>
  <ellipse cx="950" cy="960" rx="660" ry="560" fill="url(#blue)"/>
  <ellipse cx="970" cy="160" rx="440" ry="360" fill="url(#aqua)"/>
  <rect width="1024" height="1024" fill="url(#dots)"/>

  <g transform="translate(512 512) scale(${glyphScale}) translate(-512 -512) translate(-19 0)">
    <!-- I -->
    <g fill="${INK}">
      <rect x="255" y="330" width="74" height="364"/>
      <rect x="197" y="312" width="190" height="30" rx="9"/>
      <rect x="197" y="682" width="190" height="30" rx="9"/>
    </g>
    <!-- heart -->
    <g transform="translate(414 287) scale(4.8)">
      <path d="M50 88 C20 66 6 48 6 30 C6 16 17 6 30 6 C39 6 46 11 50 18 C54 11 61 6 70 6 C83 6 94 16 94 30 C94 48 80 66 50 88 Z"
            fill="rgba(44,57,71,0.30)" transform="translate(0 4)" filter="url(#soft)"/>
      <path d="M50 88 C20 66 6 48 6 30 C6 16 17 6 30 6 C39 6 46 11 50 18 C54 11 61 6 70 6 C83 6 94 16 94 30 C94 48 80 66 50 88 Z"
            fill="url(#heart)"/>
      <ellipse cx="27" cy="25" rx="11" ry="6" transform="rotate(-35 27 25)" fill="#fff" opacity="0.5"/>
    </g>
  </g>
</svg>`;
}

async function render(svg, size, dest) {
  mkdirSync(path.dirname(dest), { recursive: true });
  await sharp(Buffer.from(svg), { density: 72 })
    .resize(size, size)
    .flatten({ background: BG })
    .png()
    .toFile(dest);
  console.log(`✓ ${path.relative(ROOT, dest)} (${size}×${size})`);
}

async function run() {
  const full = iconSvg();
  const safe = iconSvg({ glyphScale: 0.85 });

  await render(full, 1024, path.join(ASSETS, 'icon.png'));
  await render(safe, 1024, path.join(ASSETS, 'adaptive-icon.png'));
  await render(full, 48, path.join(ASSETS, 'favicon.png'));

  await render(full, 192, path.join(PUBLIC, 'icon-192.png'));
  await render(full, 512, path.join(PUBLIC, 'icon-512.png'));
  await render(safe, 512, path.join(PUBLIC, 'icon-maskable-512.png'));
  await render(full, 180, path.join(PUBLIC, 'apple-touch-icon.png'));

  writeFileSync(path.join(PUBLIC, 'icon.svg'), full);
  console.log('✓ public/icon.svg');
  console.log('\nDone.');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
