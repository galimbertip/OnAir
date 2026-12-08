const { chromium } = require('playwright');
(async () => {
  const ctx = await chromium.launchPersistentContext('/home/claude/work/prof', { args: ['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--disable-webgl','--disable-3d-apis'], viewport: { width: 1919, height: 1000 } });
  const p = await ctx.newPage(); const ev = (f) => p.evaluate(f); const w = (ms) => p.waitForTimeout(ms);
  await p.goto('http://localhost:8790/'); await w(2500); await p.reload(); await w(1500); await p.reload(); await w(1000); console.log('versione:', await ev(() => APP.version)); await p.click('#bootBtn'); await p.waitForSelector('#devModal:not([hidden])'); await w(800); await p.click('#devGo'); await w(3000);
  const toast = await ev(() => $('toast').textContent);
  const segs = await ev(async () => { const x = (await DB.all('sessions')).sort((a, b) => b.created - a.created)[0]; return x.segs.filter(g => g.ch === 'bg').sort((a, b) => a.tStart - b.tStart).map(g => ({ a: +g.tStart.toFixed(2), b: +g.tEnd.toFixed(2), off: +g.off.toFixed(2) })); });
  let over = 0; for (let i = 1; i < segs.length; i++) if (segs[i - 1].b - segs[i].a > 0.08) over++;
  console.log('avviso:', toast); console.log(segs.map(g => `${g.a}→${g.b} @${g.off}`).join(' | '));
  console.log(over ? `FAIL ancora ${over} sovrapposizioni` : 'OK sessione registrata con la 4.8.0 riparata: sottofondo in fila');
  await Promise.race([ctx.close(), new Promise(r => setTimeout(r, 4000))]); process.exit(0);
})();
