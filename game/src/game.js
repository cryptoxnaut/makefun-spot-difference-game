// Lantern Twins: game state, rendering, input and screens.
// Two panels show the same procedural picture; the right twin carries the
// planted differences from scenes.js. Mark a change on either panel.
import { SCENES, PICTURE_W, PICTURE_H, totalDifferences } from './scenes.js';
import { paintScene } from './paint.js';
import {
  playClick, playFound, playWrong, playHint, playWin, playStart,
  setMuted, isMuted,
} from './audio.js';

const $ = (id) => document.getElementById(id);
const panelCanvases = [$('panelL'), $('panelR')];
const panelCtx = panelCanvases.map((cv) => cv.getContext('2d'));
const baseCanvases = [document.createElement('canvas'), document.createElement('canvas')];
for (const cv of baseCanvases) { cv.width = PICTURE_W; cv.height = PICTURE_H; }

const state = {
  sceneIndex: 0,
  mode: 'start', // start | play | pause | help | win | final
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  startedAt: 0,
  elapsedBeforePause: 0,
  penaltySeconds: 0,
  hintPulse: null, // {diff, until}
  wrongMarks: [], // {panel, x, y, until}
  particles: [],
  cursor: { panel: 1, x: 300, y: 270, visible: false },
  stars: [0, 0, 0],
  sceneScores: [0, 0, 0],
  totalScore: 0,
  shotMode: false,
};

function scene() { return SCENES[state.sceneIndex]; }
function remain() { return scene().differences.length - state.found.size; }
function elapsedSeconds(now = performance.now()) {
  let base = state.elapsedBeforePause;
  if (state.mode === 'play') base += (now - state.startedAt) / 1000;
  return base + state.penaltySeconds;
}
function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function paintBases() {
  paintScene(baseCanvases[0].getContext('2d'), scene().id, []);
  paintScene(baseCanvases[1].getContext('2d'), scene().id,
    scene().differences.map((d) => d.id));
}

function buildSceneTabs() {
  const nav = $('sceneTabs');
  nav.innerHTML = '';
  SCENES.forEach((s, i) => {
    const btn = document.createElement('button');
    const stars = state.stars[i] ? ` <span class="stars">${'★'.repeat(state.stars[i])}</span>` : '';
    btn.innerHTML = `${s.icon} ${i + 1}. ${s.name} · ${s.differences.length}${stars}`;
    btn.className = i === state.sceneIndex ? 'on' : '';
    btn.addEventListener('click', () => { playClick(); startScene(i); });
    nav.appendChild(btn);
  });
}

function buildPips() {
  const wrap = $('pips');
  wrap.innerHTML = '';
  scene().differences.forEach((d) => {
    const pip = document.createElement('span');
    pip.className = 'pip' + (state.found.has(d.id) ? ' on' : '');
    pip.textContent = '✓';
    wrap.appendChild(pip);
  });
}

let toastTimer = 0;
function toast(message, ms = 2400) {
  const el = $('toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

function refreshHud() {
  $('remainNum').textContent = String(remain());
  $('foundText').textContent = `Found ${state.found.size} / ${scene().differences.length}`;
  $('sceneName').textContent = `${scene().icon} ${scene().name}`;
  $('scoreText').textContent = String(state.score);
  $('mistakeText').textContent = `✕ ${state.mistakes}`;
  $('hintCount').textContent = String(state.hintsLeft);
  $('hintBtn').disabled = state.hintsLeft <= 0 || state.mode !== 'play';
  $('streakText').textContent = state.streak >= 3 ? `🔥 streak ×${state.streak}` : '';
  buildPips();
}

function startScene(index) {
  state.sceneIndex = index;
  state.mode = 'play';
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = scene().hints;
  state.hintsUsed = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.elapsedBeforePause = 0;
  state.penaltySeconds = 0;
  state.hintPulse = null;
  state.wrongMarks = [];
  state.particles = [];
  state.cursor = { panel: 1, x: 300, y: 270, visible: false };
  state.startedAt = performance.now();
  paintBases();
  buildSceneTabs();
  $('overlay').hidden = true;
  refreshHud();
  toast(`${scene().icon} ${scene().name} — find ${scene().differences.length} differences!`);
}

function starsForRun() {
  if (state.mistakes <= 1 && state.hintsUsed === 0) return 3;
  if (state.mistakes <= 4 && state.hintsUsed <= 1) return 2;
  return 1;
}

function showCard({ art, title, html, stats = [], primary, secondary = null, onPrimary, onSecondary = null, sceneCards = false }) {
  $('cardArt').textContent = art;
  $('cardTitle').innerHTML = title;
  $('cardText').innerHTML = html;
  const statsWrap = $('cardStats');
  statsWrap.innerHTML = '';
  for (const [value, label] of stats) {
    const box = document.createElement('div');
    box.className = 'stat';
    box.innerHTML = `<b>${value}</b><span>${label}</span>`;
    statsWrap.appendChild(box);
  }
  const cards = $('sceneCards');
  cards.innerHTML = '';
  if (sceneCards) {
    SCENES.forEach((s, i) => {
      const card = document.createElement('button');
      card.className = 'sceneCard';
      const done = state.stars[i]
        ? `<span class="done">${'★'.repeat(state.stars[i])}${'☆'.repeat(3 - state.stars[i])}</span>`
        : '<span class="done">☆☆☆</span>';
      card.innerHTML = `<span class="ico">${s.icon}</span><b>${s.name}</b>` +
        `<small>${s.tagline}<br>${s.differences.length} differences · par ${formatTime(s.parSeconds)}</small>${done}`;
      card.addEventListener('click', () => { playStart(); startScene(i); });
      cards.appendChild(card);
    });
  }
  const primaryBtn = $('primaryBtn');
  primaryBtn.textContent = primary;
  primaryBtn.onclick = onPrimary;
  const secondaryBtn = $('secondaryBtn');
  secondaryBtn.hidden = !secondary;
  if (secondary) {
    secondaryBtn.textContent = secondary;
    secondaryBtn.onclick = onSecondary;
  }
  $('overlay').hidden = false;
}

function showStart() {
  state.mode = 'start';
  paintBases();
  buildSceneTabs();
  refreshHud();
  showCard({
    art: '🏮 ◐ 🏮',
    title: 'Lantern Twins',
    html: 'Two pictures look alike — but one twin has been quietly changed. ' +
      `Hunt all <b>${totalDifferences()} differences</b> across three scenes: a lantern harbour, ` +
      'a paper tea garden and a moon observatory. Click <b>either</b> picture to mark a find; ' +
      'a wrong click costs 5 seconds.',
    primary: '▶ Start hunting',
    onPrimary: () => { playStart(); startScene(state.sceneIndex); },
    sceneCards: true,
  });
}

function finishScene() {
  const seconds = elapsedSeconds();
  const timeBonus = Math.max(0, Math.round(scene().parSeconds - seconds)) * 2;
  const noHintBonus = state.hintsUsed === 0 ? 150 : 0;
  state.score += timeBonus + noHintBonus;
  const stars = starsForRun();
  state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex], stars);
  state.sceneScores[state.sceneIndex] = state.score;
  state.totalScore = state.sceneScores.reduce((a, b) => a + b, 0);
  const isLast = state.sceneIndex === SCENES.length - 1;
  state.mode = isLast && state.stars.every((s) => s > 0) ? 'final' : 'win';
  buildSceneTabs();
  refreshHud();
  playWin();
  burst(300, 240, 0, 46);
  burst(300, 240, 1, 46);
  const starLine = `<span class="bigStars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`;
  if (state.mode === 'final') {
    showCard({
      art: '🎆 🏮 🎆',
      title: 'Twin Master!',
      html: `${starLine}<br>Every twin unmasked — all ${totalDifferences()} differences found. ` +
        'The lanterns burn steady again.',
      stats: [
        [String(state.totalScore), 'total score'],
        [state.stars.map((s) => '★'.repeat(s)).join(' '), 'scene stars'],
        [formatTime(seconds), 'final scene time'],
      ],
      primary: '↻ Play again',
      onPrimary: () => { playStart(); startScene(0); },
      secondary: 'Scene map',
      onSecondary: showStart,
    });
    return;
  }
  const next = state.sceneIndex + 1;
  showCard({
    art: scene().icon,
    title: `${scene().name} solved!`,
    html: `${starLine}<br>All ${scene().differences.length} differences found` +
      (timeBonus ? ` · time bonus +${timeBonus}` : '') +
      (noHintBonus ? ' · no-hint bonus +150' : '') + '.',
    stats: [
      [formatTime(seconds), 'time'],
      [String(state.mistakes), 'mistakes'],
      [`×${state.bestStreak}`, 'best streak'],
      [String(state.score), 'score'],
    ],
    primary: next < SCENES.length ? `▶ Next: ${SCENES[next].name}` : '↻ Play again',
    onPrimary: () => { playStart(); startScene(next < SCENES.length ? next : 0); },
    secondary: 'Scene map',
    onSecondary: showStart,
  });
}

function burst(x, y, panel, count = 22) {
  const colours = ['#ffbf47', '#37d6c2', '#ff7a9e', '#fff3c4'];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.6 + Math.random() * 2.4;
    state.particles.push({
      panel, x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.8,
      life: 1,
      colour: colours[i % colours.length],
      r: 2 + Math.random() * 3,
    });
  }
}

function markAt(panel, x, y) {
  if (state.mode !== 'play') return;
  const hit = scene().differences.find((d) => Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit && state.found.has(hit.id)) {
    toast('Already found — keep hunting!');
    playClick();
    return;
  }
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 10;
    state.score += gained;
    if (state.hintPulse && state.hintPulse.diff.id === hit.id) state.hintPulse = null;
    burst(hit.x, hit.y, 0);
    burst(hit.x, hit.y, 1);
    playFound(state.streak);
    refreshHud();
    if (remain() === 0) {
      toast('🎉 Last one found!');
      setTimeout(finishScene, 650);
    } else {
      toast(`✓ ${hit.label} · +${gained} · ${remain()} remain`);
    }
    return;
  }
  state.mistakes += 1;
  state.streak = 0;
  state.penaltySeconds += 5;
  state.score = Math.max(0, state.score - 25);
  state.wrongMarks.push({ panel, x, y, until: performance.now() + 750 });
  const wrap = panel === 0 ? $('wrapL') : $('wrapR');
  wrap.classList.remove('shake');
  void wrap.offsetWidth;
  wrap.classList.add('shake');
  playWrong();
  refreshHud();
  toast('✕ Not there — +5 seconds');
}

function useHint() {
  if (state.mode !== 'play' || state.hintsLeft <= 0) return;
  const unfound = scene().differences.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hintPulse = { diff, until: performance.now() + 3200 };
  playHint();
  refreshHud();
  toast('💡 A lantern glows near a change…');
}

function drawMarker(c, d, now) {
  const pulse = 1 + Math.sin(now / 260) * 0.045;
  const r = (Math.min(d.r, 33) + 3) * pulse;
  c.beginPath(); c.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
  c.strokeStyle = '#ffbf4755'; c.lineWidth = 9; c.stroke();
  c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
  c.strokeStyle = '#ffbf47'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
  c.strokeStyle = '#fff7e6'; c.lineWidth = 1.6; c.stroke();
  const bx = d.x + r * 0.72, by = d.y - r * 0.72;
  c.beginPath(); c.arc(bx, by, 11, 0, Math.PI * 2);
  c.fillStyle = '#f59b23'; c.fill();
  c.strokeStyle = '#fff7e6'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#2b1400';
  c.font = 'bold 13px Georgia, serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('✓', bx, by + 1);
}

function render(now) {
  for (let panel = 0; panel < 2; panel++) {
    const c = panelCtx[panel];
    c.drawImage(baseCanvases[panel], 0, 0);
    for (const d of scene().differences) {
      if (state.found.has(d.id)) drawMarker(c, d, now);
    }
    if (state.hintPulse && now < state.hintPulse.until) {
      const d = state.hintPulse.diff;
      const phase = (now % 900) / 900;
      c.beginPath();
      c.arc(d.x, d.y, d.r + 14 + phase * 34, 0, Math.PI * 2);
      c.strokeStyle = `rgba(55,214,194,${0.95 - phase * 0.8})`;
      c.lineWidth = 4;
      c.setLineDash([10, 8]);
      c.stroke();
      c.setLineDash([]);
      c.beginPath(); c.arc(d.x, d.y, d.r + 12, 0, Math.PI * 2);
      c.strokeStyle = '#37d6c2'; c.lineWidth = 2.5; c.stroke();
    }
    state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
    for (const m of state.wrongMarks) {
      if (m.panel !== panel) continue;
      c.strokeStyle = '#ff4d5e'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(m.x - 15, m.y - 15); c.lineTo(m.x + 15, m.y + 15);
      c.moveTo(m.x + 15, m.y - 15); c.lineTo(m.x - 15, m.y + 15);
      c.stroke();
      c.beginPath(); c.arc(m.x, m.y, 24, 0, Math.PI * 2);
      c.strokeStyle = '#ff4d5e88'; c.lineWidth = 3; c.stroke();
    }
    for (const p of state.particles) {
      if (p.panel !== panel) continue;
      c.globalAlpha = Math.max(0, p.life);
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fillStyle = p.colour; c.fill();
    }
    c.globalAlpha = 1;
    if (state.cursor.visible && state.cursor.panel === panel && state.mode === 'play') {
      const { x, y } = state.cursor;
      c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2);
      c.strokeStyle = '#37d6c2'; c.lineWidth = 3.5; c.stroke();
      c.beginPath(); c.arc(x, y, 30, 0, Math.PI * 2);
      c.strokeStyle = '#ffffff66'; c.lineWidth = 1.6; c.stroke();
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        c.beginPath();
        c.moveTo(x + dx * 30, y + dy * 30);
        c.lineTo(x + dx * 40, y + dy * 40);
        c.strokeStyle = '#37d6c2'; c.lineWidth = 3.5; c.stroke();
      }
      c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2);
      c.fillStyle = '#37d6c2'; c.fill();
    }
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.life -= 0.022;
  }
  const seconds = elapsedSeconds(now);
  const timer = $('timerText');
  timer.textContent = formatTime(seconds);
  timer.style.color = seconds > scene().parSeconds ? '#ff9d7a' : '';
  requestAnimationFrame(render);
}

// ---------- Input: mouse, magnifier lens and keyboard ring ----------
function panelPoint(event, canvas) {
  const box = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) * (PICTURE_W / box.width),
    y: (event.clientY - box.top) * (PICTURE_H / box.height),
  };
}

const lens = $('lens');
const lensCtx = lens.getContext('2d');
function moveLens(event, panel) {
  if (state.mode !== 'play' || state.shotMode) { lens.hidden = true; return; }
  const canvas = panelCanvases[panel];
  const point = panelPoint(event, canvas);
  const stageBox = $('stage').getBoundingClientRect();
  const zoom = 2.15;
  const view = lens.width / zoom;
  lensCtx.clearRect(0, 0, lens.width, lens.height);
  lensCtx.drawImage(canvas,
    point.x - view / 2, point.y - view / 2, view, view,
    0, 0, lens.width, lens.height);
  lensCtx.beginPath(); lensCtx.arc(84, 84, 25, 0, Math.PI * 2);
  lensCtx.strokeStyle = '#37d6c2'; lensCtx.lineWidth = 2.5; lensCtx.stroke();
  lensCtx.beginPath(); lensCtx.arc(84, 84, 3, 0, Math.PI * 2);
  lensCtx.fillStyle = '#37d6c2'; lensCtx.fill();
  lens.style.left = `${event.clientX - stageBox.left - 84}px`;
  lens.style.top = `${event.clientY - stageBox.top - 84}px`;
  lens.hidden = false;
}

panelCanvases.forEach((canvas, panel) => {
  canvas.addEventListener('click', (event) => {
    const point = panelPoint(event, canvas);
    state.cursor = { panel, x: point.x, y: point.y, visible: false };
    markAt(panel, point.x, point.y);
  });
  canvas.addEventListener('mousemove', (event) => moveLens(event, panel));
  canvas.addEventListener('mouseleave', () => { lens.hidden = true; });
});

function pauseGame() {
  if (state.mode !== 'play') return;
  state.elapsedBeforePause = elapsedSeconds() - state.penaltySeconds;
  state.mode = 'pause';
  lens.hidden = true;
  refreshHud();
  showCard({
    art: '⏸ 🏮',
    title: 'Paused',
    html: `${scene().name} waits for you — <b>${remain()} differences</b> still hide in the twin.`,
    stats: [[formatTime(elapsedSeconds()), 'time'], [String(state.score), 'score']],
    primary: '▶ Keep hunting',
    onPrimary: resumeGame,
    secondary: 'Scene map',
    onSecondary: showStart,
  });
}
function resumeGame() {
  state.mode = 'play';
  state.startedAt = performance.now();
  $('overlay').hidden = true;
  refreshHud();
}
function showHelp() {
  const wasPlaying = state.mode === 'play';
  if (wasPlaying) {
    state.elapsedBeforePause = elapsedSeconds() - state.penaltySeconds;
    state.mode = 'help';
  }
  showCard({
    art: '🔍 🏮 🔍',
    title: 'How to hunt',
    html: 'Compare the twins and click a changed detail on <b>either</b> picture. ' +
      'Found changes get a gold ring on both panels. Wrong clicks add 5 seconds and cost 25 points. ' +
      'Hints pulse around a hidden change for 50 points. Hover to magnify.<br><br>' +
      '<b>Keyboard:</b> arrows / WASD move the teal ring (it crosses between panels), ' +
      'Enter or Space marks, H hint, N next scene after a win, M mute, Esc pause.',
    primary: wasPlaying ? '▶ Back to the hunt' : '▶ Start hunting',
    onPrimary: () => {
      if (wasPlaying) resumeGame();
      else { playStart(); startScene(state.sceneIndex); }
    },
    secondary: 'Scene map',
    onSecondary: showStart,
  });
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleMute(); return; }
  if (key === '?') { showHelp(); return; }
  if (key === 'escape') {
    if (state.mode === 'play') pauseGame();
    else if (state.mode === 'pause' || state.mode === 'help') resumeGame();
    return;
  }
  if (state.mode === 'win' || state.mode === 'final') {
    if (key === 'n' || key === 'enter' || key === ' ') $('primaryBtn').click();
    return;
  }
  if (state.mode === 'start') {
    if (key === 'enter' || key === ' ') { playStart(); startScene(state.sceneIndex); }
    if (['1', '2', '3'].includes(key)) startScene(Number(key) - 1);
    return;
  }
  if (state.mode !== 'play') return;
  if (key === 'h') { useHint(); return; }
  const step = event.shiftKey ? 52 : 19;
  const cursor = state.cursor;
  let moved = true;
  if (key === 'arrowleft' || key === 'a') cursor.x -= step;
  else if (key === 'arrowright' || key === 'd') cursor.x += step;
  else if (key === 'arrowup' || key === 'w') cursor.y -= step;
  else if (key === 'arrowdown' || key === 's') cursor.y += step;
  else moved = false;
  if (moved) {
    event.preventDefault();
    cursor.visible = true;
    if (cursor.x < 8 && cursor.panel === 1) { cursor.panel = 0; cursor.x = PICTURE_W - 24; }
    if (cursor.x > PICTURE_W - 8 && cursor.panel === 0) { cursor.panel = 1; cursor.x = 24; }
    cursor.x = Math.max(10, Math.min(PICTURE_W - 10, cursor.x));
    cursor.y = Math.max(10, Math.min(PICTURE_H - 10, cursor.y));
    panelCanvases[cursor.panel].focus({ preventScroll: true });
    return;
  }
  if (key === 'enter' || key === ' ') {
    event.preventDefault();
    cursor.visible = true;
    markAt(cursor.panel, cursor.x, cursor.y);
  }
});

function toggleMute() {
  setMuted(!isMuted());
  $('muteBtn').textContent = isMuted() ? '♪ Muted' : '♪ Sound';
  if (!isMuted()) playClick();
}
$('muteBtn').addEventListener('click', toggleMute);
$('helpBtn').addEventListener('click', showHelp);
$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => { playClick(); startScene(state.sceneIndex); });

// ---------- Screenshot presets (?shot=play|scene2|win|start) ----------
// Real game states, arranged so each screenshot shows the hunt mid-action.
function applyShot(preset) {
  state.shotMode = true;
  if (preset === 'play') {
    startScene(0);
    for (const id of ['moon', 'sail', 'cat']) state.found.add(id);
    state.score = 340; state.mistakes = 1; state.hintsLeft = 2;
    state.elapsedBeforePause = 79; state.penaltySeconds = 5;
    state.startedAt = performance.now();
    refreshHud();
    toast('✓ Found 3 of 8 — 5 differences remain!');
  } else if (preset === 'scene2') {
    startScene(1);
    for (const id of ['blossom', 'koi']) state.found.add(id);
    state.score = 230; state.mistakes = 2; state.hintsLeft = 2; state.hintsUsed = 1;
    state.elapsedBeforePause = 122; state.penaltySeconds = 10;
    state.startedAt = performance.now();
    const diff = scene().differences.find((d) => d.id === 'umbrella');
    state.hintPulse = { diff, until: performance.now() + 60000 };
    refreshHud();
    toast('💡 Hint: a lantern glows near a change…');
  } else if (preset === 'scene3') {
    startScene(2);
    for (const id of ['planet', 'owl', 'snowman']) state.found.add(id);
    state.score = 350; state.mistakes = 1; state.hintsLeft = 3;
    state.elapsedBeforePause = 158; state.penaltySeconds = 5;
    state.startedAt = performance.now();
    refreshHud();
    toast('✓ Found 3 of 12 — 9 differences remain!');
  } else if (preset === 'win') {
    startScene(0);
    for (const d of scene().differences) state.found.add(d.id);
    state.score = 920; state.mistakes = 1; state.bestStreak = 6;
    state.elapsedBeforePause = 96; state.penaltySeconds = 5;
    state.startedAt = performance.now();
    refreshHud();
    finishScene();
  } else {
    showStart();
  }
}

// Small handle for automated play-testing in a headless browser.
window.__twins = {
  state,
  scenes: SCENES,
  startScene,
  markAt,
  useHint,
  remain,
};

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);
else showStart();
requestAnimationFrame(render);
