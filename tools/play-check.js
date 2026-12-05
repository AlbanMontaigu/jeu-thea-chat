// Joue des parties complètes de « Trouve le chat » au doigt simulé (souris Playwright) et contrôle la mise en page.
// node tools/play-check.js [--only cour,marche] [--size 1280x800] (| tail -20)
//   par défaut : les 2 tableaux × paysage 1280×800, portrait 800×1280, téléphone 412×915 + menu + indices.
//   Dernière ligne : VERDICT: OK|FAIL
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..');
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ONLY = arg('--only', 'cour,marche').split(',');
const SIZES = arg('--size', '1280x800,800x1280,412x915').split(',').map(s => s.split('x').map(Number));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wav': 'audio/wav', '.png': 'image/png', '.webp': 'image/webp' };

let bad = 0, checks = 0;
const t = (ok, msg) => { checks++; if (!ok) { bad++; console.log('FAIL ' + msg); } else if (process.env.VERBOSE) console.log('ok   ' + msg); };
const inter = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;

const srv = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
}).listen(0, async () => {
  const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (page, fn, arg, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn, arg)) return true; await wait(50); } return false; };

  async function open(hash, [w, h]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url + hash);
    await page.waitForFunction(() => window.__chat && document.querySelector('#bg').complete);
    await page.evaluate(() => { gsap.globalTimeline.timeScale(4); });
    return { ctx, page, errors };
  }
  const R = (page, sel) => page.evaluate(s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; }), sel);
  const info = page => page.evaluate(() => {
    const st = __chat.state, b = document.querySelector('#board');
    return { screen: st.screen, key: st.key, found: st.found, x: gsap.getProperty(b, 'x'), bw: b.offsetWidth, bh: b.offsetHeight,
      vw: document.querySelector('#view').clientWidth, vh: document.querySelector('#view').clientHeight,
      draw: st.cats.map(c => c.hide.id + ':' + c.name).sort().join(','), slots: document.querySelectorAll('.slot.got').length };
  });

  /* mise en page d'une partie */
  async function layoutChecks(page, L) {
    const I = await info(page);
    const view = (await R(page, '#view'))[0], vm = Math.min(...(await page.evaluate(() => [innerWidth, innerHeight]))) / 100;
    t(Math.abs(I.bh - I.vh) <= 1, `${L} le tableau occupe toute la hauteur (${I.bh}/${I.vh})`);
    t(Math.abs(I.bw / I.bh - 2560 / 1429) < 0.01, `${L} proportions gardées (${(I.bw / I.bh).toFixed(3)})`);
    if (I.bw <= I.vw) t(Math.abs(I.x - (I.vw - I.bw) / 2) < 1, `${L} tableau centré`);
    const ui = [...await R(page, '.bar .tk-btn'), ...await R(page, '.slot')];
    t(ui.length >= 7, `${L} barre : boutons du kit + 5 cases (${ui.length})`);
    t(ui.every(r => !inter(r, view)), `${L} aucun bouton ni case sur le tableau`);
    const hits = await R(page, '.hit'), cats = await R(page, '.cat'), board = (await R(page, '#board'))[0];
    t(hits.length === 5 && cats.length === 5, `${L} 5 chats (${cats.length})`);
    hits.forEach((h, i) => t(h.w >= 12 * vm - 0.5 && h.h >= 12 * vm - 0.5, `${L} zone de tape ${i} ≥ 12 vmin (${(h.w / vm).toFixed(1)}×${(h.h / vm).toFixed(1)})`));
    hits.forEach((a, i) => hits.forEach((b, j) => { if (i < j) t(!inter(a, b), `${L} zones de tape ${i} et ${j} séparées`); }));
    cats.forEach((c, i) => {
      t(c.left >= board.left - 0.5 && c.right <= board.right + 0.5 && c.top >= board.top - 0.5 && c.bottom <= board.bottom + 0.5, `${L} chat ${i} entier dans le tableau`);
      t(c.h >= 2.5 * vm, `${L} chat ${i} pas minuscule (${(c.h / vm).toFixed(1)} vmin)`);
    });
  }

  // amène le centre de la zone de tape d'un chat dans l'écran en glissant le tableau au doigt, renvoie le point à taper
  async function reach(page, i) {
    // point à taper : milieu de la partie visible de la zone de tape (x hors écran si moins de 60 % visible)
    const pt = () => page.evaluate(i => { const r = __chat.state.cats[i].hit.getBoundingClientRect(), a = Math.max(r.left, 10), b = Math.min(r.right, innerWidth - 10);
      return { x: b - a >= 0.6 * r.width ? (a + b) / 2 : r.left + r.width / 2, y: r.top + r.height / 2 }; }, i);
    const vw = (await info(page)).vw, view = (await R(page, '#view'))[0];
    let h = await pt();
    for (let k = 0; k < 6 && (h.x < 20 || h.x > vw - 20); k++) {
      const dx = Math.max(-vw * 0.6, Math.min(vw * 0.6, vw / 2 - h.x)), y = view.top + 40, x0 = vw / 2 - dx / 2;
      // un vrai doigt laisse du temps entre deux gestes, et le glisser se joue à vitesse réelle (sans timeScale)
      await page.evaluate(() => { gsap.globalTimeline.timeScale(1); }); await wait(500);
      await page.mouse.move(x0, y); await page.mouse.down(); await page.mouse.move(x0 + dx, y, { steps: 25 }); await wait(250); await page.mouse.up();
      await wait(900); await page.evaluate(() => { gsap.globalTimeline.timeScale(4); });
      const h0 = h; h = await pt();
      if (process.env.DEBUG) console.log('reach', i, Math.round(h0.x), '→', Math.round(h.x), 'drag', Math.round(x0), Math.round(dx), y, await page.evaluate(() => { const d = __chat.state.drag; return [d.enabled(), d.isDragging, d.isPressed, d.isThrowing, JSON.stringify(__chat.state.bounds)].join(' '); }));
    }
    if (h.x < 20 || h.x > vw - 20) { const ef = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e && (e.id || e.className); }, [vw / 2, view.top + 40]); throw new Error(`[${ef}] chat ${i} inatteignable au doigt (x=${Math.round(h.x)}, plateau ${JSON.stringify(await info(page))})`); }
    return h;
  }

  async function game(key, size) {
    const L = `[${key} ${size.join('x')}]`;
    const { ctx, page, errors } = await open('#s=' + key, size);
    let I = await info(page);
    t(I.screen === 'play' && I.key === key, `${L} #s=${key} ouvre le tableau`);
    await layoutChecks(page, L);

    // tape à côté : rien (une onde, pas de trouvaille)
    const miss = await page.evaluate(() => {
      const v = document.querySelector('#view').getBoundingClientRect(), hits = [...document.querySelectorAll('.hit')].map(h => h.getBoundingClientRect());
      for (let y = v.top + 30; y < v.bottom; y += 23) for (let x = 30; x < v.right - 30; x += 29) if (!hits.some(r => x > r.left - 10 && x < r.right + 10 && y > r.top - 10 && y < r.bottom + 10)) return { x, y };
    });
    await page.mouse.click(miss.x, miss.y); await wait(80);
    t((await info(page)).found === 0, `${L} tape à côté = rien`);
    t(await page.evaluate(() => !!document.querySelector('.onde')), `${L} tape à côté = petite onde`);

    // glisser (portrait) : le tableau bouge, aucune trouvaille même en partant d'un chat
    if (I.bw > I.vw) {
      const h = await reach(page, 0), x0 = (await info(page)).x;
      const room = (await info(page)).x - (await page.evaluate(() => __chat.state.bounds.minX)), dx = room > 200 ? -160 : 160;
      await wait(500); await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x + dx, h.y + 5, { steps: 8 }); await page.mouse.up(); await wait(500);
      I = await info(page);
      t(I.found === 0, `${L} glisser depuis un chat ne le trouve pas`);
      t(Math.abs(I.x - x0) > 40, `${L} glisser fait défiler le tableau (${Math.round(I.x - x0)} px)`);
    }

    // trouver les 5 chats au doigt
    for (let i = 0; i < 5; i++) {
      const h = await reach(page, i);
      await page.mouse.click(h.x, h.y);
      t(await until(page, n => __chat.state.found === n, i + 1, 1500), `${L} chat ${i + 1} trouvé`);
      t(await until(page, n => document.querySelectorAll('.slot.got').length === n, i + 1, 3000), `${L} vignette ${i + 1} arrivée dans la barre`);
    }
    t(await until(page, () => document.querySelectorAll('canvas').length > 0, null, 3000), `${L} confettis`);
    t(await until(page, () => __chat.state.screen === 'end' && !document.querySelector('#end').classList.contains('hidden'), null, 5000), `${L} écran de fin`);
    t((await R(page, '#end .card')).length === 2, `${L} fin : 2 vignettes de tableaux`);

    // ▶️ : nouvelle partie, nouveau tirage
    const before = (await info(page)).draw; let changed = false;
    for (let k = 0; k < 3 && !changed; k++) {
      const a = (await R(page, '#again'))[0];
      await page.mouse.click(a.left + a.w / 2, a.top + a.h / 2); await wait(150);
      I = await info(page);
      changed = I.draw !== before;
      if (!changed) await page.evaluate(() => { __chat.state.screen = 'end'; document.querySelector('#end').classList.remove('hidden'); });
    }
    t(I.screen === 'play' && I.found === 0 && I.slots === 0, `${L} ▶️ relance une partie (${I.screen}, ${I.found})`);
    t(changed, `${L} ▶️ tire de nouveaux chats`);
    t(errors.length === 0, `${L} pas d'erreur JS ${errors.join(' | ')}`);
    await ctx.close();
  }

  async function menuAndHints() {
    // menu : 2 tableaux, une tape lance la partie ; fin → vignette = changer de tableau
    let { ctx, page, errors } = await open('', [1280, 800]);
    let I = await info(page);
    t(I.screen === 'menu', '[menu] sans #s = menu');
    const cards = await R(page, '#menu .card');
    t(cards.length === 2 && cards.every(c => c.w >= 0.12 * 800), `[menu] 2 grandes miniatures (${cards.length})`);
    t((await R(page, '.bar .tk-btn')).every(r => !cards.some(c => inter(r, c))), '[menu] boutons hors des miniatures');
    await page.mouse.click(cards[1].left + cards[1].w / 2, cards[1].top + cards[1].h / 2); await wait(200);
    I = await info(page);
    t(I.screen === 'play' && I.key === 'marche', `[menu] tape sur la 2e miniature = marché (${I.key})`);
    t(errors.length === 0, `[menu] pas d'erreur JS ${errors.join(' | ')}`);
    await ctx.close();

    // indices au téléphone portrait : lueur large après 15 s, l'image glisse vers le chat, lueur resserrée après 30 s
    ({ ctx, page, errors } = await open('#s=cour', [412, 915]));
    await page.evaluate(() => { gsap.globalTimeline.timeScale(20); });
    // on cache le premier chat hors de l'écran pour voir le tableau glisser
    await page.evaluate(() => { const st = __chat.state, b = document.querySelector('#board'); const c = st.cats.reduce((a, c) => Math.abs(c.xPct - 50) > Math.abs(a.xPct - 50) ? c : a); st.hintCat = c;
      gsap.set(b, { x: c.xPct < 50 ? st.bounds.minX : st.bounds.maxX }); st.drag.update(); });
    t(await until(page, () => !!document.querySelector('.glow'), null, 3000), '[indice] lueur après 15 s');
    await wait(400);
    const g = await page.evaluate(() => { const st = __chat.state, c = st.hintCat, r = c.el.getBoundingClientRect(), gl = document.querySelector('.glow').getBoundingClientRect();
      return { cx: r.left + r.width / 2, gx: gl.left + gl.width / 2, gw: gl.width, vw: innerWidth }; });
    t(Math.abs(g.cx - g.gx) < 3, '[indice] lueur centrée sur un chat restant');
    t(g.cx > 0 && g.cx < g.vw, `[indice] le tableau a glissé vers le chat caché (${Math.round(g.cx)} / ${g.vw})`);
    t(await until(page, w => document.querySelector('.glow') && document.querySelector('.glow').getBoundingClientRect().width < w * 0.7, g.gw, 3000), '[indice] lueur resserrée après 30 s');
    t(errors.length === 0, `[indice] pas d'erreur JS ${errors.join(' | ')}`);
    await ctx.close();
  }

  try {
    for (const key of ONLY) for (const size of SIZES) await game(key, size);
    if (!process.argv.includes('--only') && !process.argv.includes('--size')) await menuAndHints();
  } catch (e) { bad++; console.log('FAIL exception ' + e.stack.split('\n').slice(0, 4).join(' < ')); }
  await browser.close(); srv.close();
  console.log(`${checks} contrôles, ${bad} échec(s)`);
  console.log('VERDICT: ' + (bad ? 'FAIL' : 'OK'));
});
