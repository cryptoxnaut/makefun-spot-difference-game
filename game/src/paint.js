// Procedural painters for the three twin pictures. Both panels call the
// same painter; the right panel passes the set of planted difference ids,
// and only those details change. Everything is seeded, so the twins match
// pixel for pixel apart from the planted changes.
import { PICTURE_W, PICTURE_H } from './scenes.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, width = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}
function skyGradient(c, stops, bottom = PICTURE_H) {
  const g = c.createLinearGradient(0, 0, 0, bottom);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  rect(c, 0, 0, PICTURE_W, bottom, g);
}
function starField(c, seed, count, maxY, colour = '#ffeec2') {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * PICTURE_W, y = rand() * maxY, r = 0.7 + rand() * 1.7;
    c.globalAlpha = 0.35 + rand() * 0.65;
    circle(c, x, y, r, colour);
    if (r > 1.9) {
      line(c, x - 5, y, x + 5, y, colour, 1);
      line(c, x, y - 5, x, y + 5, colour, 1);
    }
  }
  c.globalAlpha = 1;
}
function cloud(c, x, y, scale, colour) {
  c.globalAlpha = 0.85;
  ellipse(c, x, y, 46 * scale, 15 * scale, colour);
  ellipse(c, x - 30 * scale, y + 5 * scale, 32 * scale, 12 * scale, colour);
  ellipse(c, x + 32 * scale, y + 5 * scale, 34 * scale, 12 * scale, colour);
  ellipse(c, x + 2 * scale, y - 10 * scale, 28 * scale, 14 * scale, colour);
  c.globalAlpha = 1;
}
function gull(c, x, y, s, colour) {
  c.beginPath();
  c.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = colour; c.lineWidth = 2; c.stroke();
}
function glowLantern(c, x, y, r, colour) {
  const g = c.createRadialGradient(x, y, 1, x, y, r * 2.6);
  g.addColorStop(0, colour); g.addColorStop(0.35, colour + '55'); g.addColorStop(1, colour + '00');
  circle(c, x, y, r * 2.6, g);
  ellipse(c, x, y, r * 0.78, r, colour);
  line(c, x - r * 0.55, y - r * 0.8, x - r * 0.55, y + r * 0.8, '#00000033', 1.4);
  line(c, x + r * 0.55, y - r * 0.8, x + r * 0.55, y + r * 0.8, '#00000033', 1.4);
  rect(c, x - r * 0.4, y - r - 3, r * 0.8, 4, '#3a2410');
  rect(c, x - r * 0.4, y + r, r * 0.8, 4, '#3a2410');
}
function stringLights(c, x1, y1, cx, cy, x2, y2, count, palette, specialIndex = -1, specialColour = null) {
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2);
  c.strokeStyle = '#1c1026'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    line(c, x, y, x, y + 7, '#1c1026', 1.6);
    const colour = i === specialIndex && specialColour ? specialColour : palette[i % palette.length];
    glowLantern(c, x, y + 16, i === specialIndex ? 11 : 9, colour);
  }
}
function signBoard(c, x, y, w, h, topText, bigText, board = '#5a3a1e', ink = '#ffe9b8') {
  rect(c, x - w / 2 + 8, y + h / 2, 7, 34, '#3a2410');
  rect(c, x + w / 2 - 15, y + h / 2, 7, 34, '#3a2410');
  rrect(c, x - w / 2, y - h / 2, w, h, 7, board);
  c.strokeStyle = ink; c.lineWidth = 2;
  c.beginPath(); c.roundRect(x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 5); c.stroke();
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'bold 15px Georgia, serif';
  c.fillText(topText, x, y - h / 2 + 15);
  c.font = 'bold 27px Georgia, serif';
  c.fillText(bigText, x, y + 13);
}
function sittingCat(c, x, y, colour = '#191022') {
  ellipse(c, x, y + 12, 17, 19, colour);
  circle(c, x, y - 12, 12.5, colour);
  poly(c, [[x - 11, y - 18], [x - 9, y - 31], [x - 2, y - 21]], colour);
  poly(c, [[x + 11, y - 18], [x + 9, y - 31], [x + 2, y - 21]], colour);
  c.beginPath(); c.arc(x + 20, y + 20, 13, Math.PI * 0.9, Math.PI * 1.9);
  c.strokeStyle = colour; c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
  circle(c, x - 4.5, y - 13, 1.9, '#ffd76e');
  circle(c, x + 4.5, y - 13, 1.9, '#ffd76e');
  line(c, x - 8, y + 30, x + 8, y + 30, colour, 5);
}
function pineTree(c, x, baseY, h, colour = '#173d2e', trunk = '#4a2e18') {
  rect(c, x - 4, baseY - h * 0.18, 8, h * 0.18, trunk);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const w = h * (0.52 - i * 0.1), top = baseY - h + i * h * 0.19;
    poly(c, [[x - w / 2, top + h * 0.3], [x, top], [x + w / 2, top + h * 0.3]], colour);
  }
}
function litWindow(c, x, y, w, h, lit, frame = '#2c1a12') {
  rect(c, x - 2, y - 2, w + 4, h + 4, frame);
  rect(c, x, y, w, h, lit ? '#ffca55' : '#241a33');
  if (lit) {
    const g = c.createRadialGradient(x + w / 2, y + h / 2, 1, x + w / 2, y + h / 2, w * 1.5);
    g.addColorStop(0, '#ffca5544'); g.addColorStop(1, '#ffca5500');
    circle(c, x + w / 2, y + h / 2, w * 1.5, g);
  }
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 2);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 2);
}

// ---------- Scene 1: Lantern Harbour ----------
function paintHarbour(c, changed) {
  const diff = (id) => changed.has(id);
  skyGradient(c, [[0, '#241243'], [0.42, '#5c2456'], [0.72, '#b84a4e'], [1, '#e8843f']], 356);
  starField(c, 7101, 95, 215);
  // Moon, top right.
  const moonGlow = c.createRadialGradient(514, 74, 8, 514, 74, 74);
  moonGlow.addColorStop(0, '#fff3c455'); moonGlow.addColorStop(1, '#fff3c400');
  circle(c, 514, 74, 74, moonGlow);
  circle(c, 514, 74, 29, '#f7e8b8');
  circle(c, 503, 64, 6, '#e5d09a'); circle(c, 524, 86, 4.5, '#e5d09a'); circle(c, 518, 58, 3.4, '#e5d09a');
  if (diff('moon')) circle(c, 532, 64, 25, '#3d1e52');
  cloud(c, 150, 66, 1, '#3d1e52'); cloud(c, 348, 44, 0.8, '#47235c');
  cloud(c, 430, 118, 0.7, '#5c2a5e'); cloud(c, 96, 128, 0.62, '#47235c');
  gull(c, 262, 92, 1, '#1c1026'); gull(c, 306, 116, 0.75, '#1c1026'); gull(c, 196, 130, 0.6, '#1c1026');
  // Far headlands.
  poly(c, [[0, 356], [0, 286], [86, 252], [168, 300], [238, 356]], '#33204d');
  poly(c, [[600, 356], [600, 272], [516, 240], [452, 302], [404, 356]], '#2c1a44');
  // Lighthouse on its rock.
  poly(c, [[22, 356], [44, 318], [110, 318], [132, 356]], '#241631');
  if (!diff('lamp')) {
    const beam = c.createLinearGradient(76, 148, 330, 196);
    beam.addColorStop(0, '#ffe9a866'); beam.addColorStop(1, '#ffe9a800');
    poly(c, [[82, 140], [336, 176], [336, 224], [82, 158]], beam);
  }
  for (let i = 0; i < 5; i++) {
    const y = 176 + i * 30, w = 40 - i * 1.5;
    rect(c, 76 - w / 2, y, w, 30, i % 2 ? '#c33e4e' : '#f3e3c2');
  }
  rect(c, 52, 164, 48, 12, '#241631');
  rect(c, 60, 132, 32, 32, '#241631');
  circle(c, 76, 148, 11, diff('lamp') ? '#3a3049' : '#ffe27a');
  if (!diff('lamp')) glowLantern(c, 76, 148, 9, '#ffdf7a');
  poly(c, [[56, 132], [76, 112], [96, 132]], '#8e2f42');
  litWindow(c, 69, 214, 14, 18, true); litWindow(c, 69, 274, 14, 18, true);
  rect(c, 66, 322, 20, 34, '#3a2410');
  // Harbour houses along the shore.
  const houses = [
    [126, 252, 62, 104, '#7a3b4f', '#4a2440'], [192, 232, 70, 124, '#8a5a35', '#54331e'],
    [266, 258, 58, 98, '#5e4a7a', '#382a52'], [328, 240, 72, 116, '#96503c', '#5c2c22'],
    [404, 262, 60, 94, '#4f6a6e', '#2e454a'], [468, 238, 68, 118, '#7a4a68', '#4a2c42'],
    [540, 266, 56, 90, '#8a6a35', '#54401e'],
  ];
  const rand = rng(4242);
  for (const [x, y, w, h, wall, roof] of houses) {
    rect(c, x, y, w, h, wall);
    poly(c, [[x - 6, y], [x + w / 2, y - 30], [x + w + 6, y]], roof);
    rect(c, x + w - 18, y - 34, 11, 24, '#3a2a33');
    c.globalAlpha = 0.5;
    circle(c, x + w - 12, y - 44, 7, '#d8c8e8'); circle(c, x + w - 6, y - 58, 10, '#d8c8e8');
    c.globalAlpha = 1;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        const wx = x + 10 + col * (w - 34), wy = y + 14 + row * 32;
        if (wy + 20 < y + h - 24) litWindow(c, wx, wy, 15, 19, rand() > 0.22);
      }
    }
    // Striped awning over the door.
    for (let s = 0; s < 5; s++) {
      poly(c, [[x + 8 + s * 9, y + h - 34], [x + 17 + s * 9, y + h - 34],
               [x + 20 + s * 9, y + h - 20], [x + 11 + s * 9, y + h - 20]],
           s % 2 ? '#f3e3c2' : '#c33e4e');
    }
    rect(c, x + w / 2 - 9, y + h - 30, 18, 30, '#2c1a12');
  }
  // The one window that can go dark, centred on its hit circle.
  litWindow(c, 238 - 10, 292 - 13, 20, 26, !diff('window'));
  // Festoon lanterns across the rooftops; the middle bulb can change.
  stringLights(c, 112, 174, 350, 222, 592, 174, 15,
    ['#ffbf47', '#ff7a59', '#ffd76e', '#ff9d5c'], 7, diff('bulb') ? '#37d6c2' : null);
  stringLights(c, 130, 226, 360, 262, 588, 226, 13,
    ['#ffd76e', '#ff9d5c', '#ffbf47', '#ff7a59']);
  // Water.
  rect(c, 0, 356, PICTURE_W, 116, '#26355e');
  const water = c.createLinearGradient(0, 356, 0, 472);
  water.addColorStop(0, '#8a4a52'); water.addColorStop(0.3, '#3d3468'); water.addColorStop(1, '#1c2a4d');
  rect(c, 0, 356, PICTURE_W, 116, water);
  const ripples = rng(9911);
  for (let i = 0; i < 130; i++) {
    const x = ripples() * PICTURE_W, y = 362 + ripples() * 104, len = 8 + ripples() * 30;
    c.globalAlpha = 0.16 + ripples() * 0.4;
    line(c, x, y, x + len, y, ripples() > 0.55 ? '#ffca7a' : '#8fd8e8', 2);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) {
    c.globalAlpha = 0.5 - i * 0.04;
    line(c, 492 + (i % 3) * 9, 366 + i * 11, 536 - (i % 2) * 8, 366 + i * 11, '#f7e8b8', 3);
  }
  c.globalAlpha = 1;
  // Boats.
  drawBoat(c, 176, 430, 1, diff('sail') ? '#d64550' : '#f7ecd2', '#7a3b2e', true);
  drawBoat(c, 452, 434, 1.12, '#f3e3c2', '#2e5a6e', false);
  if (!diff('pennant')) poly(c, [[452, 340], [452, 358], [482, 349]], '#ffbf47');
  drawBoat(c, 322, 448, 0.72, '#e8dcc0', '#4a3a6e', false);
  // Pier foreground.
  rect(c, 0, 472, PICTURE_W, 68, '#4a2e1e');
  for (let x = 0; x < PICTURE_W; x += 46) line(c, x, 472, x - 12, 540, '#33200f', 3);
  line(c, 0, 472, PICTURE_W, 472, '#6e4a2a', 5);
  line(c, 0, 506, PICTURE_W, 506, '#3a2412', 3);
  for (const px of [28, 210, 392, 566]) {
    rect(c, px, 448, 10, 42, '#33200f');
    circle(c, px + 5, 448, 7, '#54331e');
  }
  line(c, 33, 456, 215, 466, '#c8a878', 2.5);
  line(c, 215, 466, 397, 456, '#c8a878', 2.5);
  line(c, 397, 456, 571, 466, '#c8a878', 2.5);
  // Crates and barrels.
  for (const [x, y, s] of [[196, 492, 40], [238, 500, 32], [216, 460, 34]]) {
    rect(c, x, y, s, s, '#8a5f36');
    c.strokeStyle = '#5c3d1e'; c.lineWidth = 3; c.strokeRect(x, y, s, s);
    line(c, x, y, x + s, y + s, '#5c3d1e', 2.5); line(c, x + s, y, x, y + s, '#5c3d1e', 2.5);
  }
  for (const x of [312, 344]) {
    rrect(c, x, 486, 28, 46, 9, '#6e4a6e');
    line(c, x, 498, x + 28, 498, '#3a2a44', 3); line(c, x, 520, x + 28, 520, '#3a2a44', 3);
  }
  // Two fisher silhouettes with a rod.
  for (const [x, coat] of [[404, '#23304d'], [428, '#4d2333']]) {
    circle(c, x, 478, 8, '#e8b88a');
    poly(c, [[x - 10, 486], [x + 10, 486], [x + 13, 530], [x - 13, 530]], coat);
    rect(c, x - 11, 470, 22, 5, '#33200f');
  }
  line(c, 414, 496, 478, 448, '#1c1026', 2.5);
  line(c, 478, 448, 478, 478, '#e8dcc0', 1.2);
  // Lantern poles at the pier ends.
  for (const x of [46, 560]) {
    rect(c, x - 3, 396, 6, 96, '#241631');
    glowLantern(c, x, 412, 15, '#ffbf47');
  }
  if (!diff('cat')) sittingCat(c, 118, 494);
  signBoard(c, 478, 478, 112, 56, 'FRESH FISH', diff('sign') ? '9 COINS' : '5 COINS');
}
function drawBoat(c, x, waterY, s, sailColour, hullColour, striped) {
  const mastTop = waterY - 88 * s;
  c.globalAlpha = 0.35;
  ellipse(c, x, waterY + 16 * s, 52 * s, 8 * s, '#0e1830');
  c.globalAlpha = 1;
  poly(c, [[x, mastTop], [x, waterY - 8 * s], [x + 48 * s, waterY - 8 * s]], sailColour);
  if (striped) {
    c.save();
    c.beginPath();
    c.moveTo(x, mastTop); c.lineTo(x, waterY - 8 * s); c.lineTo(x + 48 * s, waterY - 8 * s);
    c.closePath(); c.clip();
    for (let i = 0; i < 4; i++) rect(c, x, mastTop + 16 * s + i * 20 * s, 52 * s, 8 * s, '#00000022');
    c.restore();
  }
  poly(c, [[x - 4 * s, mastTop + 14 * s], [x - 4 * s, waterY - 8 * s], [x - 38 * s, waterY - 8 * s]], '#e8dcc0');
  line(c, x, mastTop - 6 * s, x, waterY, '#33200f', 4 * s);
  poly(c, [[x - 54 * s, waterY], [x + 58 * s, waterY], [x + 40 * s, waterY + 20 * s], [x - 36 * s, waterY + 20 * s]], hullColour);
  rect(c, x - 54 * s, waterY - 5 * s, 112 * s, 7 * s, '#33200f');
  glowLantern(c, x + 34 * s, waterY - 18 * s, 7 * s, '#ffbf47');
  circle(c, x - 18 * s, waterY - 16 * s, 7 * s, '#e8b88a');
  poly(c, [[x - 26 * s, waterY - 9 * s], [x - 10 * s, waterY - 9 * s], [x - 8 * s, waterY + 2], [x - 28 * s, waterY + 2]], '#23304d');
}

// ---------- Scene 2: Paper Tea Garden ----------
function blossomCluster(c, x, y, r, colour, seed) {
  const rand = rng(seed);
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2, d = rand() * r;
    circle(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.72,
      7 + rand() * 11, colour);
  }
  for (let i = 0; i < 16; i++) {
    const a = rand() * Math.PI * 2, d = rand() * r * 0.85;
    circle(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 3.2, '#fff0f4');
  }
}
function tulip(c, x, y, colour) {
  line(c, x, y, x, y - 24, '#2e7a3e', 3);
  poly(c, [[x, y - 6], [x - 13, y - 16], [x - 2, y - 20]], '#3e9a4e');
  poly(c, [[x - 8, y - 38], [x - 3, y - 27], [x, y - 40], [x + 3, y - 27],
           [x + 8, y - 38], [x + 7, y - 22], [x - 7, y - 22]], colour);
}
function koiFish(c, x, y, colour, flip = 1) {
  c.save(); c.translate(x, y); c.scale(flip, 1);
  ellipse(c, 0, 0, 26, 10, colour);
  poly(c, [[-24, 0], [-40, -11], [-38, 0], [-40, 11]], colour);
  circle(c, 8, -3, 5, '#ffffff88'); circle(c, -6, 3, 4, '#ffffff88');
  circle(c, 18, -3, 2.2, '#1c1026');
  c.restore();
}
function butterfly(c, x, y, colour) {
  ellipse(c, x - 10, y - 6, 11, 7, colour);
  ellipse(c, x + 10, y - 6, 11, 7, colour);
  ellipse(c, x - 8, y + 6, 8, 5.5, colour);
  ellipse(c, x + 8, y + 6, 8, 5.5, colour);
  ellipse(c, x, y, 3, 10, '#2c1a33');
  line(c, x, y - 9, x - 7, y - 17, '#2c1a33', 1.6);
  line(c, x, y - 9, x + 7, y - 17, '#2c1a33', 1.6);
  circle(c, x - 10, y - 6, 2.6, '#fff7e6'); circle(c, x + 10, y - 6, 2.6, '#fff7e6');
}
function paintGarden(c, changed) {
  const diff = (id) => changed.has(id);
  skyGradient(c, [[0, '#8fd8e8'], [0.5, '#cdeecf'], [1, '#fdf3cf']], 340);
  rect(c, 0, 330, PICTURE_W, PICTURE_H - 330, '#57995a');
  // Sun with rays that can vanish.
  const sunGlow = c.createRadialGradient(84, 76, 6, 84, 76, 86);
  sunGlow.addColorStop(0, '#fff3a866'); sunGlow.addColorStop(1, '#fff3a800');
  circle(c, 84, 76, 86, sunGlow);
  if (!diff('sun')) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(c, 84 + Math.cos(a) * 36, 76 + Math.sin(a) * 36,
        84 + Math.cos(a) * 50, 76 + Math.sin(a) * 50, '#f5a623', 5);
    }
  }
  circle(c, 84, 76, 30, '#ffd94d');
  circle(c, 74, 70, 3.4, '#b87700'); circle(c, 94, 70, 3.4, '#b87700');
  c.beginPath(); c.arc(84, 80, 11, Math.PI * 0.15, Math.PI * 0.85);
  c.strokeStyle = '#b87700'; c.lineWidth = 3; c.stroke();
  cloud(c, 268, 62, 0.95, '#ffffff'); cloud(c, 478, 48, 0.75, '#ffffff');
  cloud(c, 392, 112, 0.6, '#f4fbff');
  gull(c, 196, 118, 0.9, '#4a6a7a'); gull(c, 238, 140, 0.65, '#4a6a7a');
  // Rolling hills and distant pagoda silhouette.
  poly(c, [[0, 330], [0, 238], [130, 196], [286, 252], [420, 214], [600, 268], [600, 330]], '#7ab86e');
  poly(c, [[0, 356], [0, 292], [180, 256], [360, 300], [520, 272], [600, 300], [600, 356]], '#57995a');
  for (let tier = 0; tier < 3; tier++) {
    const w = 54 - tier * 12, y = 252 - tier * 30;
    rect(c, 540 - w / 2 + 12, y - 20, w - 24, 22, '#8a4a3e');
    poly(c, [[540 - w / 2, y - 18], [552, y - 36], [540 + w / 2 + 24, y - 18]], '#4a3a5e');
  }
  line(c, 552, 140, 552, 122, '#4a3a5e', 3); circle(c, 552, 118, 4, '#f5a623');
  // Bamboo grove, left.
  const bamboo = rng(3131);
  for (let i = 0; i < 9; i++) {
    const x = 16 + i * 13, top = 150 + bamboo() * 60;
    rect(c, x, top, 7, 420 - top, i % 2 ? '#4e9a52' : '#63b368');
    for (let y = top + 34; y < 416; y += 42) line(c, x, y, x + 7, y, '#2e6a34', 3);
    for (let leaf = 0; leaf < 4; leaf++) {
      const ly = top + 12 + leaf * 26;
      poly(c, [[x + 4, ly], [x + 30, ly - 12], [x + 6, ly + 7]], '#57a85e');
    }
  }
  // Tea house, centre left.
  rect(c, 168, 262, 176, 122, '#f7ecd2');
  for (let x = 184; x < 344; x += 28) line(c, x, 262, x, 384, '#c8a878', 3);
  line(c, 168, 302, 344, 302, '#c8a878', 3); line(c, 168, 344, 344, 344, '#c8a878', 3);
  poly(c, [[146, 266], [256, 196], [366, 266], [330, 266], [256, 224], [182, 266]], '#5e4a6e');
  line(c, 146, 266, 366, 266, '#3d2c4a', 6);
  circle(c, 256, 196, 8, '#f5a623');
  // Curtained window whose curtain can change colour.
  rect(c, 222, 224, 56, 56, '#6e4a2a');
  rect(c, 227, 229, 46, 46, '#fff7e0');
  poly(c, [[227, 229], [250, 229], [244, 275], [227, 275]],
    diff('curtain') ? '#37a6a0' : '#d64550');
  poly(c, [[273, 229], [250, 229], [256, 275], [273, 275]],
    diff('curtain') ? '#2e8a86' : '#b83a46');
  rect(c, 186, 316, 44, 68, '#6e4a2a');
  circle(c, 222, 352, 4, '#f5a623');
  litWindow(c, 282, 318, 34, 40, true, '#6e4a2a');
  rect(c, 160, 384, 192, 12, '#8a6a45');
  // Hanging lanterns under the eaves; the middle one can change.
  line(c, 176, 272, 176, 288, '#3d2c4a', 2); glowLantern(c, 176, 302, 13, '#ff7a59');
  line(c, 336, 272, 336, 288, '#3d2c4a', 2);
  glowLantern(c, 336, 302, 14, diff('lantern') ? '#7a5fd0' : '#ffbf47');
  // Cherry tree, right.
  c.beginPath(); c.moveTo(474, 402);
  c.quadraticCurveTo(458, 316, 478, 248);
  c.strokeStyle = '#5c3d2a'; c.lineWidth = 17; c.lineCap = 'round'; c.stroke();
  line(c, 472, 292, 404, 226, '#5c3d2a', 10);
  line(c, 476, 272, 548, 214, '#5c3d2a', 9);
  line(c, 478, 248, 470, 182, '#5c3d2a', 8);
  blossomCluster(c, 404, 208, 52, '#f2a7c3', 101);
  blossomCluster(c, 548, 196, 48, '#f6b8d0', 202);
  blossomCluster(c, 478, 160, 58, '#f2a7c3', 303);
  blossomCluster(c, 470, 130, 40, diff('blossom') ? '#ffffff' : '#f78fb8', 404);
  const petals = rng(777);
  for (let i = 0; i < 34; i++) {
    ellipse(c, 380 + petals() * 210, 220 + petals() * 180, 4.5, 3, '#fbd3e2');
  }
  // Garden ground, path and flower beds.
  rect(c, 0, 396, PICTURE_W, 44, '#6ab86a');
  const grass = rng(5150);
  for (let i = 0; i < 110; i++) {
    const x = grass() * PICTURE_W, y = 400 + grass() * 36;
    line(c, x, y, x + 3, y - 8, grass() > 0.5 ? '#4e9a52' : '#83cc7d', 2);
  }
  for (const [x, y, r] of [[250, 424, 26], [302, 432, 30], [356, 424, 25]]) {
    ellipse(c, x, y, r, 10, '#cfc4ae');
    ellipse(c, x, y - 2, r - 6, 7, '#e2d8c2');
  }
  const tulipColours = ['#e84a6e', '#f5a623', '#9a5fd0', '#e84a6e', '#f5d13d', '#e84a6e'];
  tulipColours.forEach((colour, i) => tulip(c, 452 + i * 27, 424, colour));
  tulip(c, 540, 424, diff('tulip') ? '#37a6d6' : '#e84a6e');
  for (let i = 0; i < 6; i++) tulip(c, 128 + i * 24, 430, tulipColours[i]);
  // Parasol over a tea table; its colour can change.
  line(c, 148, 362, 148, 428, '#6e4a2a', 5);
  const parasol = diff('umbrella') ? '#1f9a94' : '#d64550';
  c.beginPath(); c.arc(148, 366, 62, Math.PI, 0); c.closePath();
  c.fillStyle = parasol; c.fill();
  for (let i = 0; i <= 4; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    line(c, 148, 366, 148 + Math.cos(a) * 62, 366 + Math.sin(a) * 62, '#ffffff55', 3);
  }
  circle(c, 148, 300, 5, '#f5a623');
  ellipse(c, 148, 428, 34, 8, '#8a6a45');
  rect(c, 144, 428, 8, 16, '#6e4a2a');
  rrect(c, 126, 414, 16, 12, 3, '#ffffff'); rrect(c, 156, 414, 16, 12, 3, '#ffffff');
  circle(c, 148, 410, 9, '#4a6a8a');
  // Stone lantern whose flame can go out.
  rect(c, 84, 438, 16, 30, '#9a958c');
  rect(c, 76, 402, 32, 34, '#b0aa9e');
  rrect(c, 83, 409, 18, 20, 3, diff('stoneLamp') ? '#4a4640' : '#ffca55');
  if (!diff('stoneLamp')) glowLantern(c, 92, 418, 8, '#ffca55');
  poly(c, [[70, 404], [92, 384], [114, 404]], '#8a857c');
  circle(c, 92, 380, 5, '#8a857c');
  rect(c, 74, 468, 36, 9, '#8a857c');
  // Butterflies.
  if (!diff('butterfly')) butterfly(c, 362, 176, '#f59b23');
  butterfly(c, 140, 196, '#7a5fd0');
  butterfly(c, 428, 300, '#37a6d6');
  signBoard(c, 522, 298, 104, 54, 'TEA GARDEN', diff('teaSign') ? '8 CUPS' : '3 CUPS',
    '#6e4a2a', '#fff3cf');
  // Pond with bridge, lilies and koi.
  const pond = c.createLinearGradient(0, 440, 0, 540);
  pond.addColorStop(0, '#5ec8c0'); pond.addColorStop(1, '#2e7a9a');
  rect(c, 0, 440, PICTURE_W, 100, pond);
  const pondRipples = rng(2468);
  for (let i = 0; i < 70; i++) {
    const x = pondRipples() * PICTURE_W, y = 448 + pondRipples() * 84;
    c.globalAlpha = 0.2 + pondRipples() * 0.35;
    line(c, x, y, x + 12 + pondRipples() * 26, y, '#dff7f2', 2);
  }
  c.globalAlpha = 1;
  c.beginPath(); c.arc(300, 512, 118, Math.PI * 1.12, Math.PI * 1.88);
  c.strokeStyle = '#b84a3e'; c.lineWidth = 15; c.stroke();
  c.beginPath(); c.arc(300, 512, 118, Math.PI * 1.12, Math.PI * 1.88);
  c.strokeStyle = '#8e362c'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.16 + i * 0.115);
    const x = 300 + Math.cos(a) * 118, y = 512 + Math.sin(a) * 118;
    line(c, x, y, x, y - 24, '#8e362c', 5);
    circle(c, x, y - 27, 5, '#d64550');
  }
  for (const [x, y, r] of [[96, 492, 24], [150, 516, 18], [512, 500, 26], [556, 472, 17]]) {
    c.beginPath(); c.arc(x, y, r, 0.5, Math.PI * 2 - 0.4);
    c.lineTo(x, y); c.closePath(); c.fillStyle = '#3e9a5e'; c.fill();
    circle(c, x + r * 0.3, y - 5, 6, '#f78fb8');
    circle(c, x + r * 0.3, y - 5, 2.6, '#ffd94d');
  }
  koiFish(c, 210, 496, '#f07f13', 1);
  koiFish(c, 300, 522, '#ffffff', -1);
  if (!diff('koi')) koiFish(c, 420, 464, '#e84a6e', 1);
  koiFish(c, 500, 526, '#f5a623', -1);
}

// ---------- Scene 3: Moon Observatory ----------
function paintObservatory(c, changed) {
  const diff = (id) => changed.has(id);
  skyGradient(c, [[0, '#0d1233'], [0.55, '#1d2452'], [1, '#3d2a63']], 400);
  starField(c, 2024, 170, 330);
  // Aurora ribbons.
  for (const [offset, colour] of [[0, '#37d6a055'], [26, '#37a6d644'], [52, '#9a5fd033']]) {
    c.beginPath();
    c.moveTo(-20, 128 + offset);
    c.bezierCurveTo(150, 62 + offset, 330, 168 + offset, 620, 84 + offset);
    c.lineTo(620, 128 + offset);
    c.bezierCurveTo(330, 208 + offset, 150, 104 + offset, -20, 170 + offset);
    c.closePath(); c.fillStyle = colour; c.fill();
  }
  // Ringed planet whose ring can vanish.
  const planetGlow = c.createRadialGradient(96, 92, 6, 96, 92, 78);
  planetGlow.addColorStop(0, '#c8a8ff44'); planetGlow.addColorStop(1, '#c8a8ff00');
  circle(c, 96, 92, 78, planetGlow);
  circle(c, 96, 92, 30, '#c98fd0');
  c.save();
  c.beginPath(); c.arc(96, 92, 30, 0, Math.PI * 2); c.clip();
  rect(c, 62, 76, 70, 9, '#a86ab0'); rect(c, 62, 94, 70, 8, '#e0b0dc');
  rect(c, 62, 108, 70, 7, '#a86ab0');
  c.restore();
  if (!diff('planet')) {
    c.beginPath(); c.ellipse(96, 98, 56, 14, -0.22, 0, Math.PI * 2);
    c.strokeStyle = '#f2d492'; c.lineWidth = 7; c.stroke();
    c.beginPath(); c.ellipse(96, 98, 56, 14, -0.22, Math.PI * 0.05, Math.PI * 0.95);
    c.strokeStyle = '#fff0c0'; c.lineWidth = 3; c.stroke();
  }
  circle(c, 168, 56, 9, '#9ad8e8'); circle(c, 40, 168, 6, '#f2b8c8');
  // Comet that can streak away.
  if (!diff('comet')) {
    const tail = c.createLinearGradient(436, 68, 548, 30);
    tail.addColorStop(0, '#dff7ffcc'); tail.addColorStop(1, '#dff7ff00');
    poly(c, [[436, 60], [552, 22], [556, 40], [442, 78]], tail);
    circle(c, 436, 68, 11, '#eafcff');
    circle(c, 436, 68, 19, '#9ad8e855');
  }
  // Constellation; one star can fade.
  const constellation = [[248, 78], [276, 96], [300, 108], [330, 92], [356, 118], [388, 104]];
  for (let i = 0; i < constellation.length - 1; i++) {
    c.globalAlpha = 0.55;
    line(c, constellation[i][0], constellation[i][1],
      constellation[i + 1][0], constellation[i + 1][1], '#9ad8e8', 1.6);
    c.globalAlpha = 1;
  }
  constellation.forEach(([x, y], i) => {
    if (i === 2 && diff('star')) return;
    circle(c, x, y, i === 2 ? 6 : 4.4, '#fff3c4');
    line(c, x - 9, y, x + 9, y, '#fff3c488', 1.6);
    line(c, x, y - 9, x, y + 9, '#fff3c488', 1.6);
  });
  cloud(c, 520, 150, 0.8, '#232a55'); cloud(c, 190, 150, 0.65, '#1d2452');
  // Snowy hill.
  poly(c, [[0, 540], [0, 402], [150, 356], [330, 384], [480, 352], [600, 392], [600, 540]], '#2c3a63');
  poly(c, [[0, 540], [0, 448], [190, 410], [390, 438], [600, 424], [600, 540]], '#dfe9f7');
  const sparkles = rng(6060);
  for (let i = 0; i < 90; i++) {
    circle(c, sparkles() * PICTURE_W, 420 + sparkles() * 112, 1.6, '#ffffff');
  }
  // Pine forest fringe.
  for (const [x, h] of [[26, 118], [58, 92], [548, 128], [578, 98], [516, 84]]) {
    pineTree(c, x, 452, h, '#16382c');
    poly(c, [[x - h * 0.16, 452 - h + h * 0.16], [x, 452 - h], [x + h * 0.16, 452 - h + h * 0.16]], '#e8f2fc');
  }
  if (!diff('pine')) {
    pineTree(c, 542, 420, 96, '#1d4a38');
    poly(c, [[542 - 15, 339], [542, 324], [542 + 15, 339]], '#e8f2fc');
  }
  // Observatory dome; slit can close, flag can vanish.
  rect(c, 138, 322, 148, 96, '#8a7a9e');
  for (let x = 152; x < 282; x += 26) line(c, x, 322, x, 418, '#6e5f82', 3);
  rect(c, 138, 322, 148, 12, '#5e4f72');
  c.beginPath(); c.arc(212, 322, 76, Math.PI, 0); c.closePath();
  c.fillStyle = '#b8c4dc'; c.fill();
  c.beginPath(); c.arc(212, 322, 76, Math.PI, 0);
  c.strokeStyle = '#7a8aae'; c.lineWidth = 4; c.stroke();
  for (const a of [0.35, 0.7, 1.05, 1.4]) {
    line(c, 212, 322, 212 + Math.cos(Math.PI + a) * 76, 322 + Math.sin(Math.PI + a) * 76, '#93a5c4', 2.5);
  }
  if (!diff('domeSlit')) {
    poly(c, [[198, 322], [204, 252], [226, 252], [230, 322]], '#141c3d');
    line(c, 215, 268, 248, 224, '#f2d492', 11);
    line(c, 248, 224, 258, 214, '#f2d492', 15);
    circle(c, 262, 210, 7, '#9ad8e8');
  } else {
    poly(c, [[198, 322], [204, 252], [226, 252], [230, 322]], '#a8b6d2');
    line(c, 214, 254, 216, 322, '#7a8aae', 3);
  }
  line(c, 212, 246, 212, 196, '#5e4f72', 4);
  if (!diff('domeFlag')) poly(c, [[212, 196], [212, 216], [244, 206]], '#d64550');
  circle(c, 212, 194, 5, '#f2d492');
  litWindow(c, 160, 352, 26, 34, true, '#4a3d5e');
  litWindow(c, 238, 352, 26, 34, true, '#4a3d5e');
  rect(c, 198, 372, 28, 46, '#4a2e1e');
  circle(c, 220, 396, 3.6, '#f2d492');
  // Tripod telescope whose tube can turn gold.
  const tube = diff('scope') ? '#f5b81f' : '#7a9ac8';
  line(c, 392, 326, 356, 408, '#3d2c4a', 7);
  line(c, 392, 326, 428, 408, '#3d2c4a', 7);
  line(c, 392, 326, 392, 410, '#3d2c4a', 6);
  c.save(); c.translate(392, 302); c.rotate(-0.62);
  rrect(c, -58, -15, 116, 30, 13, tube);
  rect(c, 40, -19, 22, 38, '#2c3a63');
  circle(c, 62, 0, 13, '#9ad8e8');
  rect(c, -70, -8, 14, 16, '#2c3a63');
  rect(c, -20, -23, 34, 9, tube);
  c.restore();
  circle(c, 392, 326, 11, '#5e4f72');
  // Cabin whose window can go dark.
  rect(c, 72, 368, 104, 66, '#6e4a2a');
  for (let y = 380; y < 432; y += 13) line(c, 72, y, 176, y, '#54361c', 3);
  poly(c, [[58, 372], [124, 322], [190, 372]], '#4a2e1e');
  poly(c, [[58, 372], [124, 322], [190, 372], [176, 372], [124, 336], [72, 372]], '#e8f2fc');
  rect(c, 150, 330, 14, 26, '#5c4a42');
  c.globalAlpha = 0.55;
  circle(c, 160, 316, 8, '#cfd8ec'); circle(c, 170, 298, 11, '#cfd8ec'); circle(c, 184, 278, 14, '#cfd8ec');
  c.globalAlpha = 1;
  litWindow(c, 108, 368, 28, 28, !diff('cabinWin'), '#3a2410');
  rect(c, 146, 392, 22, 42, '#3a2410');
  // Owl on a branch that can fly off.
  line(c, 452, 238, 556, 214, '#3a2a1e', 9);
  line(c, 508, 226, 540, 192, '#3a2a1e', 6);
  for (const [x, y] of [[470, 228], [528, 216], [552, 208]]) {
    poly(c, [[x - 12, y + 4], [x, y - 16], [x + 12, y + 4]], '#1d4a38');
  }
  if (!diff('owl')) {
    ellipse(c, 502, 208, 17, 21, '#8a6a45');
    ellipse(c, 502, 214, 11, 14, '#e8d8b8');
    circle(c, 495, 196, 7.5, '#f7ecd2'); circle(c, 509, 196, 7.5, '#f7ecd2');
    circle(c, 495, 196, 3.4, '#1c1026'); circle(c, 509, 196, 3.4, '#1c1026');
    poly(c, [[498, 202], [506, 202], [502, 208]], '#f5a623');
    poly(c, [[488, 186], [492, 176], [497, 185]], '#6e5232');
    poly(c, [[516, 186], [512, 176], [507, 185]], '#6e5232');
    line(c, 494, 228, 494, 234, '#f5a623', 3); line(c, 510, 228, 510, 234, '#f5a623', 3);
  }
  // Path of lanterns down the snow; one can change colour.
  const pathLamps = [[150, 452], [188, 472], [232, 488], [356, 492], [404, 478]];
  for (const [x, y] of pathLamps) {
    line(c, x, y + 22, x, y + 4, '#3d2c4a', 4);
    const special = x === 188;
    glowLantern(c, x, y, 11, special && diff('pathLamp') ? '#ff5f8f' : '#ffbf47');
  }
  ellipse(c, 300, 508, 130, 17, '#cddcf2');
  // Snowman whose scarf can change.
  circle(c, 454, 486, 27, '#f4f9ff');
  circle(c, 454, 440, 19, '#f4f9ff');
  circle(c, 447, 436, 2.6, '#1c1026'); circle(c, 461, 436, 2.6, '#1c1026');
  poly(c, [[454, 440], [476, 445], [454, 448]], '#f07f13');
  c.beginPath(); c.arc(454, 446, 9, Math.PI * 0.15, Math.PI * 0.85);
  c.strokeStyle = '#5e6a82'; c.lineWidth = 2.4; c.stroke();
  const scarf = diff('snowman') ? '#37a6d6' : '#d64550';
  rrect(c, 434, 454, 40, 11, 5, scarf);
  rrect(c, 462, 462, 12, 30, 5, scarf);
  line(c, 462, 486, 474, 486, '#ffffff88', 3);
  circle(c, 454, 478, 3.4, '#1c1026'); circle(c, 454, 494, 3.4, '#1c1026');
  line(c, 430, 478, 402, 456, '#5c3d2a', 5);
  line(c, 478, 478, 506, 452, '#5c3d2a', 5);
  rect(c, 436, 416, 36, 7, '#241631');
  rect(c, 442, 394, 24, 24, '#241631');
  rect(c, 442, 412, 24, 6, scarf);
  signBoard(c, 300, 454, 118, 56, 'OBSERVATORY', diff('openSign') ? 'OPEN 1' : 'OPEN 7',
    '#2c3a63', '#dff0ff');
  sittingCat(c, 92, 486, '#232a44');
}

const PAINTERS = {
  harbour: paintHarbour,
  garden: paintGarden,
  observatory: paintObservatory,
};

export function paintScene(ctx, sceneId, changedIds) {
  ctx.clearRect(0, 0, PICTURE_W, PICTURE_H);
  const painter = PAINTERS[sceneId] || paintHarbour;
  painter(ctx, new Set(changedIds || []));
}
