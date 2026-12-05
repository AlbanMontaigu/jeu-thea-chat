// Fabrique icons/*.png : un 🐱 sur fond doux (pêche).  node tools/make-icons.js   — Dernière ligne : VERDICT: OK|FAIL
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..');
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const p = await b.newPage({ viewport: { width: 512, height: 512 } });
  fs.mkdirSync(path.join(ROOT, 'icons'), { recursive: true });
  for (const [n, s] of [['icon-512', 512], ['icon-192', 192], ['apple-touch-icon', 180]]) {
    await p.setViewportSize({ width: s, height: s });
    await p.setContent(`<body style="margin:0"><div style="width:${s}px;height:${s}px;display:flex;align-items:center;justify-content:center;
      background:radial-gradient(circle at 50% 42%, #fff3e0, #f7c48e);font-size:${s * 0.6}px;line-height:1">🐱</div></body>`);
    await p.screenshot({ path: path.join(ROOT, 'icons', n + '.png'), clip: { x: 0, y: 0, width: s, height: s } });
  }
  await b.close();
  console.log('VERDICT: OK');
})().catch(e => { console.error(e); console.log('VERDICT: FAIL'); process.exit(1); });
