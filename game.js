/* Trouve le chat : MOTEUR (écrans, tirage, tapes, indices, fête). Données : content.js. */
gsap.registerPlugin(Draggable, MotionPathPlugin);
if (window.InertiaPlugin) gsap.registerPlugin(InertiaPlugin);

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const view = $('#view'), board = $('#board'), bg = $('#bg'), slotsEl = $('#slots');
const menuEl = $('#menu'), endEl = $('#end');

const state = { screen: 'menu', key: null, cats: [], found: 0, drag: null, bounds: { minX: 0, maxX: 0 }, hintCat: null, scope: [] };

/* ---------- briques ---------- */
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const vmin = () => Math.min(innerWidth, innerHeight) / 100;
// tout ce qu'un écran lance (attentes, boucles) : tué au changement d'écran
const own = t => (state.scope.push(t), t);
function clearScope() { state.scope.forEach(t => t.kill()); state.scope = []; gsap.killTweensOf([board, '.cat', '.ring', '.glow', '.slot img']); }

const SND = window.Howl ? {
  miaou: [1, 2, 3].map(i => new Howl({ src: [`sounds/miaou${i}.wav`], volume: 0.8 })),
  pop: new Howl({ src: ['sounds/pop.wav'], volume: 0.6 }),
  fete: new Howl({ src: ['sounds/fete.wav'], volume: 0.7 }),
} : null;
function sound(n) {
  if (!SND) return;
  const h = n === 'miaou' ? SND.miaou[rnd(3)] : SND[n];
  const id = h.play(); if (n === 'miaou') h.rate(0.9 + Math.random() * 0.25, id);
}

/* ---------- tirage : 5 chats, cachettes et robes différentes, jamais l'un sur l'autre ---------- */
// boîte d'un chat en « unités hauteur » (1 = 1 % de la hauteur de l'image), x converti avec le rapport w/h
function box(sc, hide, name) {
  const c = CHATS[name], r = sc.w / sc.h;
  const h = hide.s * SETTINGS.scale * c.k, w = h * c.w / c.h;
  const cx = hide.x * r, cy = hide.y - h / 2;
  const side = Math.max(SETTINGS.hit, SETTINGS.hitK * Math.max(w, h));
  return { h, w, cx, cy, side };
}
function draw(sc, all = false) {
  const names = Object.keys(CHATS);
  for (let attempt = 0; attempt < 300; attempt++) {
    const picked = [], used = new Set();
    for (const hide of shuffle(sc.hides.slice())) {
      if (!all && picked.length === SETTINGS.count) break;
      const poses = hide.p.split(' ');
      const ok = shuffle(names.filter(n => poses.includes(CHATS[n].pose) && (all || !used.has(n))));
      if (!ok.length) continue;
      const name = ok[0], b = box(sc, hide, name);
      if (!all && picked.some(p => Math.abs(p.b.cx - b.cx) < (p.b.side + b.side) / 2 && Math.abs(p.b.cy - b.cy) < (p.b.side + b.side) / 2)) continue;
      used.add(name); picked.push({ hide, name, b, mirror: Math.random() < 0.5 });
    }
    if (all || picked.length === SETTINGS.count) return picked;
  }
  throw new Error('tirage impossible');
}

/* ---------- mise en page : hauteur pleine, proportions gardées, glisser horizontal si trop large ---------- */
function layout() {
  const sc = SCENES[state.key]; if (!sc) return;
  const vw = view.clientWidth, vh = view.clientHeight;
  const bh = vh, bw = Math.round(vh * sc.w / sc.h);
  gsap.set(board, { width: bw, height: bh });
  state.bounds = bw <= vw ? { minX: (vw - bw) / 2, maxX: (vw - bw) / 2 } : { minX: vw - bw, maxX: 0 };
  const x = gsap.getProperty(board, 'x');
  gsap.set(board, { x: Math.min(state.bounds.maxX, Math.max(state.bounds.minX, x)) });
  if (state.drag) { state.drag.applyBounds(state.bounds); state.drag.update(); }
}
function center(xPct) {   // position x du plateau qui montre ce point (% de l'image) au milieu
  const bw = board.offsetWidth, vw = view.clientWidth;
  return Math.min(state.bounds.maxX, Math.max(state.bounds.minX, vw / 2 - xPct / 100 * bw));
}

/* ---------- les chats sur le tableau ---------- */
function place(sc, p, i) {
  const r = sc.w / sc.h, b = p.b, c = CHATS[p.name];
  const pctX = u => u / r;          // unités hauteur → % de la largeur
  const el = document.createElement('div');
  el.className = 'cat'; el.dataset.name = p.name; el.dataset.hide = p.hide.id;
  Object.assign(el.style, { left: pctX(b.cx - b.w / 2) + '%', top: (p.hide.y - b.h) + '%', width: pctX(b.w) + '%', height: b.h + '%' });
  el.innerHTML = `<img src="art/chats/${p.name}.webp" alt="" draggable="false">`;
  if (p.mirror) gsap.set(el.firstChild, { scaleX: -1 });
  // zone de tape : carré généreux centré sur le chat, gardé dans l'image
  const side = b.side, hx = Math.min(100 - pctX(side), Math.max(0, pctX(b.cx - side / 2))), hy = Math.min(100 - side, Math.max(0, b.cy - side / 2));
  const hit = document.createElement('div');
  hit.className = 'hit'; Object.assign(hit.style, { left: hx + '%', top: hy + '%', width: pctX(side) + '%', height: side + '%' });
  const ring = document.createElement('div');
  ring.className = 'ring'; const rs = Math.max(b.w, b.h) * 1.25;
  Object.assign(ring.style, { left: pctX(b.cx - rs / 2) + '%', top: (b.cy - rs / 2) + '%', width: pctX(rs) + '%', height: rs + '%', borderColor: SETTINGS.colors[i] });
  board.append(ring, el, hit);
  return { ...p, el, hit, ring, i, found: false, xPct: pctX(b.cx), yPct: b.cy, pose: c.pose };
}

/* ---------- écrans ---------- */
function show(screen) {
  state.screen = screen; document.body.dataset.screen = screen;
  menuEl.classList.toggle('hidden', screen !== 'menu');
  endEl.classList.toggle('hidden', screen !== 'end');
}

function menu() {
  clearScope(); show('menu'); state.key = null;
  history.replaceState(null, '', location.pathname + location.search);
  own(gsap.delayedCall(10, () => own(gsap.to('#menu .card', { scale: 1.05, duration: 0.6, yoyo: true, repeat: -1, stagger: 0.3, ease: 'sine.inOut' }))));
}

function play(key, opts = {}) {
  const sc = SCENES[key]; if (!sc) return menu();
  clearScope(); show('play'); state.key = key; state.found = 0; state.hintCat = null;
  history.replaceState(null, '', '#s=' + key + (opts.all ? '&all=1' : ''));
  view.style.background = sc.bgc;
  bg.src = `art/${key}/bg.webp`;
  board.querySelectorAll('.cat, .hit, .ring, .glow').forEach(e => e.remove());
  state.cats = draw(sc, opts.all).map((p, i) => place(sc, p, i));
  slotsEl.innerHTML = '';
  for (let i = 0; i < SETTINGS.count; i++) slotsEl.insertAdjacentHTML('beforeend', '<div class="slot"><img class="ghost" src="art/chats/roux.webp" alt="" draggable="false"></div>');
  gsap.set(board, { x: 0 });
  layout();
  gsap.set(board, { x: center(50) });
  if (state.drag) state.drag.update();
  armHint();
}

/* ---------- tapes ---------- */
function tap(e) {
  if (state.screen !== 'play') return;
  const t = e.changedTouches ? e.changedTouches[0] : e, x = t.clientX, y = t.clientY;
  const c = state.cats.find(c => { if (c.found) return false; const r = c.hit.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
  if (c) found(c); else ripple(x, y);
}

function ripple(x, y) {   // tape à côté : une petite onde, rien d'autre
  const o = document.createElement('div'); o.className = 'onde';
  Object.assign(o.style, { left: x + 'px', top: y + 'px' }); document.body.append(o);
  gsap.fromTo(o, { scale: 0.2, opacity: 0.7 }, { scale: 1, opacity: 0, duration: 0.5, ease: 'power1.out', onComplete: () => o.remove() });
}

function found(c) {
  c.found = true; state.found++;
  c.hit.remove(); sound('miaou'); hideGlow();
  const n = state.found;
  if (state.hintCat === c) state.hintCat = null;
  c.el.classList.add('up'); c.ring.style.display = 'block';
  const tl = own(gsap.timeline());
  // loupe : le chat grossit dans un rond clair, fait un bond, puis le rond reste autour de lui, en couleur
  tl.fromTo(c.ring, { scale: 0, opacity: 0 }, { scale: 1.7, opacity: 1, duration: 0.3, ease: 'back.out(2)' })
    .to(c.el, { scale: 1.9, duration: 0.3, ease: 'back.out(2)', transformOrigin: '50% 50%' }, 0)
    .to(c.el, { yPercent: -22, duration: 0.16, yoyo: true, repeat: 1, ease: 'power1.out' })
    .add(() => fly(c, n))
    .to(c.el, { scale: 1, duration: 0.35, ease: 'power2.inOut' }, '+=0.35')
    .to(c.ring, { scale: 1, backgroundColor: 'rgba(255,255,255,0)', duration: 0.35, ease: 'power2.inOut' }, '<')
    .add(() => c.el.classList.remove('up'));
  if (n < SETTINGS.count) armHint();
}

function fly(c, n) {   // la vignette du chat s'envole vers sa case de la barre
  const slot = slotsEl.children[n - 1], from = c.el.getBoundingClientRect(), to = slot.getBoundingClientRect();
  const img = document.createElement('img');
  img.src = `art/chats/${c.name}.webp`; img.className = 'flying'; img.draggable = false;
  const fs = Math.min(1, (to.height * 0.8) / Math.max(from.width, from.height));
  Object.assign(img.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
  if (c.mirror) img.style.transform = 'scaleX(-1)';
  document.body.append(img);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
  own(gsap.to(img, {
    duration: 0.9, ease: 'power1.inOut', scale: fs, scaleX: c.mirror ? -fs : fs,
    motionPath: { path: [{ x: 0, y: 0 }, { x: dx * 0.35, y: Math.min(dy, 0) - 60 }, { x: dx, y: dy }], curviness: 1.3 },
    onComplete() {
      img.remove(); sound('pop');
      slot.innerHTML = `<img src="art/chats/${c.name}.webp" alt="" draggable="false">`;
      if (c.mirror) gsap.set(slot.firstChild, { scaleX: -1 });
      slot.classList.add('got');
      gsap.fromTo(slot, { scale: 1.35 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
      if (state.found === SETTINGS.count && n === SETTINGS.count) fete();
    },
  }));
}

/* ---------- indices : lueur large après 15 s, resserrée après 30 s ---------- */
function armHint() {
  if (state.hintA) state.hintA.kill(); if (state.hintB) state.hintB.kill();
  state.hintA = own(gsap.delayedCall(SETTINGS.hint1, () => hint(1)));
  state.hintB = own(gsap.delayedCall(SETTINGS.hint2, () => hint(2)));
}
function hideGlow() { board.querySelectorAll('.glow').forEach(g => { gsap.killTweensOf(g); g.remove(); }); }
function hint(level) {
  if (state.screen !== 'play') return;
  const left = state.cats.filter(c => !c.found); if (!left.length) return;
  const c = state.hintCat && !state.hintCat.found ? state.hintCat : left[rnd(left.length)];
  state.hintCat = c; hideGlow();
  const sc = SCENES[state.key], r = sc.w / sc.h, d = level === 1 ? SETTINGS.glow1 : SETTINGS.glow2;
  const g = document.createElement('div'); g.className = 'glow';
  Object.assign(g.style, { left: (c.xPct - d / r / 2) + '%', top: (c.yPct - d / 2) + '%', width: d / r + '%', height: d + '%' });
  board.insertBefore(g, board.querySelector('.ring'));
  own(gsap.fromTo(g, { opacity: 0.2, scale: 0.9 }, { opacity: 0.9, scale: 1.08, duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
  // chat hors de l'écran (portrait) : le tableau glisse doucement vers lui
  const bx = gsap.getProperty(board, 'x') + c.xPct / 100 * board.offsetWidth, vw = view.clientWidth;
  if (bx < vw * 0.12 || bx > vw * 0.88) state.pan = own(gsap.to(board, { x: center(c.xPct), duration: 1.4, ease: 'power2.inOut', onUpdate: () => state.drag && state.drag.update() }));
}

/* ---------- fête ---------- */
function fete() {
  [state.hintA, state.hintB].forEach(t => t && t.kill()); hideGlow();
  sound('fete');
  const burst = (x, a) => window.confetti && confetti({ particleCount: 90, spread: 75, angle: a, origin: { x, y: 0.7 }, disableForReducedMotion: false });
  burst(0.15, 60); burst(0.85, 120);
  own(gsap.delayedCall(0.5, () => burst(0.5, 90)));
  own(gsap.to('.slot img', { y: -10, duration: 0.22, yoyo: true, repeat: 7, stagger: 0.08, ease: 'power1.out' }));
  own(gsap.to('.cat', { yPercent: -25, duration: 0.25, yoyo: true, repeat: 7, stagger: 0.1, ease: 'power1.out' }));
  own(gsap.delayedCall(2.8, end));
}
function end() {
  show('end');
  own(gsap.fromTo('#again', { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }));
  own(gsap.delayedCall(10, () => own(gsap.to('#again', { scale: 1.08, duration: 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }))));
}

/* ---------- mise en route ---------- */
function cards(el) {
  el.innerHTML = Object.keys(SCENES).map(k => `<button class="card" data-key="${k}" aria-label="${k}"><img src="art/${k}/thumb.webp" alt="" draggable="false"></button>`).join('');
}
cards($('#menu .cards')); cards($('#end .cards'));
document.addEventListener('click', e => {
  const card = e.target.closest('.card'); if (card) return play(card.dataset.key);
  if (e.target.closest('#again')) return play(state.key);
});

state.drag = Draggable.create(board, {
  type: 'x', bounds: state.bounds, inertia: !!window.InertiaPlugin, edgeResistance: 0.85,
  minimumMovement: 8, dragClickables: true, allowContextMenu: true, zIndexBoost: false,
  onPress() { if (state.pan) state.pan.kill(); },   // le doigt reprend la main sur le glissement d'indice
  onClick(e) { tap(e); },
})[0];

addEventListener('resize', () => requestAnimationFrame(layout));
function route() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (SCENES[h.get('s')]) play(h.get('s'), { all: h.get('all') === '1' }); else menu();
}
addEventListener('hashchange', route);
route();

if (window.TheaKit) { TheaKit.dock($('.bar .kit')); if (TheaKit.buildIn) TheaKit.buildIn($('.bar')); }
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

window.__chat = { state, play, menu, layout, draw, SCENES, CHATS, SETTINGS };
