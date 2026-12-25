// Joue des parties complètes de « Trouve le chat » au doigt simulé (souris Playwright) et contrôle la mise en page.
// node tools/play-check.js [--only cour,marche] [--size 1280x800] [--hints] (| tail -20)   --hints : menu + aide seulement
//   par défaut : les 2 tableaux × 1280×800, 1024×768, 800×1280, 412×915, 915×412 (chaque partie tourne l'écran
//   après 3 chats et finit dans l'autre orientation) + menu + aide (bouton 👆). Dernière ligne : VERDICT: OK|FAIL
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..');
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const KEYS = require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'content.js'), 'utf8') + ';Object.keys(SCENES)');   // tous les tableaux
const ONLY = arg('--only', KEYS.join(',')).split(',');
const SIZES = arg('--size', '1280x800,1024x768,800x1280,412x915,915x412').split(',').map(s => s.split('x').map(Number));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wav': 'audio/wav', '.png': 'image/png', '.webp': 'image/webp' };
const N = 10;

let bad = 0, checks = 0;
const t = (ok, msg) => { checks++; if (!ok) { bad++; console.log('FAIL ' + msg); } else if (process.env.VERBOSE) console.log('ok   ' + msg); };
const inter = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
const inside = (a, b) => a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5;

const srv = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
}).listen(0, async () => {
  const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (page, fn, arg, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn, arg)) return true; await wait(50); } return false; };
  const bgReady = page => page.waitForFunction(() => { const b = document.querySelector('#bg'); return b.complete && b.naturalWidth > 0; });

  async function open(hash, [w, h]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url + hash);
    await page.waitForFunction(() => window.__chat);
    if (hash) await bgReady(page);
    await page.evaluate(() => { gsap.globalTimeline.timeScale(4); });
    return { ctx, page, errors };
  }
  const R = (page, sel) => page.evaluate(s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; }), sel);
  const info = page => page.evaluate(() => {
    const st = __chat.state, b = document.querySelector('#board'), bg = document.querySelector('#bg');
    return { screen: st.screen, key: st.key, found: st.found, x: gsap.getProperty(b, 'x'), y: gsap.getProperty(b, 'y'),
      src: bg.src.split('/').pop(), nw: bg.naturalWidth, nh: bg.naturalHeight,
      vw: document.querySelector('#view').clientWidth, vh: document.querySelector('#view').clientHeight,
      left: st.cats.filter(c => !c.found).map(c => c.name).sort().join(','), names: st.cats.map(c => c.name),
      draw: st.cats.map(c => c.hide.id + ':' + c.name).sort().join(','), slots: document.querySelectorAll('.slot.got').length };
  });

  /* mise en page d'une partie : cover sans déformation, barre de 10 cases, chats restants visibles et séparés */
  async function layoutChecks(page, L) {
    const I = await info(page);
    const view = (await R(page, '#view'))[0], board = (await R(page, '#board'))[0], bar = (await R(page, '.bar'))[0];
    const [iw, ih] = await page.evaluate(() => [innerWidth, innerHeight]), vm = Math.min(iw, ih) / 100;
    t(I.src === `bg-${I.vw >= I.vh ? 'l' : 'p'}.webp`, `${L} image de l'orientation (${I.src})`);
    t(board.left <= view.left + 0.5 && board.top <= view.top + 0.5 && board.right >= view.right - 0.5 && board.bottom >= view.bottom - 0.5, `${L} le dessin couvre tout l'espace sous la barre`);
    t(Math.abs(board.w / board.h - I.nw / I.nh) < 0.005, `${L} cover sans déformation (${(board.w / board.h).toFixed(3)} / ${(I.nw / I.nh).toFixed(3)})`);
    t(Math.abs(board.w - view.w) < 1 || Math.abs(board.h - view.h) < 1, `${L} recadrage minimal (un côté pile)`);
    t(Math.abs((board.left + board.right) / 2 - (view.left + view.right) / 2) < 1 && Math.abs((board.top + board.bottom) / 2 - (view.top + view.bottom) / 2) < 1, `${L} image centrée`);
    await page.evaluate(() => document.querySelectorAll('.tk-help').forEach(e => e.style.animation = 'none'));   // dandinement du bouton d'aide : mesurer au repos
    const kit = await R(page, '.bar .tk-btn'), slots = await R(page, '.slot'), ui = [...kit, ...slots];
    t(slots.length === N && kit.length >= 1, `${L} barre : kit (${kit.length}) + ${N} cases (${slots.length})`);
    t(ui.every(r => inside(r, { left: 0, right: iw, top: bar.top, bottom: bar.bottom })), `${L} boutons et cases dans la barre, sans débordement`);
    t(ui.every((a, i) => ui.every((b, j) => i >= j || !inter(a, b))), `${L} boutons et cases sans chevauchement`);
    t(slots.every(s => s.w >= 3.5 * vm), `${L} cases lisibles (${(slots[0].w / vm).toFixed(1)} vmin)`);
    t(ui.every(r => !inter(r, view)), `${L} aucun bouton ni case sur le tableau`);
    const hits = await R(page, '.hit'), cats = await R(page, '.cat'), left = N - I.found;
    t(hits.length === left && cats.length === left, `${L} ${left} chats sur le tableau (${cats.length})`);
    t(new Set(I.names).size === N, `${L} ${N} robes différentes`);
    hits.forEach((h, i) => t(h.w >= 12 * vm - 0.5 && h.h >= 12 * vm - 0.5, `${L} zone de tape ${i} ≥ 12 vmin (${(h.w / vm).toFixed(1)})`));
    hits.forEach((h, i) => t(inside(h, view), `${L} zone de tape ${i} dans l'écran`));
    hits.forEach((a, i) => hits.forEach((b, j) => { if (i < j) t(Math.max(a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom) >= 7 * vm - 1, `${L} zones de tape ${i} et ${j} espacées (≥ 7 vmin)`); }));
    cats.forEach((c, i) => {
      t(inside(c, view), `${L} chat ${i} entier dans la partie visible`);
      t(c.h >= 8, `${L} chat ${i} pas minuscule (${c.h.toFixed(0)} px ; plancher minPx × k)`);
    });
  }

  const tapPoint = (page, i) => page.evaluate(i => { const r = __chat.state.cats[i].hit.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, i);

  async function findCat(page, L, k) {
    const i = await page.evaluate(() => __chat.state.cats.findIndex(c => !c.found));
    const name = await page.evaluate(i => __chat.state.cats[i].name, i);
    const h = await tapPoint(page, i);
    // une tape sur deux tombe juste à côté de la zone (3 vmin) et dérape un peu : elle trouve quand même CE chat
    const near = k % 2 === 0 ? await page.evaluate(i => {
      const r = __chat.state.cats[i].hit.getBoundingClientRect(), v = document.querySelector('#view').getBoundingClientRect(), d = 3 * Math.min(innerWidth, innerHeight) / 100;
      const right = r.right + d < v.right - 1;
      return { x: right ? r.right + d : r.left - d, y: r.top + r.height / 2, d };
    }, i) : null;
    if (near) { await page.mouse.move(near.x, near.y); await page.mouse.down(); await page.mouse.move(near.x, near.y + near.d); await page.mouse.up(); }
    else await page.mouse.click(h.x, h.y);
    if (near) t(await page.evaluate(i => __chat.state.cats[i].found, i), `${L} tape juste à côté du chat ${k} : trouvé`);
    t(await until(page, n => __chat.state.found === n, k, 1500), `${L} chat ${k} trouvé`);
    t(await until(page, n => document.querySelectorAll('.slot.got').length === n, k, 3000), `${L} vignette ${k} arrivée dans la barre`);
    t(await page.evaluate(n => !document.querySelector(`.cat[data-name="${n}"]`), name), `${L} chat ${k} disparu du tableau`);
    await wait(120);
  }

  async function game(key, size) {
    const L0 = `[${key} ${size.join('x')}]`, rot = [size[1], size[0]], L1 = `[${key} ${size.join('x')}→${rot.join('x')}]`;
    const { ctx, page, errors } = await open('#s=' + key, size);
    let I = await info(page);
    t(I.screen === 'play' && I.key === key, `${L0} #s=${key} ouvre le tableau`);
    await layoutChecks(page, L0);

    // tape à côté : rien (une onde, pas de trouvaille)
    const miss = await page.evaluate(() => {
      const v = document.querySelector('#view').getBoundingClientRect(), hits = [...document.querySelectorAll('.hit')].map(h => h.getBoundingClientRect()), m = (__chat.SETTINGS.near + 1) * Math.min(innerWidth, innerHeight) / 100;
      for (let y = v.top + 20; y < v.bottom - 10; y += 17) for (let x = 20; x < v.right - 20; x += 19) if (!hits.some(r => x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m)) return { x, y };
    });
    await page.mouse.click(miss.x, miss.y); await wait(80);
    t((await info(page)).found === 0, `${L0} tape à côté = rien`);
    t(await page.evaluate(() => !!document.querySelector('.onde')), `${L0} tape à côté = petite onde`);

    // pas de défilement : un glisser au doigt (parti d'un chat) ne bouge pas le tableau et ne trouve rien
    const h0 = await tapPoint(page, 0);
    await wait(500); await page.mouse.move(h0.x, h0.y); await page.mouse.down();
    await page.mouse.move(h0.x + (h0.x > I.vw / 2 ? -150 : 150), h0.y + 10, { steps: 10 }); await page.mouse.up(); await wait(400);
    const I2 = await info(page);
    t(Math.abs(I2.x - I.x) < 0.5 && Math.abs(I2.y - I.y) < 0.5, `${L0} pas de défilement au doigt`);
    t(I2.found === 0, `${L0} glisser depuis un chat ne le trouve pas`);

    for (let k = 1; k <= 3; k++) await findCat(page, L0, k);
    // tourner l'écran en pleine partie : nouvelle image, chats restants replacés, rien de perdu
    const before = await info(page);
    await page.setViewportSize({ width: rot[0], height: rot[1] });
    await wait(500); await bgReady(page); await wait(200);
    I = await info(page);
    t(I.found === 3 && I.slots === 3, `${L1} rotation : les 3 trouvés restent trouvés (${I.found}, ${I.slots} cases)`);
    t(I.left === before.left, `${L1} rotation : les mêmes chats restent à trouver`);
    await layoutChecks(page, L1);
    for (let k = 4; k <= N; k++) await findCat(page, L1, k);

    t(await until(page, () => document.querySelectorAll('canvas').length > 0, null, 3000), `${L1} confettis`);
    t(await until(page, () => __chat.state.screen === 'end' && !document.querySelector('#end').classList.contains('hidden'), null, 5000), `${L1} écran de fin`);
    t((await R(page, '#end .card')).length === KEYS.length, `${L1} fin : ${KEYS.length} vignettes de tableaux`);
    t((await R(page, '.cat')).length === 0, `${L1} fin : plus aucun chat sur le tableau`);

    // ▶️ : nouvelle partie, nouveau tirage
    const drawn = (await info(page)).draw; let changed = false;
    for (let k = 0; k < 3 && !changed; k++) {
      const a = (await R(page, '#again'))[0];
      await page.mouse.click(a.left + a.w / 2, a.top + a.h / 2); await wait(150);
      I = await info(page);
      changed = I.draw !== drawn;
      if (!changed) await page.evaluate(() => { __chat.state.screen = 'end'; document.querySelector('#end').classList.remove('hidden'); });
    }
    t(I.screen === 'play' && I.found === 0 && I.slots === 0, `${L1} ▶️ relance une partie (${I.screen}, ${I.found})`);
    t(changed, `${L1} ▶️ tire de nouveaux chats`);
    await layoutChecks(page, L1 + ' ▶️');
    t(errors.length === 0, `${L0} pas d'erreur JS ${errors.join(' | ')}`);
    await ctx.close();
  }

  // tirage répété : 10 chats posables à chaque fois, à toutes les tailles (sans navigateur lent : dans la page)
  async function draws(key, size) {
    const L = `[${key} ${size.join('x')} tirages]`;
    const { ctx, page, errors } = await open('#s=' + key, size);
    const r = await page.evaluate(() => { const seen = new Set(); let ok = 0; for (let i = 0; i < 40; i++) { try { const c = __chat.draw(__chat.state.geo); if (c.length === 10) ok++; c.forEach(x => seen.add(x.hide.id)); } catch (e) {} } return { ok, n: seen.size, vis: __chat.state.geo.P.hides.length }; });
    t(r.ok === 40, `${L} 40 tirages sur 40 réussis (${r.ok})`);
    t(r.n >= 12, `${L} le tirage varie (${r.n} cachettes utilisées sur ${r.vis})`);
    t(errors.length === 0, `${L} pas d'erreur JS ${errors.join(' | ')}`);
    await ctx.close();
  }

  async function menuAndHints() {
    // menu : tous les tableaux (grandes miniatures, dans l'écran, sans chevauchement), une tape lance la partie
    let { ctx, page, errors } = await open('', [1280, 800]);
    let I = await info(page);
    t(I.screen === 'menu', '[menu] sans #s = menu');
    const cards = await R(page, '#menu .card');
    t(cards.length === KEYS.length && cards.every(c => c.w >= 0.12 * 800), `[menu] ${KEYS.length} grandes miniatures (${cards.length})`);
    t((await R(page, '.bar .tk-btn')).every(r => !cards.some(c => inter(r, c))), '[menu] boutons hors des miniatures');
    await page.mouse.click(cards[1].left + cards[1].w / 2, cards[1].top + cards[1].h / 2); await wait(200);
    I = await info(page);
    t(I.screen === 'play' && I.key === 'marche', `[menu] tape sur la 2e miniature = marché (${I.key})`);
    t(errors.length === 0, `[menu] pas d'erreur JS ${errors.join(' | ')}`);
    await ctx.close();
    // menu et écran de fin à chaque taille : toutes les miniatures dans l'écran, ≥ 12 vmin, ni l'une sur l'autre, ni sous un bouton
    for (const [w, h] of SIZES) {
      ({ ctx, page, errors } = await open('', [w, h]));
      for (const scr of ['menu', 'end']) {
        if (scr === 'end') { await page.evaluate(() => { __chat.play('cour'); }); await wait(300); await page.evaluate(() => { document.body.dataset.screen = 'end'; document.querySelector('#end').classList.remove('hidden'); document.querySelector('#menu').classList.add('hidden'); }); await wait(200); }
        const L = `[${scr} ${w}x${h}]`, cs = await R(page, `#${scr} .card`), btns = await R(page, `.bar .tk-btn, #${scr} #again`);
        const bar = (await R(page, '.bar'))[0];
        t(cs.length === KEYS.length && cs.every(c => c.left >= 0 && c.right <= w && c.top >= bar.bottom - 0.5 && c.bottom <= h && Math.min(c.w, c.h) >= 0.12 * Math.min(w, h)), `${L} ${cs.length} miniatures dans l'écran, assez grandes`);
        t(cs.every((a, i) => cs.every((b, j) => i >= j || !inter(a, b))) && btns.every(r => !cs.some(c => inter(r, c))), `${L} miniatures sans chevauchement`);
      }
      await ctx.close();
    }

    // aide au téléphone portrait : rien ne vient seul ; après 10 s le bouton 👆 bouge ; une tape dessus = lueur centrée sur un chat restant
    ({ ctx, page, errors } = await open('#s=cour', [412, 915]));
    await page.evaluate(() => { gsap.globalTimeline.timeScale(20); });
    t(await until(page, () => document.querySelector('.tk-help.tk-nudge'), null, 3000), '[aide] après 10 s sans rien trouver, le bouton 👆 bouge');
    await wait(1200);
    t(!(await page.evaluate(() => !!document.querySelector('.glow'))), '[aide] … et aucune lueur ne vient seule');
    const hb = (await R(page, '.bar .tk-help'))[0], bar = (await R(page, '.bar'))[0];
    t(hb && hb.w >= 0.12 * 412 - 1 && hb.top >= bar.top - 1 && hb.bottom <= bar.bottom + 1, '[aide] bouton ≥ 12 vmin, dans la barre');
    await page.mouse.click(hb.left + hb.w / 2, hb.top + hb.h / 2);
    t(await until(page, () => !!document.querySelector('.glow'), null, 1000), '[aide] tape sur 👆 : une lueur');
    t(!(await page.evaluate(() => document.querySelector('.tk-help').classList.contains('tk-nudge'))), '[aide] … et le bouton se calme');
    await wait(300);
    const g = await page.evaluate(() => { const c = __chat.state.hintCat, r = c.el.getBoundingClientRect(), gl = document.querySelector('.glow').getBoundingClientRect();
      return { cx: r.left + r.width / 2, gx: gl.left + gl.width / 2, found: c.found }; });
    t(Math.abs(g.cx - g.gx) < 3 && !g.found, '[aide] lueur centrée sur un chat restant');
    t(errors.length === 0, `[aide] pas d'erreur JS ${errors.join(' | ')}`);
    await ctx.close();
  }

  try {
    if (!process.argv.includes('--hints')) for (const key of ONLY) for (const size of SIZES) { await draws(key, size); await game(key, size); }
    if (process.argv.includes('--hints') || (!process.argv.includes('--only') && !process.argv.includes('--size'))) await menuAndHints();
  } catch (e) { bad++; console.log('FAIL exception ' + e.stack.split('\n').slice(0, 4).join(' < ')); }
  await browser.close(); srv.close();
  console.log(`${checks} contrôles, ${bad} échec(s)`);
  console.log('VERDICT: ' + (bad ? 'FAIL' : 'OK'));
});
