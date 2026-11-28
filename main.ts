// THE WORLD TODAY — front page for Saturday 28 November 2026.
// A Node 22 program, standard library only, no network. It draws a 1024x1024
// newspaper front page in memory (own 5x7 bitmap font, own PNG encoder) and
// writes it to /output/entry.png, or to $MAKEFUN_OUTPUT_DIR when set.
// Deterministic: the same run twice writes byte-identical output.

import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const W = 1024;
const H = 1024;

// Palette: newsprint paper, black ink, editorial red and navy.
const PAPER: RGB = [248, 244, 232];
const INK: RGB = [26, 26, 26];
const RED: RGB = [179, 38, 30];
const NAVY: RGB = [31, 58, 95];
const GOLD: RGB = [214, 158, 46];
const ORANGE: RGB = [230, 110, 30];
const SMOKE: RGB = [150, 145, 135];
const WHITE: RGB = [255, 255, 255];
const GREY: RGB = [112, 106, 96];
const PALE: RGB = [238, 232, 214];

type RGB = [number, number, number];

// One RGB pixel buffer for the whole page, filled with paper colour.
const px = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  px[i * 3] = PAPER[0];
  px[i * 3 + 1] = PAPER[1];
  px[i * 3 + 2] = PAPER[2];
}

// ---- 5x7 bitmap font, drawn by hand: one glyph is seven rows of five cells.
// '#' is ink, '.' is empty. Uppercase, digits and the punctuation the page uses.
const FONT: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
};

// Digits and punctuation, same 5x7 grid.
const DIGITS: Record<string, string[]> = {
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '...#.', '..#..', '..#..', '..#..'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
};
const PUNCT: Record<string, string[]> = {
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '.##..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  ';': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.#...'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '"': ['.#.#.', '.#.#.', '.....', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  '&': ['.##..', '#..#.', '#..#.', '.#...', '#.#.#', '#..#.', '.##.#'],
  '%': ['#...#', '#..#.', '...#.', '..#..', '.#...', '#..#.', '#...#'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  '*': ['.....', '.#.#.', '..#..', '#####', '..#..', '.#.#.', '.....'],
  '$': ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
  '·': ['.....', '.....', '.....', '.##..', '.##..', '.....', '.....'],
};

function glyph(ch: string): string[] {
  if (ch >= 'A' && ch <= 'Z') return FONT[ch]!;
  if (ch >= '0' && ch <= '9') return DIGITS[ch]!;
  return PUNCT[ch] ?? PUNCT[' ']!;
}

// ---- Pixel drawing on the page buffer ----

function setPixel(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);
  const x1 = Math.min(W, x + w);
  const y1 = Math.min(H, y + h);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      const i = (yy * W + xx) * 3;
      px[i] = c[0];
      px[i + 1] = c[1];
      px[i + 2] = c[2];
    }
  }
}

function hRule(x: number, y: number, w: number, thick: number, c: RGB): void {
  fillRect(x, y, w, thick, c);
}

// A thick line (Bresenham with a square brush), used for the explosion rays.
function drawLine(x0: number, y0: number, x1: number, y1: number, c: RGB, thick: number): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  const half = Math.floor(thick / 2);
  for (;;) {
    fillRect(x - half, y - half, thick, thick, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt(r * r - y * y));
    fillRect(cx - half, cy + y, half * 2 + 1, 1, c);
  }
}

function ringCircle(cx: number, cy: number, r: number, c: RGB, thick: number): void {
  for (let a = 0; a < 360; a += 1) {
    const rad = (a * Math.PI) / 180;
    const x = Math.round(cx + r * Math.cos(rad));
    const y = Math.round(cy + r * Math.sin(rad));
    fillRect(x - Math.floor(thick / 2), y - Math.floor(thick / 2), thick, thick, c);
  }
}

// ---- Text: one character cell is 6*scale wide (5 glyph + 1 gap), 7*scale tall ----

function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}

function drawText(x: number, y: number, s: string, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s) {
    const g = glyph(ch);
    for (let r = 0; r < 7; r++) {
      const row = g[r]!;
      for (let col = 0; col < 5; col++) {
        if (row[col] === '#') fillRect(cx + col * scale, y + r * scale, scale, scale, c);
      }
    }
    cx += 6 * scale;
  }
}

function drawTextCentered(cx: number, y: number, s: string, scale: number, c: RGB): void {
  drawText(cx - Math.floor(textWidth(s, scale) / 2), y, s, scale, c);
}

// Greedy word wrap to a maximum character count per line.
function wrapText(s: string, maxChars: number): string[] {
  const words = s.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (cur === '') cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}

// Draw wrapped text; returns the y just below the last line.
function drawWrapped(x: number, y: number, s: string, scale: number, maxChars: number, lineGap: number, c: RGB): number {
  const lines = wrapText(s, maxChars);
  let yy = y;
  for (const line of lines) {
    drawText(x, yy, line, scale, c);
    yy += 7 * scale + lineGap;
  }
  return yy;
}

// ---- PNG encoder: CRC32, per-row filter choice (None vs Up), zlib level 9 ----

const CRC_TABLE: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crcInput = new Uint8Array(4 + data.length);
  crcInput.set(out.subarray(4, 8 + data.length));
  view.setUint32(8 + data.length, crc32(crcInput));
  return out;
}

function encodePng(): Uint8Array {
  const rowBytes = W * 3;
  const raw = new Uint8Array(H * (rowBytes + 1));
  for (let y = 0; y < H; y++) {
    const rowStart = y * rowBytes;
    const outStart = y * (rowBytes + 1);
    // Score both candidate filters by the sum of |signed byte| values.
    let sumNone = 0;
    for (let i = 0; i < rowBytes; i++) {
      const v = px[rowStart + i]!;
      sumNone += v < 128 ? v : 256 - v;
    }
    let sumUp = 0;
    for (let i = 0; i < rowBytes; i++) {
      const v = (px[rowStart + i]! - (y > 0 ? px[rowStart - rowBytes + i]! : 0) + 256) & 0xff;
      sumUp += v < 128 ? v : 256 - v;
    }
    if (sumUp < sumNone) {
      raw[outStart] = 2;
      for (let i = 0; i < rowBytes; i++) {
        raw[outStart + 1 + i] = (px[rowStart + i]! - (y > 0 ? px[rowStart - rowBytes + i]! : 0) + 256) & 0xff;
      }
    } else {
      raw[outStart] = 0;
      raw.set(px.subarray(rowStart, rowStart + rowBytes), outStart + 1);
    }
  }
  const idat = deflateSync(raw, { level: 9 });
  const ihdr = new Uint8Array(13);
  const iv = new DataView(ihdr.buffer);
  iv.setUint32(0, W);
  iv.setUint32(4, H);
  ihdr[8] = 8; // 8-bit
  ihdr[9] = 2; // truecolour RGB
  const sig = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const parts = [sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', new Uint8Array(0))];
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

// ---- The front page ----

const MX = 28; // page margin
const CW = W - MX * 2; // content width: 968

function frame(): void {
  fillRect(12, 12, W - 24, 2, INK);
  fillRect(12, H - 14, W - 24, 2, INK);
  fillRect(12, 12, 2, H - 24, INK);
  fillRect(W - 14, 12, 2, H - 24, INK);
}

function globe(cx: number, cy: number, r: number): void {
  ringCircle(cx, cy, r, NAVY, 3);
  drawLine(cx - r, cy, cx + r, cy, NAVY, 2);
  drawLine(cx, cy - r, cx, cy + r, NAVY, 2);
  // Two meridian arcs, drawn as short chords.
  for (let i = -2; i <= 2; i++) {
    const y = cy + i * Math.floor(r / 3);
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - (i * Math.floor(r / 3)) ** 2)) / 2);
    drawLine(cx - half, y, cx + half, y, NAVY, 2);
  }
}

function masthead(): void {
  globe(64, 58, 30);
  drawTextCentered(W / 2 + 20, 26, 'THE WORLD TODAY', 9, INK);
  hRule(MX, 100, CW, 3, INK);
  hRule(MX, 106, CW, 1, INK);
  drawTextCentered(W / 2, 118, 'SATURDAY, 28 NOVEMBER 2026', 3, RED);
  drawText(MX, 118, 'THE WORLD IN', 2, GREY);
  drawText(W - MX - textWidth('ONE PAGE', 2), 118, 'ONE PAGE', 2, GREY);
}

// Explosion over a schoolhouse: navy panel, pale building, gold roof, orange burst.
function leadArt(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, NAVY);
  fillRect(x, y + h - 46, w, 46, [24, 44, 74]);
  const bx = x + 36;
  const by = y + h - 46 - 84;
  // Roof: filled triangle, apex above the building centre.
  for (let i = 0; i < 26; i++) {
    fillRect(bx - 12 + i, by - 26 + i, 174 - 2 * i, 1, GOLD);
  }
  fillRect(bx, by, 150, 84, [240, 234, 218]);
  fillRect(bx + 66, by + 52, 20, 32, NAVY); // door
  for (let i = 0; i < 3; i++) fillRect(bx + 14 + i * 46, by + 16, 24, 20, NAVY); // windows
  // Burst: twelve rays from one centre, then a hot core.
  const cx = x + w - 78;
  const cy = y + 66;
  for (let a = 0; a < 12; a++) {
    const rad = (a * Math.PI) / 6;
    const len = a % 2 === 0 ? 52 : 34;
    drawLine(cx, cy, Math.round(cx + len * Math.cos(rad)), Math.round(cy + len * Math.sin(rad)), a % 3 === 0 ? GOLD : ORANGE, 5);
  }
  fillCircle(cx, cy, 17, GOLD);
  fillCircle(cx, cy, 10, ORANGE);
  fillCircle(x + 70, y + 52, 12, SMOKE);
  fillCircle(x + 96, y + 38, 9, SMOKE);
  drawTextCentered(x + Math.floor(w / 2), y + h - 30, 'ASADABAD, KUNAR', 2, WHITE);
}

function storyCell(x: number, y: number, w: number, kicker: string, headline: string, summary: string): void {
  drawText(x, y, kicker, 2, RED);
  const hy = y + 22;
  const maxHead = Math.floor(w / (6 * 3));
  const headLines = wrapText(headline, maxHead);
  let yy = hy;
  for (const line of headLines) {
    drawText(x, yy, line, 3, INK);
    yy += 7 * 3 + 4;
  }
  drawWrapped(x, yy + 6, summary, 3, Math.floor(w / (6 * 3)), 4, [58, 56, 50]);
}

function ticker(y: number): void {
  drawText(MX, y, 'ALSO TODAY', 2, RED);
  hRule(MX, y + 18, CW, 1, GREY);
  const items = [
    'GAZA: STRIKE KILLS TWO MSF STAFF OUTSIDE CLINIC',
    'RIYADH: HOUTHI MISSILE AIMED AT CAPITAL STOPPED',
    'GERMANY PASSES RECORD EUR 556BN BUDGET FOR 2027',
    'KENYA: CULT LEADER GUILTY OVER 123 FASTING DEATHS',
    'SPAIN VOTES SUNDAY - US DISABLES SHIP OFF IRAN',
  ];
  let yy = y + 28;
  for (const item of items) {
    fillRect(MX, yy + 6, 9, 9, RED);
    drawText(MX + 18, yy, item, 3, INK);
    yy += 7 * 3 + 4;
  }
}

function buildPage(): void {
  frame();
  masthead();

  // Lead story: the Kunar school blast.
  const leadY = 162;
  drawText(MX, leadY, 'AFGHANISTAN - LEAD STORY', 2, RED);
  drawWrapped(MX, leadY + 24, 'BLAST BESIDE SCHOOL KILLS 10 IN KUNAR', 4, 25, 4, INK);
  drawWrapped(
    MX,
    leadY + 24 + 2 * (7 * 4 + 4) + 10,
    'AN EXPLOSIVES DEPOT BESIDE A SCHOOL IN ASADABAD BLEW UP ON SATURDAY MORNING. MOST OF THE DEAD WERE PUPILS; ABOUT 110 PEOPLE WERE HURT.',
    3,
    33,
    4,
    [58, 56, 50],
  );
  leadArt(664, leadY, 332, 225);

  hRule(MX, 414, CW, 2, INK);

  // Four more stories in a two-by-two grid.
  const colW = Math.floor((CW - 16) / 2);
  storyCell(MX, 432, colW, 'UKRAINE', 'RUSSIA SAYS IT DOWNED 1,246 DRONES', 'MOSCOW CLAIMS A RECORD NIGHT; KYIV OFFERS A CEASEFIRE.');
  storyCell(MX + colW + 16, 432, colW, 'TAIWAN', 'KMT HOLDS TAIPEI AS TAIWAN VOTES', 'THE OPPOSITION KEPT THE CAPITAL; CHINA SENT 33 WARPLANES AND 8 WARSHIPS.');
  storyCell(MX, 632, colW, 'AUSTRALIA', 'LABOR LOSES VICTORIA AFTER 12 YEARS', 'THE COALITION WON A LANDSLIDE. JESS WILSON IS SET TO BECOME PREMIER.');
  storyCell(MX + colW + 16, 632, colW, 'MYANMAR', 'STRIKE ON WEDDING KILLS ABOUT 20', 'WITNESSES SAY CHILDREN WERE AMONG THE DEAD AT THE VENUE.');
  fillRect(MX + colW + 7, 432, 1, 380, GREY);
  hRule(MX, 622, CW, 1, GREY);

  hRule(MX, 826, CW, 2, INK);
  ticker(836);
  drawTextCentered(W / 2, 992, 'SOURCES: AP - REUTERS - BBC - NYT - ONETURN.NEWS', 2, GREY);
}

function main(): void {
  buildPage();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  const png = encodePng();
  writeFileSync(join(outDir, 'entry.png'), png);
  console.log(`wrote ${join(outDir, 'entry.png')} (${png.length} bytes, ${W}x${H})`);
}

main();
