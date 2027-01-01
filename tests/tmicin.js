// Prova V5.2.0 — microfoni deboli: «Regola da solo», anti-ronzio, protezione dalla saturazione, profili per microfono.
// node tmicin.js [porta]
const { chromium } = require('playwright');
const port = process.argv[2] || 8779;
const fake = `(() => { const orig = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = async (c) => { if (!c || !c.audio || c.video) return orig(c);
    const ac = new AudioContext({ sampleRate: 48000 }); await ac.resume();
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 170; const bp = ac.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 3000;
    const v = ac.createGain(); v.gain.value = 0; o.connect(bp); bp.connect(v);
    const nb = ac.createBuffer(1, 96000, 48000), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const ns = ac.createBufferSource(); ns.buffer = nb; ns.loop = true; const ng = ac.createGain(); ng.gain.value = 0; ns.connect(ng);
    const hm = ac.createOscillator(); hm.frequency.value = 50; const hg = ac.createGain(); hg.gain.value = 0; hm.connect(hg);
    const d = ac.createMediaStreamDestination(); d.channelCount = 1; v.connect(d); ng.connect(d); hg.connect(d); o.start(); ns.start(); hm.start();
    const one = { voice: g => v.gain.setValueAtTime(g, ac.currentTime), noise: g => ng.gain.setValueAtTime(g, ac.currentTime), hum: g => hg.gain.setValueAtTime(g, ac.currentTime) };
    (window.__all = window.__all || []).push(one); window.__mic = { voice: g => __all.forEach(m => m.voice(g)), noise: g => __all.forEach(m => m.noise(g)), hum: g => __all.forEach(m => m.hum(g)) };
    return d.stream; }; })()`;
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ok = (c, m, x = '') => console.log((c ? 'OK ' : 'FAIL ') + m + (x ? '  ' + x : ''));
  const errs = []; const ctx = await b.newContext(); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(fake);
  await p.goto(`http://localhost:${port}/index.html`); await p.click('#bootBtn'); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => S.settings.micGain === 0 && E.pre && E.micGain.gain.value === 1), 'il guadagno sta all\'inizio della catena');
  // microfono scadente: voce debole (circa −40 dB), fruscio forte, ronzio
  // «Regola da solo»: silenzio poi voce (la voce parte dopo 3 s)
  await p.evaluate(() => { __mic.noise(0.004); __mic.hum(0.003); __mic.voice(0); });
  await p.click('#inAuto'); await p.waitForTimeout(3300); await p.evaluate(() => __mic.voice(0.02));
  await p.waitForFunction(() => !$('inAuto').disabled, null, { timeout: 30000 });
  let t = await p.evaluate(() => $('inOut').textContent);
  const g = +(t.match(/\+(\d+) dB/) || [])[1];
  ok(g >= 20 && g <= 40, 'propone un guadagno alto per la voce debole', '+' + g + ' dB');
  ok(/Pulizia AI/.test(t), 'col fruscio propone la pulizia AI'); ok(/Anti-ronzio/.test(t), 'sente il ronzio e propone l\'anti-ronzio');
  ok(/al limite|scarso|buono/.test(t), 'dà un giudizio sul microfono', t.split('·')[0].trim());
  await p.click('#inApply'); await p.waitForFunction(() => !document.getElementById('inApply'), null, { timeout: 20000 });
  const st = await p.evaluate(() => ({ g: S.settings.micGain, ai: S.settings.nsAi, hum: S.settings.hum, pre: Math.round(20 * Math.log10(E.pre.gain.value)), prof: Object.keys(S.settings.micProf || {}), hc: $('inHum').checked, nsSel: $('setNsAi').value }));
  ok(st.g === g && st.ai && st.hum && st.pre === g && st.hc && st.nsSel === '1', 'applicato: guadagno, pulizia AI, anti-ronzio (anche nei comandi)', JSON.stringify(st));
  ok(st.prof.length === 1, 'salvato come profilo di questo microfono', st.prof[0]);
  // anti-ronzio: col solo ronzio, a 50 Hz il segnale cala molto
  const hum50 = () => p.evaluate(async () => { await new Promise(r => setTimeout(r, 400)); const an = E.ctx.createAnalyser(); an.fftSize = 16384; E.micGain.connect(an); await new Promise(r => setTimeout(r, 700)); const f = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(f); E.micGain.disconnect(an); const bin = 48000 / 16384; return Math.round(Math.max(f[Math.round(50 / bin) - 1], f[Math.round(50 / bin)], f[Math.round(50 / bin) + 1])); });
  await p.evaluate(async () => { __mic.voice(0); __mic.noise(0); __mic.hum(0.01); S.settings.nsAi = false; await NS.wire(); });
  const hOn = await hum50(); await p.evaluate(async () => { S.settings.hum = false; await NS.wire(); }); const hOff = await hum50();
  ok(hOff - hOn > 20, 'l\'anti-ronzio toglie il 50 Hz', `${hOff} → ${hOn} dB`);
  await p.evaluate(async () => { S.settings.hum = true; await NS.wire(); __mic.hum(0); });
  // registrazione: voce debole + guadagno → livello buono; e con guadagno troppo alto niente taglio netto
  await p.evaluate(() => { DEV.close(); S.settings.preflight = false; });
  const rec = (vol, gain) => p.evaluate(async ([vol, gain]) => { setMicGain(gain); __mic.voice(vol); await new Promise(r => setTimeout(r, 300)); await recStart(true); await new Promise(r => setTimeout(r, 2500)); const s = R.session; await recFinish(); $all('.modal').forEach(m => m.hidden = true);
    let m = 0, n = 0, pk = 0, flat = 0, prev = 0; for (const k of (await DB.keys('chunks')).filter(k => String(k).startsWith(s.id))) { const d = await DB.get('chunks', k); if (d && d.length) for (let i = 0; i < d.length; i++) { const x = d[i]; m += x * x; n++; const a = Math.abs(x); if (a > pk) pk = a; if (a > 30000 && x === prev) flat++; prev = x; } }
    return { rms: Math.round(20 * Math.log10(Math.sqrt(m / Math.max(1, n)) / 32768)), pk: Math.round(20 * Math.log10(pk / 32768) * 10) / 10, flat }; }, [vol, gain]);
  const weak0 = await rec(0.02, 0), weakG = await rec(0.02, g);
  ok(weakG.rms - weak0.rms > g - 3 && weakG.rms > -30, 'col guadagno la voce debole arriva a un buon livello', `${weak0.rms} → ${weakG.rms} dB`);
  const hot = await rec(0.05, 32);
  ok(hot.flat < 50 && hot.pk < -0.2 && hot.rms > -12, 'guadagno esagerato: picchi arrotondati, niente taglio netto', JSON.stringify(hot));
  ok(await p.evaluate(() => INPUT.clipN > 0 || document.querySelector('.toast') !== null), 'si accorge della saturazione');
  // profilo: cambio impostazioni, poi «ricollego» il microfono → tornano quelle salvate
  await p.evaluate(async () => { S.settings.nsAi = false; S.settings.hum = false; setMicGain(3); await initMic(); await INPUT.recall(); });
  const r = await p.evaluate(() => ({ g: S.settings.micGain, ai: S.settings.nsAi, hum: S.settings.hum }));
  ok(r.g === g && r.ai && r.hum, 'ricollegando il microfono tornano le sue regolazioni', JSON.stringify(r));
  // microfono muto: non inventa regolazioni
  await p.evaluate(() => { __mic.voice(0); __mic.noise(0); __mic.hum(0); DEV.open ? DEV.open() : ($('devModal').hidden = false); });
  await p.evaluate(() => { $('devModal').hidden = false; }); await p.click('#inAuto'); await p.waitForTimeout(500); await p.waitForFunction(() => !$('inAuto').disabled, null, { timeout: 30000 });
  t = await p.evaluate(() => $('inOut').textContent); ok(/Non ti ho sentito/.test(t) && !(await p.$('#inApply')), 'microfono muto: lo dice e non propone niente', t.slice(0, 90));
  console.log('ERRS', JSON.stringify(errs));
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0);
})();
