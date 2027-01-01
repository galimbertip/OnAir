# GPverse OnAir — istruzioni per Claude Code

Studio di registrazione nel browser per il podcast **«GLITCH»** di Paolo Galimberti (app della casa GPverse).
Audio → Spotify; video (con effetto contorni) → YouTube.
Pubblicata su GitHub Pages: https://galimbertip.github.io/OnAir/ (repo `galimbertip/OnAir`, ramo `main` = sito pubblicato).

## Regole di lavoro (vincolanti)
- **Rispondi sempre in italiano**, anche nei messaggi intermedi. Testi dell'app in italiano semplice, rivolti a Paolo (non tecnico sull'audio).
- **Marchio GPverse**: l'app ha la sua icona (microfono + spia «ON AIR», `assets/onair-*`), ma GPverse resta visibile come casa produttrice:
  nel codice (commenti/intestazioni, anche nelle versioni offuscate) e nell'app (firma «Un'app GPverse» all'avvio, GPVERSE in alto, piè di pagina).
- **Leggera**: deve girare bene su PC vecchi (Paolo registra anche su un PC Linux Mint datato). Niente lavoro pesante nel ciclo dei fotogrammi.
- **Mai rompere una registrazione**: ogni modifica a registrazione / re-take / sottofondo / capitoli va collaudata (vedi Prove).
- **Collaudo completo prima di pubblicare**: Paolo chiede esplicitamente un debug completo perché una novità non tocchi altri aspetti.
- Il token GitHub della sincronizzazione resta solo sul dispositivo: mai nei file .onair né nel payload; il repo di sync è privato.
- Commit firmati come autore: `git -c user.name="Paolo Galimberti" -c user.email="galimberti.p@gmail.com" commit …`
  (l'email serve solo come autore, non scriverla altrove).

## Rilascio di una versione (ogni modifica pubblicata)
Versione `V.major.minor.patch`, mostrata nell'app; all'avvio, se è cambiata, l'app mostra le novità. Aggiorna **tutti** questi punti:
1. `onair.js`: `APP.version` e nuova voce in testa all'array `CHANGELOG` (titolo + punti, scritti per Paolo).
2. `CHANGELOG.md` (nuova sezione in alto) e `LEGGIMI.md` (titolo `# GPverse OnAir Vx.y.z` + istruzioni d'uso delle novità).
3. `index.html`: tutte le stringhe `V5.x.y`.
4. `sw.js`: nome della cache `onair-vX.Y.Z` (non cancellare le cache delle altre app GPverse sullo stesso dominio).
5. Prove → commit → `git push origin main` (GitHub Pages si aggiorna da solo).

## Struttura
- `index.html` (interfaccia + CSS), `onair.js` (~5000 righe, tutta la logica), `dock.html` (finestre staccate), `sw.js` (offline), `lib/`, `assets/`.
- Dati in IndexedDB `gpverse-onair` (store: files, state, sessions, chunks). Voce in pezzi Int16 (`ckey(id,i)`), video in gruppi (`vkey`).
- Audio a 48 kHz. Moduli principali in `onair.js`:
  - Motore: `E` (voci/brani: `startVoice`, `startStream` per i brani lunghi via HTMLAudioElement, `loopToggle`, `listPlay`, `singlePlay`, `catAction`), categorie `CATS()`.
  - Registrazione: `R` (stati idle/rec/preroll/hold), `enterHold`, `commitHold` (re-take con pre-roll; i pezzi aperti ripartono con `cont:true`), `recStart`, `recFinish`, `tlAt()`.
  - Teleprompter `TP` (modi fixed/voice/follow), `VF` (segue le parole), segnali nel testo `[SIGLA]`, `[CAPITOLO]`… (`TP.fire` salva `dataset.ft`; al re-take si riarmano solo quelli dopo il punto di ripresa).
  - `DIC` pronuncia, `DOCK` finestre staccate, `CARD`, `SIGV`/`SIGBAR` sigla video, `ED`/`EDIT` montaggio, `NS` pulizia (RNNoise + gate).
  - Protezioni e servizio: `GUARD` (scrittura fallita, spazio, wake lock, microfono perso, file orfani), `TRASH` (cestino 7 giorni), `BACKUP` (copia .onair in una cartella), `SNAP` (anteprima posizione al re-take), `MARK` (tasto X, punti da rivedere), `PRE` (controllo prima di partire), `ETA` (durata stimata).
  - Dispositivi: `DEV` (elenco filtrato: `VIRT` per nome, doppioni, `probe()` = microfoni in silenzio assoluto nascosti; `sig` = cache, azzerata a devicechange/↻; spunta `devAll`).
  - Ingresso: `INPUT` (🪄 regola da solo, profili per microfono, anti-ronzio 50 Hz, avviso saturazione); catena micSrc → `E.pre` (guadagno) → anti-ronzio → RNNoise → gate → `E.micGain` (=1) → registratore con limitatore (2 ms di anticipo, `f0` compensato).
  - Microfono: `MICCH` (canali separati: riconosce controfase/canale muto → voce metallica; `rawDb()` = livello prima dei filtri), `MON` (🎧 ascolto in cuffia, tasto A), diagnosi «🔧 Controlla il microfono» (metallico + volume che va e viene).

## Prove (Playwright, Chromium headless)
Istruzioni complete in `tests/LEGGIMI.md` (come generare con ffmpeg i file finti in `tests/fx/`, da non committare).
```
python3 -m http.server 8779 &     # dalla cartella del progetto
cd tests
node tgiro.js                      # giro completo (18 passaggi)
node tguard.js                     # protezioni
node tretake_full.js 8779 follow   # anche: fixed, "follow dentro", voice
node tretake_stream.js 8779 fx/sott_lungo.mp3
node tstream.js; node tnuove.js; node tmon.js; node tmetal.js; node tmicvol.js; node tmicin.js; node tdev.js
```
Limiti noti dell'ambiente di prova (non sono bug): il wake lock («schermo acceso») è sempre negato in headless;
`tretake_full voice` ogni tanto fallisce «la sigla parte dopo la prima frase» perché il microfono finto emette bip a intermittenza;
gli errori 403 dei Google Fonts dipendono dalla rete bloccata.

## Contesto di Paolo
- A casa PC Linux Mint, in trasferta portatile Windows 11; microfoni: USB e analogico a jack; webcam del portatile.
- Usa Invio per partire, re-take frequenti, sottofondo + capitoli + sigla (anche video) richiamati dal testo.
- Incidenti passati da non ripetere: sottofondo sovrapposto dopo i re-take (4.8.0), capitolo successivo partito col re-take (4.8.2), PC lento in registrazione (RAM).
