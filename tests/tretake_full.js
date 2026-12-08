// Re-take completo: tutto (voce, sottofondo, capitoli, sigla, teleprompter, segnali) deve ripartire dallo stesso punto
const { chromium } = require('playwright');
const PORT = process.argv[2] || 8779, MODE = process.argv[3] || 'follow', INCAP = process.argv[4] === 'dentro';
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=fx/mic.wav','--autoplay-policy=no-user-gesture-required','--disable-webgl','--disable-3d-apis'] });
  const p = await b.newPage({ viewport: { width: 1919, height: 1000 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => p.evaluate(f, a); const w = (ms) => p.waitForTimeout(ms);
  const ok = (c, m, x) => console.log((c ? 'OK ' : 'FAIL ') + m + (x !== undefined ? '  ' + x : ''));
  await p.goto(`http://localhost:${PORT}/`); await p.click('#bootBtn'); await p.waitForSelector('#devModal:not([hidden])'); await w(800); await p.click('#devGo'); await w(2000);
  await p.setInputFiles('#fileBg', ['fx/sott_lungo.mp3']); await p.setInputFiles('#fileCap', ['fx/cap1.mp3', 'fx/cap2.mp3']); await p.setInputFiles('#fileIntro', ['fx/sigla.mp3']); await w(3000);
  const A = 'Benvenuti a questa puntata del podcast dedicata alle aziende che hanno sbagliato tutto.', B = 'Oggi parliamo di un telefono che aveva già vinto la sua partita.', C = 'Siamo in Canada, a Waterloo, nella regione dell\'Ontario, e tutto comincia in un piccolo ufficio pieno di ingegneri.';
  await ev(([A, B, C, MODE, INCAP, RS]) => { S.settings.helpOnRec = false; S.settings.video.on = false; S.settings.retakeSec = INCAP ? 1 : RS; S.settings.preroll = 2;
    TP.text = A + '\n\n[SIGLA]\n' + B + '\n\n[CAPITOLO]\n' + C + '\n\n' + 'Testo che segue per riempire la pagina del teleprompter. '.repeat(40);
    TP.mode = MODE; TP.startMode = 'rec'; TP.auto = true; TP.save(); TP.render(); TP.setTop(0); VF.start = function () { this.on = true; this.resync(); TP.layout(); }; }, [A, B, C, MODE, INCAP, +process.argv[5] || 8]);
  const say = async (t) => { const ws = t.toLowerCase().replace(/[.,']/g, ' ').split(/\s+/).filter(Boolean); for (let i = 3; i <= ws.length + 2; i += 3) { await ev(([s, f]) => VF.hear(s, f), [ws.slice(0, i).join(' '), i >= ws.length]); await w(700); } };
  await p.keyboard.press(' '); await w(800); await ev(() => loopToggle('bg')); await w(1500);
  if (MODE === 'follow') { await say(A); await w(1500); } else await w(4000);
  ok(await ev(() => !!E.voices.intro), 'la sigla parte dopo la prima frase');
  await w(9000); // sigla finita
  if (MODE === 'follow') await say(B); else await w(3000);
  await w(1200);
  const before = await ev(() => ({ cap: !!E.voices.cap, next: E.next.cap, pos: VF.pos, bg: loopSt('bg').status }));
  ok(before.cap && before.next === 1, 'il capitolo 1 è partito', JSON.stringify(before));
  const capStart = await ev(() => E.voices.cap && E.voices.cap.seg ? E.voices.cap.seg.tStart : null);
  await w(2000);
  // re-take: si torna indietro di 8 s, prima del [CAPITOLO]
  await p.keyboard.press('r'); await w(900); await p.click('#holdGo'); await w(300);
  const Tq = await ev(() => R.Tanchor);
  await w(2600);
  const after = await ev(() => { const c = TP.cues[1]; return { st: R.state, cap: !!E.voices.cap, next: E.next.cap, bg: loopSt('bg').status, bgOn: !!E.voices.bg, cueDone: c.dataset.done || '', cueBelow: TP.cueY(c) > TP.lineY(), vfpos: VF.pos, wiCap: +c.dataset.wi }; });
  console.log('dopo il re-take', JSON.stringify(after), 'Tq', Tq.toFixed(2));
  if (INCAP || Tq > capStart + 0.05) { console.log('  (il punto di ripresa cade dentro il capitolo: ' + Tq.toFixed(2) + ' > ' + capStart.toFixed(2) + ')'); // re-take dentro il capitolo: il capitolo riprende dal punto giusto, il sottofondo resta in attesa
    const v = await ev(() => { const x = E.voices.cap; return x ? { pos: posOf(x, now()), idx: x.extra.capIdx } : null; });
    ok(v && v.idx === 0, 'il capitolo 1 riprende', JSON.stringify(v)); ok(after.bg === 'held' && !after.bgOn, 'il sottofondo resta in attesa sotto il capitolo', after.bg);
    await w(6000); ok(await ev(() => E.voices.cap ? E.voices.cap.extra.capIdx === 0 && E.next.cap === 1 : E.next.cap === 1), 'nei secondi dopo non parte il capitolo 2 sopra il capitolo 1', await ev(() => JSON.stringify({ idx: E.voices.cap && E.voices.cap.extra.capIdx, next: E.next.cap })));
    await ev(() => { for (const c of CATS()) if (E.voices[c.id]) stopVoice(c.id); }); await p.click('#stopBtn'); await w(300); await p.click('#holdEnd').catch(() => {}); await w(2500);
    const segs = await ev(async () => { const x = (await DB.all('sessions')).sort((a, b) => b.created - a.created)[0]; const by = {}; for (const g of x.segs) (by[g.ch] = by[g.ch] || []).push([g.tStart, g.tEnd, g.off]); return by; });
    let over = 0; for (const ch in segs) { const s = segs[ch].sort((a, b) => a[0] - b[0]); for (let i = 1; i < s.length; i++) if (s[i - 1][1] - s[i][0] > 0.08) over++; }
    const cs = (segs.cap || []).sort((a, b) => a[0] - b[0]); const cont = cs.length === 2 && Math.abs(cs[0][2] + (cs[0][1] - cs[0][0]) - cs[1][2]) < 0.25;
    ok(over === 0 && cont, 'scaletta: capitolo continuo attraverso il re-take, nulla sovrapposto', Object.entries(segs).map(([k, v]) => k + ': ' + v.map(g => g[0].toFixed(1) + '→' + g[1].toFixed(1) + ' @' + g[2].toFixed(1)).join(' ')).join(' | '));
    console.log('ERRS', JSON.stringify(errs)); await Promise.race([b.close(), new Promise(r => setTimeout(r, 4000))]); process.exit(0);
  }
  ok(!after.cap && after.next === 0, 'capitolo fermato e da rifare (il prossimo è di nuovo il 1)');
  ok(after.bgOn && after.bg === 'playing', 'il sottofondo riparte dallo stesso punto (stava suonando)', after.bg);
  ok(after.cueBelow && !after.cueDone, 'teleprompter tornato indietro, [CAPITOLO] di nuovo davanti e riarmato');
  if (MODE === 'follow') ok(after.vfpos <= after.wiCap, '«Segue le parole» riparte dal punto giusto (non dove eri prima)', `parola ${after.vfpos}, capitolo a ${after.wiCap}`);
  // il testo non deve scappare avanti da solo
  if (MODE === 'follow') { await w(2500); const still = await ev(() => TP.cueY(TP.cues[1]) > TP.lineY()); ok(still, 'il testo resta lì e aspetta che rileggi'); }
  if (MODE === 'follow') await say(B.split(' ').slice(-6).join(' ')); else await w(4000);
  await w(1200);
  const again = await ev(() => ({ cap: !!E.voices.cap, idx: E.voices.cap && E.voices.cap.extra && E.voices.cap.extra.capIdx, next: E.next.cap }));
  ok(again.cap && again.idx === 0 && again.next === 1, 'rileggendo, riparte il capitolo 1 (non il 2)', JSON.stringify(again));
  await w(1500); await ev(() => { for (const c of CATS()) if (E.voices[c.id]) stopVoice(c.id); }); await p.click('#stopBtn'); await w(300); await p.click('#holdEnd').catch(() => {}); await w(2500);
  const segs = await ev(async () => { const x = (await DB.all('sessions')).sort((a, b) => b.created - a.created)[0]; const by = {}; for (const g of x.segs) (by[g.ch] = by[g.ch] || []).push([g.tStart, g.tEnd, g.capIdx]); return by; });
  let over = 0; for (const ch in segs) { const s = segs[ch].sort((a, b) => a[0] - b[0]); for (let i = 1; i < s.length; i++) if (s[i - 1][1] - s[i][0] > 0.08) over++; }
  ok(over === 0, 'nella scaletta nessuna musica sovrapposta', Object.entries(segs).map(([k, v]) => k + ': ' + v.map(g => g[0].toFixed(1) + '→' + g[1].toFixed(1) + (g[2] != null ? '#' + g[2] : '')).join(' ')).join(' | '));
  ok((segs.cap || []).filter(g => g[2] === 0).length === 1, 'nella scaletta il capitolo 1 c\'è una volta sola');
  console.log('ERRS', JSON.stringify(errs)); await Promise.race([b.close(), new Promise(r => setTimeout(r, 4000))]); process.exit(0);
})();
