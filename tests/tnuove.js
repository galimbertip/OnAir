// Prove delle novità 5.0: cestino, copia di sicurezza, anteprima al re-take, punti da rivedere, controllo iniziale, durata, titoli capitoli
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=fx/mic.wav','--autoplay-policy=no-user-gesture-required','--disable-webgl','--disable-3d-apis'] });
  const p = await (await b.newContext({ viewport: { width: 1919, height: 1000 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => p.evaluate(f, a); const w = (ms) => p.waitForTimeout(ms);
  const ok = (c, m, x) => console.log((c ? 'OK ' : 'FAIL ') + m + (x !== undefined ? '  ' + x : ''));
  await p.goto('http://localhost:8779/'); await p.click('#bootBtn'); await p.waitForSelector('#devModal:not([hidden])'); await w(800); await p.click('#devGo'); await w(2000);
  await p.setInputFiles('#fileIntro', ['fx/sigla.mp3']); await w(1500);
  // finta cartella per la copia di sicurezza
  await ev(() => { window.__files = {}; BACKUP.dir = { name: 'Backup OnAir', queryPermission: async () => 'granted', requestPermission: async () => 'granted', getFileHandle: async (n) => ({ createWritable: async () => { const parts = []; return { write: async (b) => parts.push(b), close: async () => { window.__files[n] = new Blob(parts); } }; } }) }; S.settings.backupOn = true; });
  const T = 'Benvenuti a questa puntata.\n\n[SIGLA]\nOggi parliamo di telefoni.\n\n[CAPITOLO]\nLa nascita di Research In Motion. Siamo in Canada, a Waterloo.\n\n' + 'Testo da leggere con calma in puntata. '.repeat(60);
  await ev((T) => { S.settings.helpOnRec = false; S.settings.video.on = true; S.settings.retakeSec = 3; S.settings.preroll = 1; TP.text = T; TP.mode = 'fixed'; TP.speed = 8; TP.startMode = 'rec'; TP.auto = true; TP.save(); TP.render(); TP.setTop(0); }, T);
  await w(1300);
  // durata stimata
  const eta0 = await ev(() => [$('ptEta').textContent, $('ptEta').title]); ok(/⏱ ~\d+ min/.test(eta0[0]) && /sigle e capitoli/.test(eta0[1]), 'durata stimata della puntata', eta0[0] + ' — ' + eta0[1].slice(0, 90));
  // controllo prima di partire: [CAPITOLO] senza file
  await p.keyboard.press(' '); await w(1200);
  const pre = await ev(() => ({ open: !$('preModal').hidden, txt: $('preList').textContent, st: R.state }));
  ok(pre.open && pre.st === 'idle' && /CAPITOLI/i.test(pre.txt), 'controllo prima di partire: segnale senza file', pre.txt.slice(0, 100));
  await p.click('#preNo'); await p.setInputFiles('#fileCap', ['fx/cap1.mp3', 'fx/cap2.mp3']); await w(1500);
  await p.keyboard.press(' '); await w(1500); ok(await ev(() => R.state === 'rec' && $('preModal').hidden), 'tutto a posto: parte subito senza chiedere');
  await w(1200); ok(await ev(() => /mancano/.test($('ptEta').textContent)), 'durante la registrazione: tempo che manca', await ev(() => $('ptEta').textContent));
  // punti da rivedere
  await w(1500); await p.keyboard.press('x'); await w(1500); await p.keyboard.press('x'); await w(200);
  ok(await ev(() => (R.session.marks || []).length === 2), 'tasto X: due punti da rivedere');
  await w(5500); // il [CAPITOLO] arriva sulla riga
  ok(await ev(() => !!E.voices.cap && E.voices.cap.seg && E.voices.cap.seg.title === 'La nascita di Research In Motion'), 'titolo del capitolo preso dal testo', await ev(() => E.voices.cap && E.voices.cap.seg && E.voices.cap.seg.title));
  await w(1500);
  // anteprima al re-take
  const nSnap = await ev(() => SNAP.list.length); ok(nSnap >= 10, 'fotine dell\'inquadratura durante la registrazione', nSnap);
  await p.keyboard.press('r'); await w(900);
  const hv = await ev(() => { const c = $('holdLive'), g = c.getContext('2d'), d = c.width ? g.getImageData(0, 0, c.width, c.height).data : []; let s = 0; for (let i = 0; i < d.length; i += 40) s += d[i]; return { vis: !$('holdVid').hidden, src: !!$('holdSnap').getAttribute('src'), live: s > 0, cap: $('holdSnapCap').textContent }; });
  ok(hv.vis && hv.src && hv.live, 're-take: com\'eri nel punto di ripresa + com\'sei adesso in trasparenza', hv.cap);
  await p.click('#holdGo'); await w(400); ok(await ev(() => !$('vGhost').hidden), 'ripartendo, la sagoma resta sull\'anteprima durante il riascolto');
  await w(4500); ok(await ev(() => $('vGhost').hidden), 'poi sparisce da sola');
  // fine: copia di sicurezza
  await p.click('#stopBtn'); await w(400); await p.click('#holdEnd'); await w(6000);
  const bk = await ev(async () => { const n = Object.keys(window.__files)[0]; const s = (await DB.all('sessions'))[0]; return { n, size: n ? window.__files[n].size : 0, mark: s.backupAt > 0, marks: (s.marks || []).length }; });
  ok(bk.n && bk.size > 50000 && bk.mark, 'copia di sicurezza salvata nella cartella', `${bk.n} · ${(bk.size / 1e6).toFixed(1)} MB`);
  const back = await ev(async (n) => { const { head, items } = await PACK.read(new File([window.__files[n]], n)); return head.kind + ' ' + items.length; }, bk.n); ok(/^session \d+/.test(back), 'la copia si rilegge come sessione', back);
  ok(await ev(() => /🚩 \d+ da rivedere/.test($('sessList').textContent) && /💾 copia salvata/.test($('sessList').textContent)), 'elenco sessioni: 🚩 da rivedere e 💾 copia salvata', 'segni rimasti dopo il re-take: ' + bk.marks);
  // capitoli YouTube col titolo dal testo
  ok(await ev(async () => autoChapters((await DB.all('sessions'))[0]).some(c => c.title === 'La nascita di Research In Motion')), 'capitoli YouTube col titolo dal testo');
  // montaggio: i segni ci sono
  await p.click('.ed-open').catch(async () => { await p.click('.go-mix'); await w(1200); await p.click('.ed-open'); }); await w(1500);
  ok(await ev(() => [...document.querySelectorAll('#edInsp button')].some(b => /^🚩/.test(b.textContent))), 'montaggio: pulsanti per andare ai punti da rivedere');
  await p.keyboard.press('Escape'); await w(600);
  // cestino
  await ev(() => openSessions()); await w(600);
  await p.click('#sessList .del'); await w(600);
  ok(await ev(async () => !document.querySelector('#sessList .del') && /\(1\)/.test($('sessTrash').textContent) && (await DB.all('sessions'))[0].trashed > 0), 'Elimina: la sessione va nel cestino');
  await p.click('#sessTrash'); await w(500); await p.click('#sessList .res'); await w(600); await ev(() => openSessions()); await w(500);
  ok(await ev(() => !!document.querySelector('#sessList .del')), 'Ripristina: torna tra le sessioni');
  await p.click('#sessList .del'); await w(400); await ev(async () => { const s = (await DB.all('sessions'))[0]; s.trashed = Date.now() - 8 * 864e5; await DB.put('sessions', s.id, s); await TRASH.autoPurge(); }); await w(500);
  ok(await ev(async () => (await DB.all('sessions')).length === 0 && (await DB.keys('chunks')).length === 0), 'dopo 7 giorni il cestino si svuota da solo (anche i dati)');
  console.log('ERRS', JSON.stringify(errs)); await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0);
})();
