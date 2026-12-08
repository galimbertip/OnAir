// re-take ripetuti con sottofondo: i pezzi del sottofondo devono stare in fila, senza sovrapporsi
const { chromium } = require('playwright');
const [PORT, FILE, DIR, N] = [process.argv[2] || 8779, process.argv[3] || 'fx/sott_lungo.mp3', process.argv[4], +(process.argv[5] || 4)];
(async () => {
  const args = ['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=fx/mic.wav','--autoplay-policy=no-user-gesture-required','--disable-webgl','--disable-3d-apis'];
  const ctx = DIR ? await chromium.launchPersistentContext(DIR, { args, viewport: { width: 1919, height: 1000 } }) : await (await chromium.launch({ args })).newContext({ viewport: { width: 1919, height: 1000 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => p.evaluate(f, a); const w = (ms) => p.waitForTimeout(ms);
  await p.goto(`http://localhost:${PORT}/`); await p.click('#bootBtn'); await p.waitForSelector('#devModal:not([hidden])'); await w(800); await p.click('#devGo'); await w(2000);
  await p.setInputFiles('#fileBg', [FILE]); await w(2500);
  console.log('letto dal file:', await ev(() => typeof isLong === 'function' ? isLong(dkList('bg')[0]) : 'n/a'));
  await ev(() => { S.settings.helpOnRec = false; S.settings.video.on = false; S.settings.retakeSec = 3; S.settings.preroll = 2; TP.text = ''; });
  await p.keyboard.press(' '); await w(800); await ev(() => loopToggle('bg')); await w(15000);
  for (let k = 0; k < N; k++) { await p.keyboard.press('r'); await w(900); await p.click('#holdGo'); await w(900); /* ancora nel riascolto */ await p.keyboard.press('r'); await w(900); await p.click('#holdGo'); await w(2600 + 8000); }
  await p.click('#stopBtn'); await w(300); await p.click('#holdEnd').catch(() => {}); await w(2500);
  const segs = await ev(async () => { const x = (await DB.all('sessions')).sort((a, b) => b.created - a.created)[0]; return x.segs.filter(g => g.ch === 'bg').sort((a, b) => a.tStart - b.tStart).map(g => ({ a: +g.tStart.toFixed(2), b: +(g.tEnd ?? -1).toFixed(2), off: +g.off.toFixed(2), cont: !!g.cont })); });
  let over = 0, worst = 0; for (let i = 1; i < segs.length; i++) { const o = segs[i - 1].b - segs[i].a; if (o > 0.08) { over++; worst = Math.max(worst, o); } }
  console.log(segs.map(g => `${g.a}→${g.b}${g.cont ? '(cont)' : ''} @${g.off}`).join(' | '));
  console.log(over ? `FAIL sottofondo sovrapposto: ${over} pezzi, fino a ${worst.toFixed(2)} s` : `OK sottofondo in fila dopo ${N} re-take (${segs.length} pezzi, nessuna sovrapposizione)`);
  console.log('ERRS', JSON.stringify(errs)); await Promise.race([ctx.close(), new Promise(r => setTimeout(r, 5000))]); process.exit(0);
})();
