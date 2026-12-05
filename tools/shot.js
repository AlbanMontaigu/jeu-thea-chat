// Captures pour regarder le jeu : node tools/shot.js [DOSSIER] [taille:tableau:mode …]
//   mode : start (début de partie) | all (un chat sur CHAQUE cachette, pour vérifier les cachettes) | found3 | end
//   tableau « menu » = le menu. Par défaut : menu + chaque tableau en paysage (start, found3), portrait (start).
// Dépendance : playwright-core + Chrome (partagés dans ~/thea-jeux/node_modules). Dernière ligne : VERDICT: OK|FAIL
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..');
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const OUT = process.argv[2] || '/tmp/chat-shots';
const WANT = process.argv.slice(3).length ? process.argv.slice(3) : [
  '1280x800:menu', '800x1280:menu',
  '1280x800:cour:start', '800x1280:cour:start', '1280x800:cour:found3',
  '1280x800:marche:start', '800x1280:marche:start', '1280x800:marche:found3',
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wav': 'audio/wav', '.png': 'image/png', '.webp': 'image/webp' };
const srv = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
}).listen(0, async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  let errors = 0;
  for (const w of WANT) {
    const [size, s, mode = 'start'] = w.split(':'); const [W, H] = size.split('x').map(Number);
    const pg = await b.newPage({ viewport: { width: W, height: H } });
    pg.on('pageerror', e => { errors++; console.log('ERREUR ' + w + ' : ' + e.message); });
    await pg.goto(url + (s === 'menu' ? '' : `#s=${s}` + (mode === 'all' ? '&all=1' : '')));
    await pg.waitForFunction(() => window.__chat && document.querySelector('#bg').complete);
    await pg.waitForTimeout(600);
    if (mode === 'found3' || mode === 'end') {
      const n = mode === 'end' ? 5 : 3;
      await pg.evaluate(n => { gsap.globalTimeline.timeScale(10); const st = __chat.state; st.cats.slice(0, n).forEach(c => { const r = c.hit.getBoundingClientRect(); /* tape simulée au centre */ }); }, n);
      for (let i = 0; i < n; i++) {
        const p = await pg.evaluate(i => { const c = __chat.state.cats[i]; gsap.set('#board', { x: Math.min(__chat.state.bounds.maxX, Math.max(__chat.state.bounds.minX, innerWidth / 2 - c.xPct / 100 * document.querySelector('#board').offsetWidth)) }); const r = c.hit.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, i);
        await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(250);
      }
      await pg.waitForTimeout(mode === 'end' ? 1500 : 400);
      await pg.evaluate(() => { gsap.globalTimeline.timeScale(1); });
    }
    const f = path.join(OUT, `${size}-${s}${s === 'menu' ? '' : '-' + mode}.png`);
    await pg.screenshot({ path: f });
    console.log(f);
    await pg.close();
  }
  await b.close(); srv.close();
  console.log('VERDICT: ' + (errors ? 'FAIL' : 'OK'));
});
