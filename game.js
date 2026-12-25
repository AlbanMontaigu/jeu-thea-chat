/* Trouve le chat : MOTEUR (écrans, tirage, tapes, indices, fête). Données : content.js. */
gsap.registerPlugin(MotionPathPlugin);

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const view = $('#view'), board = $('#board'), bg = $('#bg'), slotsEl = $('#slots');
const menuEl = $('#menu'), endEl = $('#end');

const state = { screen: 'menu', key: null, cats: [], found: 0, all: false, geo: null, hintCat: null, scope: [] };

/* ---------- briques ---------- */
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const vmin = () => Math.min(innerWidth, innerHeight) / 100;
// tout ce qu'un écran lance (attentes, boucles) : tué au changement d'écran
const own = t => (state.scope.push(t), t);
/* décoration sans fin (pulsation) : animation du navigateur sur `scale`/`opacity`, jouée par le GPU sans repeindre (FRAMEWORK § 17) ;
   aller-retour sine.inOut comme le yoyo GSAP ; kill() pour own()/clearScope */
function pulse(els, kf, s, stagger = 0) {
  const a = [...(typeof els === 'string' ? document.querySelectorAll(els) : [els])].map((el, i) =>
    el.animate(kf, { duration: s * 1000, delay: i * stagger * 1000, iterations: Infinity, direction: 'alternate', easing: 'cubic-bezier(.37,0,.63,1)', fill: 'backwards' }));
  return { kill: () => a.forEach(x => x.cancel()) };
}
function clearScope() { state.scope.forEach(t => t.kill()); state.scope = []; gsap.killTweensOf([board, '.cat', '.glow', '.slot img']); }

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

/* ---------- mise en page : l'image de l'orientation, recadrée « cover » (jamais étirée), remplit tout le tableau ----------
   Le plateau (#board) = l'image à l'échelle de recouvrement, centrée : elle déborde d'un côté, la vue coupe. Les chats
   sont placés en px dans le plateau, recalculés à chaque changement de taille. */
const orient = () => view.clientWidth >= view.clientHeight ? 'l' : 'p';
function geometry() {
  const sc = SCENES[state.key], o = orient(), P = sc[o], W = view.clientWidth, H = view.clientHeight;
  const k = Math.max(W / P.w, H / P.h), dw = P.w * k, dh = P.h * k;
  return { o, P, W, H, dw, dh, ox: (W - dw) / 2, oy: (H - dh) / 2 };
}
function layout() {
  const g = state.geo = geometry();
  const src = `art/${state.key}/bg-${g.o}.webp`;
  if (!bg.src.endsWith(src)) bg.src = src;
  gsap.set(board, { x: g.ox, y: g.oy, width: g.dw, height: g.dh });
  fitSlots();
}
// les 10 cases de la barre : une rangée si elle tient, sinon deux (portrait étroit), jamais de débordement
function fitSlots() {
  const cs = getComputedStyle(slotsEl), n = SETTINGS.count, v = vmin(), gap = 1.2 * v;
  const W = slotsEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), Hb = slotsEl.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  let best = null;
  for (const rows of [1, 2]) {
    const cols = Math.ceil(n / rows), s = Math.min(10.5 * v, (W - gap * (cols - 1)) / cols, (Hb - gap * (rows - 1)) / rows);
    if (!best || s > best.s * 1.15) best = { rows, cols, s };
  }
  Object.assign(slotsEl.style, { gridTemplateColumns: `repeat(${best.cols}, ${Math.floor(best.s)}px)`, gridAutoRows: Math.floor(best.s) + 'px', gap: gap + 'px' });
  slotsEl.style.setProperty('--r', Math.floor(best.s * 0.23) + 'px');
}

/* ---------- tirage : 10 chats, cachettes et robes différentes, jamais l'un sur l'autre ----------
   Seules les cachettes entièrement visibles sur l'écran courant (après recadrage) sont tirées. */
// boîte d'un chat en px dans le plateau (pied = milieu du bas), zone de tape carrée gardée dans la partie visible
function box(g, hide, name) {
  const c = CHATS[name], h = Math.max(hide.s / 100 * g.dh * SETTINGS.scale, SETTINGS.minPx) * c.k, w = h * c.w / c.h;
  const fx = hide.x / 100 * g.dw, fy = hide.y / 100 * g.dh, cx = fx, cy = fy - h / 2;
  const side = Math.max(SETTINGS.hit * vmin(), SETTINGS.hitK * Math.max(w, h));
  const hx = Math.min(g.W - g.ox - side, Math.max(-g.ox, cx - side / 2)), hy = Math.min(g.H - g.oy - side, Math.max(-g.oy, cy - side / 2));
  const m = 2, vis = fx - w / 2 + g.ox >= m && fx + w / 2 + g.ox <= g.W - m && fy - h + g.oy >= m && fy + g.oy <= g.H - m;
  return { h, w, cx, cy, side, hx, hy, vis };
}
// deux zones de tape trop proches (gap = écart voulu entre elles, en px)
const clash = (a, b, gap = 0) => a.hx < b.hx + b.side + gap && b.hx < a.hx + a.side + gap && a.hy < b.hy + b.side + gap && b.hy < a.hy + a.side + gap;
const fits = (hide, name) => hide.p.split(' ').includes(CHATS[name].pose);
// place les chats `cats` (nom fixé ou null = à choisir) sur des cachettes visibles ; renvoie [{hide, name, b}] ou null
function assign(g, cats, taken) {
  const names = Object.keys(CHATS);
  for (let attempt = 0; attempt < 400; attempt++) {
    // chats bien espacés ; si le tableau recadré est trop serré, l'écart se réduit peu à peu (jamais de zones l'une sur l'autre)
    const gap = SETTINGS.gap * vmin() * Math.min(1, Math.max(0, (300 - attempt) / 200));
    const hides = shuffle(g.P.hides.slice()), out = [], used = new Set(taken);
    cats.forEach(c => c.name && used.add(c.name));
    for (const c of shuffle(cats.slice())) {
      let ok = null;
      for (const hide of hides) {
        if (out.some(o => o.hide === hide)) continue;
        const cand = c.name ? [c.name] : shuffle(names.filter(n => !used.has(n) && fits(hide, n)));
        for (const name of cand) {
          if (!fits(hide, name)) continue;
          const b = box(g, hide, name);
          if (!b.vis || out.some(o => clash(o.b, b, gap))) continue;
          ok = { c, hide, name, b }; break;
        }
        if (ok) break;
      }
      if (!ok) break;
      if (!c.name) used.add(ok.name);
      out.push(ok);
    }
    if (out.length === cats.length) return out;
  }
  return null;
}
function draw(g) {
  const cats = Array.from({ length: SETTINGS.count }, () => ({ name: null, mirror: Math.random() < 0.5, found: false }));
  const a = assign(g, cats, []);
  if (!a) throw new Error('tirage impossible');
  a.forEach(o => { o.c.name = o.name; o.c.hide = o.hide; o.c.b = o.b; });
  return cats;
}
// mode « all » : un chat sur CHAQUE cachette visible (pour vérifier les cachettes), sans contrôle de chevauchement
function drawAll(g) {
  const names = Object.keys(CHATS), cats = [];
  g.P.hides.forEach((hide, i) => {
    const name = shuffle(names.filter(n => fits(hide, n)))[0], b = box(g, hide, name);
    if (b.vis) cats.push({ name, hide, b, mirror: i % 2 === 1, found: false });
  });
  return cats;
}
// après un changement de taille : nouvelles cachettes pour les chats restants (mêmes robes ; une robe qu'aucune
// cachette visible n'accepte change, au pire), les trouvés restent trouvés
function rearrange(g) {
  if (state.all) { state.cats.forEach(c => c.el && c.el.remove()); state.cats = drawAll(g); return; }
  const left = state.cats.filter(c => !c.found), taken = state.cats.filter(c => c.found).map(c => c.name);
  let a = assign(g, left, taken);
  if (!a) { left.forEach(c => c.name = null); a = assign(g, left, taken); }
  if (!a) throw new Error('replacement impossible');
  a.forEach(o => { o.c.name = o.name; o.c.hide = o.hide; o.c.b = o.b; });
}

/* ---------- les chats sur le tableau ---------- */
function place(c) {
  const b = c.b, px = v => v + 'px';
  if (!c.el) {
    c.el = document.createElement('div'); c.el.className = 'cat';
    c.hit = document.createElement('div'); c.hit.className = 'hit';
    board.append(c.el, c.hit);
  }
  c.el.dataset.name = c.name; c.el.dataset.hide = c.hide.id; c.el.dataset.pose = CHATS[c.name].pose;
  c.el.innerHTML = `<img src="art/chats/${c.name}.webp" alt="" draggable="false">`;
  if (c.mirror) gsap.set(c.el.firstChild, { scaleX: -1 });
  Object.assign(c.el.style, { left: px(b.cx - b.w / 2), top: px(b.cy - b.h / 2), width: px(b.w), height: px(b.h) });
  Object.assign(c.hit.style, { left: px(b.hx), top: px(b.hy), width: px(b.side), height: px(b.side) });
}

/* ---------- écrans ---------- */
function show(screen) {
  state.screen = screen; document.body.dataset.screen = screen;
  menuEl.classList.toggle('hidden', screen !== 'menu');
  endEl.classList.toggle('hidden', screen !== 'end');
}

function menu() {
  clearScope(); show('menu'); state.key = null; aide.stop();
  history.replaceState(null, '', location.pathname + location.search);
  own(gsap.delayedCall(10, () => own(pulse('#menu .card', { scale: [1, 1.05] }, 0.6, 0.3))));
}

function play(key, opts = {}) {
  const sc = SCENES[key]; if (!sc) return menu();
  clearScope(); show('play'); state.key = key; state.found = 0; state.hintCat = null; state.all = !!opts.all;
  history.replaceState(null, '', '#s=' + key + (opts.all ? '&all=1' : ''));
  view.style.background = sc.bgc;
  board.style.setProperty('--teinte', sc.teinte || SETTINGS.teinte);   // les chats prennent la lumière du tableau
  board.querySelectorAll('.cat, .hit, .glow').forEach(e => e.remove());
  slotsEl.innerHTML = '';
  for (let i = 0; i < SETTINGS.count; i++) slotsEl.insertAdjacentHTML('beforeend', '<div class="slot"><img class="ghost" src="art/chats/roux.webp" alt="" draggable="false"></div>');
  layout();
  state.cats = state.all ? drawAll(state.geo) : draw(state.geo);
  state.cats.forEach(place);
  armHint();
}

/* ---------- tapes ---------- */
// le chat visé : la zone touchée, sinon la plus proche à moins de `near` vmin (petit doigt à côté)
function catAt(x, y) {
  let best = null, bd = SETTINGS.near * vmin();
  for (const c of state.cats) {
    if (c.found || !c.hit) continue;
    const r = c.hit.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
    if (d <= bd && (!best || d < bd)) { best = c; bd = d; }
  }
  return best;
}
function tap(e) {
  if (state.screen !== 'play') return;
  const x = e.clientX, y = e.clientY;
  const c = catAt(x, y);
  if (c) found(c); else ripple(x, y);
}

function ripple(x, y) {   // tape à côté : une petite onde, rien d'autre
  const o = document.createElement('div'); o.className = 'onde';
  Object.assign(o.style, { left: x + 'px', top: y + 'px' }); document.body.append(o);
  gsap.fromTo(o, { scale: 0.2, opacity: 0.7 }, { scale: 1, opacity: 0, duration: 0.5, ease: 'power1.out', onComplete: () => o.remove() });
}

function found(c) {
  c.found = true; state.found++;
  c.hit.remove(); c.hit = null; sound('miaou'); hideGlow();
  const n = state.found;
  if (state.hintCat === c) state.hintCat = null;
  c.el.classList.add('up');
  // le chat grossit, fait un bond, puis s'envole vers sa case : plus rien ne reste sur le tableau
  c.tl = own(gsap.timeline());
  c.tl.to(c.el, { scale: 1.6, duration: 0.25, ease: 'back.out(2)', transformOrigin: '50% 50%' })
    .to(c.el, { yPercent: -22, duration: 0.15, yoyo: true, repeat: 1, ease: 'power1.out' })
    .add(() => { fly(c, n); c.el.remove(); c.el = null; });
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

/* ---------- aide : seulement sur le bouton 👆 (kit) — une lueur pulse autour d'un chat restant, jusqu'à ce qu'on le trouve ----------
   Sans rien trouver pendant SETTINGS.aide s, seul le bouton d'aide bouge (l'aide ne vient jamais seule). */
const aide = window.TheaKit && TheaKit.help ? TheaKit.help({ into: $('.bar'), idle: SETTINGS.aide, onAsk: () => hint() })
  : { arm() {}, stop() {} };
if (aide.button) $('.bar').insertBefore(aide.button, slotsEl);
function armHint() { if (state.screen === 'play' && state.found < SETTINGS.count) aide.arm(); else aide.stop(); }
function hideGlow() { board.querySelectorAll('.glow').forEach(g => { gsap.killTweensOf(g); g.remove(); }); }
function hint() {
  if (state.screen !== 'play') return;
  const left = state.cats.filter(c => !c.found); if (!left.length) return;
  const c = state.hintCat && !state.hintCat.found ? state.hintCat : left[rnd(left.length)];
  state.hintCat = c; hideGlow();
  const d = SETTINGS.glow * vmin();
  const g = document.createElement('div'); g.className = 'glow';
  Object.assign(g.style, { left: (c.b.cx - d / 2) + 'px', top: (c.b.cy - d / 2) + 'px', width: d + 'px', height: d + 'px' });
  board.insertBefore(g, board.querySelector('.cat'));
  own(pulse(g, { opacity: [0.2, 0.9], scale: [0.9, 1.08] }, 0.8));
  // la lueur seule ne se voyait pas sur les décors peints (Alban, 07/12/2026) : projecteur + main qui tape le chat
  if (window.TheaKit && TheaKit.show) TheaKit.show({ on: [c.el], tap: c.el, pad: 2 });
}

/* ---------- fête ---------- */
function fete() {
  aide.stop(); hideGlow();
  sound('fete');
  const burst = (x, a) => window.confetti && confetti({ particleCount: 90, spread: 75, angle: a, origin: { x, y: 0.7 }, disableForReducedMotion: false });
  burst(0.15, 60); burst(0.85, 120);
  own(gsap.delayedCall(0.5, () => burst(0.5, 90)));
  own(gsap.to('.slot img', { y: -10, duration: 0.22, yoyo: true, repeat: 7, stagger: 0.08, ease: 'power1.out' }));
  own(gsap.delayedCall(2.8, end));
}
function end() {
  show('end');
  own(gsap.fromTo('#again', { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }));
  own(gsap.delayedCall(10, () => own(pulse('#again', { scale: [1, 1.08] }, 0.6))));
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

// une tape = appui puis levée presque au même endroit ; un glisser du doigt ne trouve rien (et ne fait rien défiler)
// (chaque doigt est suivi à part : une paume posée n'annule pas la tape ; petit dérapage permis : `slip`)
const press = new Map();
view.addEventListener('pointerdown', e => press.set(e.pointerId, { x: e.clientX, y: e.clientY }));
view.addEventListener('pointerup', e => {
  const p = press.get(e.pointerId); press.delete(e.pointerId);
  if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) < Math.max(12, SETTINGS.slip * vmin())) tap({ clientX: p.x, clientY: p.y });
});
view.addEventListener('pointercancel', e => press.delete(e.pointerId));
new ResizeObserver(fitSlots).observe(slotsEl);   // la barre change aussi quand le kit y range ses boutons

/* tourner la tablette / redimensionner en pleine partie : image de l'orientation, recadrage, et les chats restants
   replacés sur des cachettes visibles (rien n'est perdu, les trouvés restent trouvés) */
let reflow = null;
function relayout() {
  if (state.screen === 'menu' || !state.key) return;
  state.cats.forEach(c => { if (c.found && c.tl && c.el) c.tl.progress(1); });   // un chat en plein bond part tout de suite
  layout(); hideGlow();
  rearrange(state.geo);
  state.cats.forEach(c => { if (!c.found) place(c); });
  if (state.screen === 'play' && state.found < SETTINGS.count) armHint();
}
addEventListener('resize', () => { if (reflow) reflow.kill(); reflow = gsap.delayedCall(0.15, relayout); });
function route() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (SCENES[h.get('s')]) play(h.get('s'), { all: h.get('all') === '1' }); else menu();
}
addEventListener('hashchange', route);
route();

if (window.TheaKit) TheaKit.dock($('.bar .kit'));
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

window.__chat = { state, play, menu, layout, relayout, draw, catAt, SCENES, CHATS, SETTINGS };
