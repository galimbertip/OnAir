// Prova V5.1.1: falso «non ti sento» alla partenza, volume che va e viene (gate / regolazione automatica a monte), microfono USB ricollegato.
// node tmicvol.js [porta]
const { chromium } = require('playwright');
const port = process.argv[2] || 8779;
const fake = `(() => { const orig = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = async (c) => { if (!c || !c.audio || c.video) return orig(c);
    if (c.audio.deviceId && c.audio.deviceId.exact === 'sparito') { const e = new Error('not found'); e.name = 'OverconstrainedError'; throw e; }
    const ac = new AudioContext({ sampleRate: 48000 }); await ac.resume();
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 160; const v = ac.createGain(); v.gain.value = 0;
    const nb = ac.createBuffer(1, 48000, 48000), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1);
    const ns = ac.createBufferSource(); ns.buffer = nb; ns.loop = true; const ng = ac.createGain(); ng.gain.value = 0;
    const agc = ac.createGain(); agc.gain.value = 1; const lfo = ac.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 0.2; const lg = ac.createGain(); lg.gain.value = 0; lfo.connect(lg); lg.connect(agc.gain);
    o.connect(v); v.connect(agc); ns.connect(ng); ng.connect(agc); const d = ac.createMediaStreamDestination(); d.channelCount = 1; agc.connect(d);
    o.start(); ns.start(); lfo.start();
    const one = { ac, voice: (g) => v.gain.setValueAtTime(g, ac.currentTime), noise: (g) => ng.gain.setValueAtTime(g, ac.currentTime), agc: (on) => { lg.gain.value = on ? 0.45 : 0; agc.gain.value = on ? 0.55 : 1; } };
    (window.__all = window.__all || []).push(one); window.__mic = { voice: (g) => __all.forEach(m => m.voice(g)), noise: (g) => __all.forEach(m => m.noise(g)), agc: (on) => __all.forEach(m => m.agc(on)) };
    return d.stream; }; })()`;
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ok = (c, m, x = '') => console.log((c ? 'OK ' : 'FAIL ') + m + (x ? '  ' + x : ''));
  const errs = []; const ctx = await b.newContext(); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(fake);
  await p.goto(`http://localhost:${port}/index.html`); await p.click('#bootBtn'); await p.waitForTimeout(1500);
  await p.evaluate(() => { DEV.close(); });
  const start = async () => { await p.evaluate(() => recStart()); await p.waitForTimeout(1200); return p.evaluate(() => ({ st: R.state, pre: !$('preModal').hidden, txt: $('preList').textContent })); };
  const stop = async () => { await p.evaluate(async () => { if (R.state !== 'idle') await recFinish(); $('preModal').hidden = true; document.querySelectorAll('.modal').forEach(m => m.hidden = true); }); await p.waitForTimeout(500); };
  // 1) gate acceso, tu zitto, rumore di stanza normale: parte senza storie
  await p.evaluate(async () => { S.settings.gate = true; S.settings.gateThr = -35; await NS.wire(); MICCH.heard = 0; }); await p.evaluate(() => __mic.noise(0.0008));
  let r = await start(); ok(r.st !== 'idle' && !r.pre, 'gate acceso e tu zitto: nessun falso «microfono non rilevato», registra', JSON.stringify(r)); await stop();
  // 2) silenzio digitale e mai sentito niente: avvisa, poi parli e la riga diventa ✔
  await p.evaluate(() => { __mic.noise(0); MICCH.heard = 0; });
  r = await start(); ok(r.st === 'idle' && r.pre && /Non ti sento/.test(r.txt), 'microfono muto davvero: avvisa', r.txt.slice(0, 80));
  await p.evaluate(() => __mic.voice(0.2)); await p.waitForTimeout(700);
  ok(/Ora ti sento/.test(await p.evaluate(() => $('preList').textContent)), 'appena parli la finestra dice «Ora ti sento»'); await p.evaluate(() => __mic.voice(0)); await stop();
  // 3) voce sentita da poco: nessun controllo, parte subito anche in silenzio digitale
  r = await start(); ok(r.st !== 'idle' && !r.pre, 'se ti ha sentito da poco parte subito'); await stop();
  // 4) microfono debole + gate: il controllo trova il gate che taglia e lo spegne
  await p.evaluate(async () => { S.settings.gate = true; S.settings.gateThr = -20; NS.setGate(); await NS.wire(); __mic.noise(0.0008); __mic.voice(0.03); DEV.open && DEV.open(); });
  await p.evaluate(() => { $('devModal').hidden = false; }); await p.click('#metGo'); await p.waitForTimeout(300); await p.waitForFunction(() => !$('metGo').disabled, null, { timeout: 20000 });
  let t = await p.evaluate(() => $('metOut').textContent); ok(/va e viene/.test(t) && /noise gate/.test(t), 'gate che taglia la voce debole: trovato', t.slice(0, 150));
  if (await p.$('#metFix')) { await p.click('#metFix'); await p.waitForTimeout(800); } ok(await p.evaluate(() => !S.settings.gate && $('setGate').value === '0'), '«Sistema» spegne il gate');
  // 5) sbalzi a monte (regolazione automatica di Windows/microfono)
  await p.evaluate(() => { __mic.voice(0.15); __mic.agc(true); });
  await p.click('#metGo'); await p.waitForTimeout(300); await p.waitForFunction(() => !$('metGo').disabled, null, { timeout: 20000 });
  t = await p.evaluate(() => $('metOut').textContent); ok(/cambia già prima di OnAir/.test(t) && /Miglioramenti audio/.test(t), 'sbalzi già all\'ingresso: indica Windows/microfono', t.slice(0, 300));
  // 6) voce stabile, niente filtri: tutto a posto
  await p.evaluate(() => __mic.agc(false));
  await p.click('#metGo'); await p.waitForTimeout(300); await p.waitForFunction(() => !$('metGo').disabled, null, { timeout: 20000 });
  t = await p.evaluate(() => $('metOut').textContent); ok(!/va e viene|cambia già/.test(t) && /tutto a posto/.test(t), 'voce stabile: nessun falso allarme', t.slice(0, 120));
  // 7) microfono scelto non più presente (USB ricollegato): ripiega sul predefinito
  await p.evaluate(async () => { S.settings.micId = 'sparito'; await initMic(); }); await p.waitForTimeout(400);
  ok(await p.evaluate(() => E.micOk && S.settings.micId === '' && /MIC OK/.test($('micPill').textContent)), 'microfono sparito: passa al predefinito, MIC OK');
  console.log('ERRS', JSON.stringify(errs));
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0);
})();
