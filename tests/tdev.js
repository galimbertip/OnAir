// Prova V5.2.1 — in Dispositivi solo quelli collegati davvero. node tdev.js [porta]
const { chromium } = require('playwright');
const port = process.argv[2] || 8779;
const fake = `(() => {
  const D = (kind, id, label, g) => ({ kind, deviceId: id, label, groupId: g || id, toJSON() { return this; } });
  window.__devs = [
    D('audioinput', 'default', 'Predefinito'), D('audioinput', 'usb1', 'Microfono USB (0c76:161f)', 'g1'), D('audioinput', 'jack', 'Audio interno Stereo analogico', 'g2'),
    D('audioinput', 'mon', 'Monitor di Audio interno Stereo analogico', 'g2'), D('audioinput', 'mix', 'Missaggio stereo (Realtek(R) Audio)', 'g3'),
    D('audioinput', 'usb1b', 'Microfono USB (0c76:161f)', 'g1'), D('audioinput', 'ec', 'Echo-Cancel Source', 'g4'),
    D('audiooutput', 'default', 'Predefinita'), D('audiooutput', 'spk', 'Altoparlanti (Realtek)', 'g5'), D('audiooutput', 'vb', 'CABLE Input (VB-Audio Virtual Cable)', 'g6'),
    D('videoinput', 'cam1', 'HD WebCam', 'g7'), D('videoinput', 'obs', 'OBS Virtual Camera', 'g8') ];
  navigator.mediaDevices.enumerateDevices = async () => window.__devs.slice();
  const orig = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  window.__opened = [];
  navigator.mediaDevices.getUserMedia = async (c) => {
    if (!c || !c.audio || c.video) return orig(c);
    const id = c.audio.deviceId && c.audio.deviceId.exact; window.__opened.push(id || 'default');
    const ac = new AudioContext({ sampleRate: 48000 }); await ac.resume(); const d = ac.createMediaStreamDestination(); d.channelCount = 1;
    if (id !== 'jack') { const nb = ac.createBuffer(1, 48000, 48000), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * 0.002; const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; s.connect(d); s.start(); }
    return d.stream; };
})()`;
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ok = (c, m, x = '') => console.log((c ? 'OK ' : 'FAIL ') + m + (x ? '  ' + x : ''));
  const errs = []; const p = await (await b.newContext()).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(fake);
  await p.goto(`http://localhost:${port}/index.html`); await p.click('#bootBtn');
  await p.waitForFunction(() => !$('devModal').hidden && !DEV.probing && $('dMic').options.length > 0, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  const opts = (id) => p.evaluate((id) => [...$(id).options].map(o => o.textContent), id);
  let mic = await opts('dMic'), out = await opts('dOut'), cam = await opts('dCam');
  ok(mic.length === 2 && mic[0] === 'Predefinito di sistema' && /Microfono USB/.test(mic[1]), 'microfoni: solo quello collegato davvero', JSON.stringify(mic));
  ok(!mic.some(t => /Monitor|Missaggio|Echo|interno/.test(t)), 'fuori «Monitor di…», «Missaggio stereo», anti-eco e la presa jack vuota');
  ok(!out.some(t => /CABLE/.test(t)) && out.some(t => /Altoparlanti/.test(t)), 'uscite: fuori il cavo virtuale', JSON.stringify(out));
  ok(!cam.some(t => /OBS/.test(t)) && cam.some(t => /HD WebCam/.test(t)), 'webcam: fuori quella virtuale', JSON.stringify(cam));
  const hid = await p.evaluate(() => $('devHid').hidden ? '' : $('devHid').textContent); ok(/Nascosti/.test(hid), 'dice cosa ha nascosto', hid.slice(0, 120));
  ok(await p.evaluate(() => E.micOk && /MIC OK/.test($('micPill').textContent)), 'il microfono funziona come prima');
  // la spunta mostra tutto
  await p.check('#devAll'); await p.waitForTimeout(800); mic = await opts('dMic');
  ok(mic.length === 7, 'con la spunta si vedono tutti', mic.length + ' voci');
  await p.uncheck('#devAll'); await p.waitForTimeout(800);
  // il dispositivo in uso non sparisce mai, anche se virtuale
  await p.evaluate(async () => { S.settings.micId = 'mix'; saveSettings(); await initMic(); await DEV.refresh(); }); await p.waitForTimeout(600); mic = await opts('dMic');
  ok(mic.some(t => /Missaggio stereo.*\(virtuale\)/.test(t)) && await p.evaluate(() => $('dMic').value === 'mix'), 'quello in uso resta in elenco, segnato «(virtuale)»', JSON.stringify(mic));
  await p.evaluate(async () => { S.settings.micId = ''; saveSettings(); await initMic(); });
  // colleghi qualcosa al jack: «devicechange» → riprova e compare
  const before = await p.evaluate(() => __opened.length);
  await p.evaluate(() => { const gum = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = async (c) => { if (c && c.audio && c.audio.deviceId && c.audio.deviceId.exact === 'jack') c.audio.deviceId.exact = 'jack2'; return gum(c); }; navigator.mediaDevices.dispatchEvent(new Event('devicechange')); });
  await p.waitForTimeout(500); await p.waitForFunction(() => !DEV.probing, null, { timeout: 15000 }); await p.waitForTimeout(800); mic = await opts('dMic');
  ok(mic.some(t => /Audio interno/.test(t)), 'quando colleghi il microfono al jack compare da solo', JSON.stringify(mic));
  // a parte il collegamento, non riapre i microfoni ogni volta
  await p.evaluate(() => DEV.refresh()); await p.waitForTimeout(800); const n1 = await p.evaluate(() => __opened.length); await p.evaluate(() => DEV.refresh()); await p.waitForTimeout(800);
  ok(await p.evaluate(() => __opened.length) === n1, 'non riapre i microfoni già controllati');
  console.log('ERRS', JSON.stringify(errs));
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0);
})();
