const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=fx/mic.wav','--autoplay-policy=no-user-gesture-required','--disable-webgl','--disable-3d-apis'] });
  const p = await (await b.newContext({ viewport: { width: 1919, height: 1000 }, acceptDownloads: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => p.evaluate(f, a); const w = (ms) => p.waitForTimeout(ms);
  const ok = (c, m, x) => console.log((c ? 'OK ' : 'FAIL ') + m + (x !== undefined ? '  ' + x : ''));
  await p.goto('http://localhost:8779/'); await p.click('#bootBtn'); await p.waitForSelector('#devModal:not([hidden])'); await w(800); await p.click('#devGo'); await w(2000);
  await ev(() => { S.settings.helpOnRec = false; S.settings.video.on = false; TP.text = ''; });
  // schermo sempre acceso
  await p.keyboard.press(' '); await w(1500);
  ok(await ev(() => !!GUARD.lock || !('wakeLock' in navigator)), 'mentre registri lo schermo resta acceso', await ev(() => 'wakeLock' in navigator ? (GUARD.lock ? 'blocco attivo' : 'nessun blocco') : 'non supportato qui'));
  // disco pieno
  await ev(() => { const o = DB._tx.bind(DB); window.__tx = DB._tx; DB._tx = (s, m, fn) => m === 'readwrite' && s === 'chunks' ? Promise.reject(new DOMException('quota', 'QuotaExceededError')) : o(s, m, fn); }); await w(2500);
  ok(await ev(() => !$('guardBar').hidden && /Spazio esaurito/.test($('guardBar').textContent)), 'disco pieno durante la registrazione: avviso grande', await ev(() => $('guardBar').textContent.slice(0, 90)));
  await p.click('#guardX'); await w(200); ok(await ev(() => $('guardBar').hidden), 'l\'avviso si chiude con OK');
  await ev(() => { DB._tx = window.__tx; }); // torna normale (metodo del prototipo-oggetto)
  // microfono scollegato
  await ev(() => E.micStream.getAudioTracks()[0].dispatchEvent(new Event('ended'))); await w(600);
  ok(await ev(() => R.state === 'hold' && !$('guardBar').hidden && /microfono si è scollegato/.test($('guardBar').textContent)), 'microfono scollegato: pausa immediata e avviso', await ev(() => R.state));
  await p.click('#guardX'); await p.click('#holdEnd'); await w(3000);
  ok(await ev(() => R.state === 'idle' && !GUARD.lock), 'a fine registrazione lo schermo torna normale');
  // due esportazioni di fila: resta un solo file in memoria
  await p.waitForSelector('#sessModal:not([hidden]) .ex-sp');
  for (let k = 0; k < 2; k++) { await p.click('.ex-sp'); await w(500); await p.waitForFunction(() => !document.querySelector('.ex-sp').disabled, null, { timeout: 120000 }); await w(300); }
  ok(await ev(() => document.querySelectorAll('a.dl').length === 1), 'due esportazioni: il file precedente viene liberato', await ev(() => document.querySelectorAll('a.dl').length));
  // pulizia file non usati
  await p.keyboard.press('Escape');
  await p.setInputFiles('#fileBg', ['fx/sott_corto.mp3']); await w(1500);
  const id = await ev(() => dkList('bg')[0]); await ev((id) => { S.deck.bg = []; saveDeck(); }, id); await w(500);
  console.log('  debug:', await ev(async (id) => { const keys = await DB.keys('files'); return JSON.stringify({ n: keys.length, has: keys.includes(id), id, match: /^f[0-9a-z]{8,}$/.test(id) }); }, id));
  await ev(() => GUARD.cleanFiles()); await w(1500);
  console.log('  dove compare ancora:', await ev(async (id) => { const out = []; for (const x of await DB.all('state')) { const j = JSON.stringify(x, (k, v) => v instanceof Blob ? undefined : v); if (j && j.includes(id)) out.push('state:' + j.slice(0, 120)); } if (JSON.stringify(S.deck).includes(id)) out.push('deck'); if (JSON.stringify(S.settings).includes(id)) out.push('settings'); for (const s of await DB.all('sessions')) if (JSON.stringify(s).includes(id)) out.push('sessione'); return out.join(' | '); }, id));
  console.log('  wakeLock:', await ev(async () => { try { const l = await navigator.wakeLock.request('screen'); await l.release(); return 'ok'; } catch (e) { return e.name + ': ' + e.message; } }));
  ok(await ev(async (id) => !(await DB.get('files', id)), id), 'file tolto dal deck e mai usato: eliminato');
  ok(await ev(async () => { const s = (await DB.all('sessions'))[0]; const ids = [...new Set(s.segs.map(g => g.fileId).filter(Boolean))]; for (const i of ids) if (!(await DB.get('files', i))) return false; return true; }), 'i file usati dalle sessioni restano');
  console.log('ERRS', JSON.stringify(errs)); await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0);
})();
