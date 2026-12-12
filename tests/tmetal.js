// Prova «voce metallica»: microfono finto a due canali in controfase / canale muto / normale. node tmetal.js [porta]
const { chromium } = require('playwright');
const port = process.argv[2] || 8779;
const fakeMic = (mode) => `(() => { const orig = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = async (c) => { if (!c || !c.audio || c.video) return orig(c);
    const ac = new AudioContext({ sampleRate: 48000 }); await ac.resume(); const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 180;
    const am = ac.createOscillator(); am.frequency.value = 3; const amg = ac.createGain(); amg.gain.value = 0.15; const g = ac.createGain(); g.gain.value = 0.25; am.connect(amg); amg.connect(g.gain);
    o.connect(g); const inv = ac.createGain(); inv.gain.value = ${mode === 'inv' ? -1 : mode === 'mute' ? 0 : 1};
    const m = ac.createChannelMerger(2); g.connect(m, 0, 0); g.connect(inv); inv.connect(m, 0, 1);
    const d = ac.createMediaStreamDestination(); d.channelCount = 2; m.connect(d); o.start(); am.start(); return d.stream; }; })()`;
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ok = (c, m, x = '') => console.log((c ? 'OK ' : 'FAIL ') + m + (x ? '  ' + x : ''));
  const errs = [];
  for (const mode of ['inv', 'mute', 'same']) {
    const ctx = await b.newContext(); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(mode + ': ' + e.message));
    await p.addInitScript(fakeMic(mode));
    await p.goto(`http://localhost:${port}/index.html`); await p.click('#bootBtn'); await p.waitForTimeout(2000);
    const lv = () => p.evaluate(async () => { let m = -120; for (let i = 0; i < 10; i++) { await new Promise(r => setTimeout(r, 60)); m = Math.max(m, peakDb(E.micAn)); } return Math.round(m); });
    const st = await p.evaluate(() => ({ chs: MICCH.chs, use: MICCH.use }));
    const before = await lv(); await p.waitForTimeout(3800);
    const after = await lv(); const use = await p.evaluate(() => MICCH.use); const note = await p.evaluate(() => $('dMicChO').textContent);
    if (mode === 'inv') { ok(st.chs === 2, 'controfase: arrivano due canali', JSON.stringify(st)); ok(use === 'L' && after > -25, 'controfase: in automatico usa un canale solo e la voce torna', `${use} ${after} dB · ${note}`); }
    if (mode === 'mute') ok(use === 'L' && after > -25, 'canale destro muto: usa il sinistro a pieno volume', `${use} ${after} dB · ${note}`);
    if (mode === 'same') ok(use === 'mix' && after > -25, 'canali uguali: li tiene entrambi', `${use} ${after} dB · ${note}`);
    if (mode === 'inv') {
      // ricordato: ricaricando non riparte cancellato
      await p.reload(); await p.click('#bootBtn'); await p.waitForTimeout(2000);
      const r = await lv(); ok(await p.evaluate(() => MICCH.use) === 'L' && r > -25, 'ricaricando ricorda il canale giusto', r + ' dB');
      // scelta manuale e diagnosi
      await p.evaluate(() => { S.settings.micChFor = {}; S.settings.ns = true; S.settings.nsAi = false; saveSettings(); }); await p.evaluate(() => initMic()); await p.waitForTimeout(400);
      await p.selectOption('#dMicCh', 'mix'); await p.waitForTimeout(300); ok(await lv() < -60, 'scelta manuale «sinistro + destro» rispettata');
      await p.click('#metGo'); await p.waitForTimeout(300); await p.waitForFunction(() => !$('metGo').disabled, null, { timeout: 15000 });
      const txt = await p.evaluate(() => $('metOut').textContent); ok(/controfase/.test(txt) && /browser/.test(txt) && /Sistema \(2\)/.test(txt), 'il controllo trova controfase e riduzione rumore del browser', txt.slice(0, 160));
      await p.click('#metFix'); await p.waitForTimeout(1500);
      const s2 = await p.evaluate(() => ({ ns: S.settings.ns, use: MICCH.use, ch: S.settings.micCh })); const l2 = await lv();
      ok(!s2.ns && s2.use === 'L' && l2 > -25, '«Sistema» corregge tutto', JSON.stringify(s2) + ' ' + l2 + ' dB');
      await p.click('#metGo'); await p.waitForTimeout(300); await p.waitForFunction(() => !$('metGo').disabled, null, { timeout: 15000 }); ok(/tutto a posto/.test(await p.evaluate(() => $('metOut').textContent)), 'ricontrollando è tutto a posto');
      // registrazione col canale giusto: c'è la voce
      await p.evaluate(() => { DEV.close(); S.settings.preflight = false; });
      const rms = await p.evaluate(async () => { await recStart(true); await new Promise(r => setTimeout(r, 2000)); const s = R.session; await recFinish(); let m = 0, n = 0; for (const k of (await DB.keys('chunks')).filter(k => String(k).startsWith(s.id))) { const d = await DB.get('chunks', k); if (d && d.length) for (let i = 0; i < d.length; i++) { m += d[i] * d[i]; n++; } } return Math.round(Math.sqrt(m / Math.max(1, n))); });
      ok(rms > 1000, 'la registrazione contiene la voce piena', 'rms ' + rms);
    }
    await ctx.close();
  }
  console.log('ERRS', JSON.stringify(errs));
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0);
})();
