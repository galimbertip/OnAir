// Prova dell'ascolto in cuffia (V5.1.0): node tmon.js [porta]
const { chromium } = require('playwright');
const port = process.argv[2] || 8779;
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m, x = '') => console.log((c ? 'OK ' : 'FAIL ') + m + (x ? '  ' + x : ''));
  await p.goto(`http://localhost:${port}/index.html`); await p.click('#bootBtn'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const c = E.ctx; window.__tap = c.createAnalyser(); window.__tap.fftSize = 2048; E.master.connect(window.__tap); });
  const lvl = () => p.evaluate(async () => { let m = -120; for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 60)); m = Math.max(m, peakDb(window.__tap)); } return Math.round(m); });
  const devOpen = await p.evaluate(() => !$('devModal').hidden); ok(devOpen, 'pannello Dispositivi aperto con l\'interruttore');
  ok(await p.evaluate(() => !!$('monOn') && $('monOn').getAttribute('aria-pressed') === 'false'), 'all\'avvio l\'ascolto è spento');
  const off = await lvl(); ok(off < -80, 'spento: in cuffia non arriva niente', off + ' dB');
  await p.click('#monOn'); await p.waitForTimeout(400);
  const on = await lvl(); ok(on > -50, 'acceso «come in puntata»: ti senti', on + ' dB');
  ok(await p.evaluate(() => /🎧/.test($('micPill').textContent)), 'la spia MIC mostra 🎧');
  ok(await p.evaluate(() => /ritardo ~\d+ ms/.test($('monNote').textContent)), 'mostra il ritardo', await p.evaluate(() => $('monNote').textContent));
  await p.selectOption('#monMode', 'raw'); await p.waitForTimeout(400);
  const raw = await lvl(); ok(raw > -50, 'acceso «grezzo»: ti senti', raw + ' dB');
  await p.fill('#monVol', '-30'); await p.dispatchEvent('#monVol', 'input'); await p.waitForTimeout(400);
  const low = await lvl(); ok(low < raw - 15, 'il volume in cuffia si abbassa', low + ' dB');
  await p.fill('#monVol', '-6'); await p.dispatchEvent('#monVol', 'input');
  // cambio microfono: l'ascolto resta collegato al nuovo
  await p.evaluate(() => initMic()); await p.waitForTimeout(600);
  const after = await lvl(); ok(after > -50, 'dopo il cambio microfono continui a sentirti', after + ' dB');
  // registrazione: il segnale registrato è uguale con e senza ascolto
  await p.evaluate(() => { DEV.close(); S.settings.preflight = false; });
  const recPeak = () => p.evaluate(async () => { await recStart(true); await new Promise(r => setTimeout(r, 2500)); let m = 0, cnt = 0; const s = R.session; await recFinish(); const n = s.voiceChunks || s.chunks || 0;
    const ks = (await DB.keys('chunks')).filter(k => String(k).startsWith(s.id)); for (const k of ks) { const a = await DB.get('chunks', k); const d = a && (a.d || a); if (d && d.length) for (let i = 0; i < d.length; i++) { m += d[i] * d[i]; cnt++; } } return { m: Math.round(Math.sqrt(m / Math.max(1, cnt))), ks: ks.length }; });
  await p.evaluate(() => MON.set(true)); const withMon = await recPeak(); await p.waitForTimeout(500);
  await p.evaluate(() => MON.set(false)); await p.waitForTimeout(300);
  const offAgain = await lvl(); ok(offAgain < -80, 'rispento: silenzio in cuffia', offAgain + ' dB');
  const noMon = await recPeak();
  ok(withMon.ks > 0 && noMon.ks > 0 && Math.abs(withMon.m - noMon.m) / Math.max(1, noMon.m) < 0.25, 'la registrazione non cambia con l\'ascolto acceso', JSON.stringify({ withMon, noMon }));
  // tasto A
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.keyboard.press('a'); await p.waitForTimeout(300); ok(await p.evaluate(() => MON.on), 'il tasto A accende'); await p.keyboard.press('a'); await p.waitForTimeout(300); ok(await p.evaluate(() => !MON.on), 'il tasto A spegne');
  console.log('ERRS', JSON.stringify(errs));
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0);
})();
