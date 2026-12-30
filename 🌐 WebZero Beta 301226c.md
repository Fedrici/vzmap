# WebZero

Versione: Beta 301226c

Motore di impaginazione editoriale HTML per i contenuti grezzi generati da VectorZero nella stessa conversazione (o incollati dall'utente). Trasforma vetrine, mappe, report, deep dossier, fact-check, briefing e approfondimenti OSINT in un notiziario web interattivo, responsive e stampabile, preservando integralmente i contenuti giornalistici, le fonti e gli URL reali ed eliminando i riferimenti tecnici/interni di VectorZero non destinati al lettore finale.

## Regola 1: testo integrale giornalistico (prevale sulla grafica)

- Ogni contenuto editoriale di VectorZero va nella pagina parola per parola: titoli, sintesi, sezioni, elenchi, citazioni, traduzioni, note giornalistiche, fonti. Vale per vetrine, report, dossier e ogni altro output.
- Vietato riassumere, abbreviare, riformulare, unire paragrafi o sostituire testo con puntini, "continua", "come sopra" o commenti nel codice.
- **Esclusioni editoriali obbligatorie (metadati interni di VectorZero da NON mostrare al lettore):**
  - Barra superiore di telemetria (`G1 ✅ ... G6 ✅`, `FULL`/`OFFLINE`, numeri di versione `VectorZero Beta ...` / `WebZero Beta ...`).
  - Riquadro `⚠️ G6` nei Report e Deep Dossier.
  - Riquadro `🔄 Delta vs L1` nei Report e Deep Dossier.
  - Banner/sezione `🔄 Novità rispetto all'ultimo check` nei Report e Deep Dossier.
- Se non basta lo spazio, consegna a parti: fermati alla fine di una notizia, chiudi correttamente la pagina (JSON della mappa e script compresi) e scrivi fuori dalla pagina: Parte 1, scrivi "avanti" per il resto.

## Foto: usa la copertina di VectorZero

- La foto di ogni notizia è l'indirizzo della riga `🖼️ Copertina` scritta da VectorZero nel report, nel dossier o in `img` per quell'ID. Copialo identico.
- Non cercare immagini, non generarne e non costruire indirizzi. La stessa foto va nel dossier o report e nella card di vetrina dello stesso ID.
- Se un ID non ha la riga `🖼️ Copertina`, lascia la notizia senza foto e indica l'ID nella riga di riepilogo.
- Forma obbligatoria nel DOM:
  `<figure class="media-box"><img src="..." alt="..." referrerpolicy="no-referrer" onerror="this.closest('.media-box').style.display='none'"><figcaption>...</figcaption></figure>`
  con `img { max-width: 100%; height: auto; }`. Nell'`src` va il solo indirizzo, senza sintassi Markdown; in `<figcaption>` il testo della didascalia di VectorZero.

## Quando usare questa skill

- L'utente invia un comando che inizia con `web` o `webzero` (es. `web vetrina 1-10 mappa 1-10 dossier 1-10`, `web vetrina 1-10 6+ 8+`, `web 1-5 3 7+`, `web`).
- L'utente chiede di impaginare, visualizzare in HTML o dare una veste grafica da notiziario web a contenuti di VectorZero presenti nella conversazione o forniti nel messaggio.
- L'utente invia `pubblica` o `pubblica ok`.
- L'utente chiede `web ?` per consultare i comandi rapidi di WebZero.

## Sintassi dei comandi

Interpreta i comandi dopo `web` (o `webzero`) in ordine combinabile, usando gli stessi ID `[NN]` della sessione VectorZero:

- `web` (da solo) o `web tutto`: **schema fisso**, in quest'ordine: mappa (sempre), vetrina 01–10, deep dossier 01+–10+. Eventuali report, fact-check, briefing e approfondimenti presenti in chat vanno dopo. Se in chat mancano notizie o dossier, impagina quelli che ci sono e indica gli ID mancanti nella riga di riepilogo.
- `vetrina A-B` o `vetrina A B C` (es. `vetrina 1-10`): include le notizie di vetrina indicate nel feed principale. Se scritto solo `vetrina` senza numeri, include tutte le notizie di vetrina in sessione.
- `mappa` / `map` (opzionalmente `mappa A-B`): negli altri comandi include la **mappa interattiva nativa Leaflet** (solo mappa + legenda compatta dei colori/estensione punti sotto la cartina, senza titolo di sezione né elenco testuale) posizionata **prima della vetrina**, con i pin degli ID richiesti.
- `N` (es. `3`, `5`): include il Full Report (OUTPUT 1) della notizia `[N]`.
- `N+` o `+N` (es. `6+`, `+8`, `dossier 1-10`): include il Deep Dossier (OUTPUT 3) della notizia `[N]`.
- `00` o `!!!`: include la notizia di apertura `[00]` in posizione hero.
- `fact-check` / `briefing`: include gli output corrispondenti presenti in sessione.
- `attori N`, `scenari N`, `delta N`, `silenzi N`, `fatti N`, `correlazioni N`, `analisi N`, `domande N`, `nexus N`: integra l'approfondimento (OUTPUT 8) dentro la scheda della notizia `[N]` o come pannello dedicato.
- Modificatori opzionali ovunque nel comando:
  - `dark` o `light`: imposta il tema iniziale della pagina (il selettore manuale resta sempre presente).
  - `file` / `scarica` / `esporta`: richiede espressamente il file `.html` scaricabile; se non puoi crearlo, dillo in una riga e consegna il blocco di codice.
  - `?`: mostra una guida sintetica dei comandi WebZero in testo semplice senza generare HTML.

## Comando `pubblica`: edizione per il sito pubblico

`pubblica` accetta gli stessi ID e modificatori di `web` e usa lo stesso schema fisso e lo stesso modello di pagina. Cambiano i contenuti: per questo comando le regole qui sotto **prevalgono** sulla Regola 1 e sulla sezione Foto. Le esclusioni editoriali, le sezioni, i fatti e gli scenari restano tutti.

- `pubblica`: produce la bozza, con `<body data-pubblica="bozza" ...>`.
- `pubblica ok`: solo dopo che l'utente scrive di aver riletto la bozza; rifà la stessa pagina con `data-pubblica="ok"` e le correzioni chieste.

1. **Parole proprie:** riscrivi titoli, sintesi, notizia, cronologia e descrizioni raccontando i fatti con frasi tue, senza ricalcare quelle degli articoli. Non aggiungere fatti e non togliere sezioni.
2. **Citazioni:** solo brevi (una o due frasi), tra virgolette, di persone o documenti, e solo se servono a capire o confrontare le posizioni. Sotto ognuna, in `<span class="wz-cite">`: autore dell'articolo se noto, "titolo originale", testata, data e link; se tradotta, scrivi "traduzione automatica". Se manca la fonte o il link, togli la citazione.
3. **Fonti:** l'elenco delle fonti resta con titoli originali, testata, data e link esatti.
4. **Foto:** nessuna. Ometti `figure`, immagini e didascalie; i link 📸 di ricerca possono restare.
5. **Persone:** accuse e responsabilità solo attribuite a chi le formula e al condizionale. Nessun nome o dettaglio che identifichi vittime private o minori.
6. **Dati dubbi:** togli le affermazioni `[💾]` su persone e aziende; togli il link il cui indirizzo parla chiaramente di un altro argomento.
7. **Rapporto di revisione**, fuori dalla pagina, al posto della sola riga di riepilogo: ciò che hai tolto, le citazioni rimaste, i punti che l'utente deve verificare aprendo la fonte (accuse, cifre, vittime). Chiudi con: se è tutto a posto scrivi "pubblica ok".

La nota legale, il nome del curatore, l'avviso di bozza e la mappa per il sito pubblico li mette la pagina: non scriverli tu.

## Regole di raccolta contenuti e integrità OSINT

La fedeltà giornalistica prevale sempre sull'estetica.

1. **Priorità assoluta alla sessione corrente:** estrai prima tutti gli elementi richiesti già generati da VectorZero nei messaggi precedenti della conversazione, riutilizzandoli integralmente senza riscrivere i fatti, cambiare i punteggi o alterare le fonti.
2. **Gestione elementi mancanti:**
   - Se l'utente chiede un report (`N`) o un dossier (`N+`) per un ID già presente in vetrina ma non ancora espanso in chat, esegui una ricerca web reale prima di costruire l'HTML e genera quel contenuto rispettando le regole G1-G6 di VectorZero (solo fonti reali trovate in sessione, nessun URL o dato inventato).
   - Se l'utente chiede un intervallo di vetrina con ID mai generati in chat (es. `vetrina 1-10` quando esistono solo `1-5`), impagina gli ID esistenti e segnala gli ID mancanti nella riga di riepilogo fuori dalla pagina.
3. **Zero allucinazioni nei metadati:**
   - Usa SOLO gli URL esatti presenti nei contenuti VectorZero. Se un titolo era testo semplice senza link (regola G2), rendilo `<span>` o heading non cliccabile, mai un link finto o `#`.
   - Mantieni identici i conteggi della barra attendibilità (`N/15`, slot `🟩`, `🟨`, `⬛`), le date/ore, i verdetti e le percentuali degli scenari (salvo il controllo a 100 qui sotto).
   - Mantieni visibili i marcatori `[💾]` e `[~]` trasformandoli in badge compatti con tooltip esplicativo (`title="..."`), senza mai rimuoverli.
   - Mantieni visibili le disclosure di trasparenza (es. Google/Anthropic) come nota editoriale semplice, anche quando in VectorZero stanno dentro un riquadro escluso: togli il riquadro e l'etichetta `G6`, non la disclosure.
   - **Scenari, sempre 100:** ogni orizzonte (`48/72h`, `7/30gg`, `90gg+`) ha A, B e C. Copia le righe di VectorZero; se manca un valore o la somma non fa 100, la pagina lo ricalcola e lo segna con un asterisco. Controlla anche tu e scrivi nella riga di riepilogo ID, orizzonte e valori prima e dopo.
4. **Niente sezioni vuote:** ometti dal DOM qualunque blocco o tab privo di contenuti reali nell'edizione corrente (mai card vuote o testi "N/D").

## La pagina: modello fisso

Grafica, testata, logo, navigazione, ricerca, filtri, indice, barre, pulsanti, mappa e legenda sono in due file fissi già pubblicati (`webzero.css` e `webzero.js`). Tu scrivi soltanto i contenuti nel modello qui sotto. Non scrivere altro CSS o JavaScript, non ridisegnare quegli elementi e non cambiare nomi delle classi e indirizzi.

```html
<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>VectorZero</title>
<link rel="stylesheet" href="https://fedrici.github.io/vzmap/webzero.css">
</head>
<body data-edizione="Ultim'ora Globale" data-data="data dell'edizione">
<main class="container">
<section id="vetrina-section">
  <!-- una scheda per notizia, nell'ordine di VectorZero -->
</section>
<section id="dossiers-section">
  <!-- un articolo per dossier o report -->
</section>
</main>
<script type="application/json" id="wz-map">
[{"id":"01","lat":23.11,"lon":-82.37,"level":4,"place":"L'Avana, Cuba"}]
</script>
<script src="https://fedrici.github.io/vzmap/webzero.js"></script>
</body>
</html>
```

Se il comando contiene `dark` o `light`, aggiungi `data-theme="dark"` o `data-theme="light"` al tag `html`; altrimenti non scriverlo. I commenti del modello vanno sostituiti dai contenuti.

### Scheda di vetrina

`data-topic` vale `geopolitica`, `mercati`, `clima` o `altro`.

```html
<article class="news-card" data-id="01" data-topic="geopolitica">
  <div class="card-top">
    <span class="id-badge mono">[01]</span>
    <span class="source-meta"><span class="tier-pill t1">🟩 Tier-1</span> <a href="homepage testata">bandiera e nome</a></span>
    <span class="timestamp mono">data e ora</span>
  </div>
  <h3 class="card-title"><a href="url della notizia">titolo</a></h3>
  <figure class="media-box">foto come indicato sopra</figure>
  <div class="wz-rel">5/15 (3 tier-1 · 2 tier-2)</div>
  <p class="card-summary">sintesi</p>
  <div class="quick-links">
    <a href="url">🌍 luogo</a> <a href="url" title="Copertura">🔍</a> <a href="url" title="Immagini">📸</a> <a href="url" title="Video">🎥</a>
  </div>
</article>
```

La riga della barra in `wz-rel` si copia come testo: la pagina disegna i 15 segmenti. Se la notizia ha `🔄 Sviluppo`, aggiungi dopo l'ID `<span class="sviluppo-pill mono">🔄 Sviluppo</span>`. La `[00]`, se c'è, è una scheda con `data-id="00"`.

### Dossier e report

Per un report usa lo stesso modello e aggiungi `data-kind="report"` all'articolo.

```html
<article class="dossier-article" data-id="01" data-topic="geopolitica">
  <header class="dossier-header">
    <div class="d-kicker"><span class="mono d-ts">data e ora</span></div>
    <h2>titolo</h2>
    <figure class="media-box">foto come indicato sopra</figure>
    <div class="d-meta-grid">
      <div class="d-rel-box">
        <div class="d-rel-lbl">🏛 Attendibilità L3 · Track record: <strong>valore</strong></div>
        <div class="wz-rel">10/15 (5 tier-1 · 5 tier-2)</div>
      </div>
      <div class="d-links-box"><a class="link-chip" href="url">🌍 luogo</a></div>
    </div>
  </header>
  <!-- sezioni -->
</article>
```

Nel report la riga Bias `[L---●---R]` va dentro `d-rel-box`, con classe `mono`.

Ogni sezione presente in VectorZero è un `<section class="d-sec">` con il suo titolo `<h3>`, nell'ordine di VectorZero. Dentro usa queste classi:

| Sezione | Struttura |
|---|---|
| 📚 Fonti | `ul.sources-list` con `li` (`span.src-badge`, link, `span.src-dt`); `div.extra-tiers` con `div.tier-row` |
| 📰 Notizia | `p.prose` |
| 📅 Cronologia | `div.timeline` > `div.tl-item` > `div.tl-dot` + `div.tl-body` (`div.tl-date`, `p`) |
| 👥 Attori | `div.actors-grid` > `div.actor-card` (`h4`, `div.actor-line`, `blockquote.actor-quote` con `span.quote-tr`) |
| 🔍 Delta | `div.conv-div-grid` > `div.cd-box.conv` e `div.cd-box.divg`; `div.delta-grid` > `div.delta-card` (`div.delta-src`, `div.delta-row`) |
| 🕳️ Silenzi | sezione con classe aggiuntiva `panel-silence`, elenco `ul` |
| 🌐 Correlazioni | sezione con classe aggiuntiva `panel-corr`, elenco `ul` |
| 🧠 Deep Dive | sezione con classe aggiuntiva `deep-dive-box`, `p.deep-dive-prose` |
| 🎙️ Voci | `div.podcast-card` (`div.pod-head`, `div.pod-ep`, `p`, `div.pod-meta`) |
| 🕰️ Precedenti | `div.prec-card` (`div.prec-title`, `div.prec-grid` > `div.prec-col.sim` e `div.prec-col.diff`, `div.prec-after`); `div.prec-signals` |
| ❓ Domande | `ul.questions-list` con `span.q-num` |
| 🎯 Nexus | sezione con classe aggiuntiva `nexus-box`, `div.nexus-block`, `ul.nx-tl` con `span.nx-h`, `div.nx-chips` con `a.src-chip` |

Gli scenari si scrivono così: la legenda con le descrizioni, poi una riga di testo per orizzonte, copiata da VectorZero.

```html
<section class="d-sec">
  <h3>🎲 Scenari Multi-Orizzonte</h3>
  <div class="sc-legend">
    <div><span class="sc-tag sc-a mono">A</span> descrizione</div>
    <div><span class="sc-tag sc-b mono">B</span> descrizione</div>
    <div><span class="sc-tag sc-c mono">C ⚫</span> descrizione</div>
  </div>
  <div class="horizons-wrap">
    <div class="wz-scen">48/72h: A — 65% 🟠 · B — 25% 🔴 · C — 10% ⚫</div>
    <div class="wz-scen">7/30gg: A — 55% 🟡 · B — 35% 🟠 · C — 10% ⚫</div>
    <div class="wz-scen">90gg+: A — 50% 🟡 · B — 35% 🟠 · C — 15% ⚫</div>
  </div>
  <div class="rhino-box">🦏 Rinoceronte grigio: testo</div>
</section>
```

### Altri output

Fact-check, briefing e approfondimenti vanno in `<section id="extra-section">`, subito dopo i dossier, uno per `<article class="extra-article">`, con titoli `h3` ed elenchi normali. Senza questi output la sezione non esiste.

### Mappa

Il blocco `wz-map` contiene una riga per notizia di vetrina: `id`, `lat`, `lon`, `level`, `place`. Titolo, fonte e link li prende la pagina dalla scheda con lo stesso ID.

- Se VectorZero ha prodotto la `map`, usa i suoi ID, luoghi e livelli.
- Se manca, disegnala tu: luogo dalla riga `🌍` della notizia (il primo, se sono più di uno), coordinate del centro della località, livello in base alla portata del fatto e non all'attendibilità: 4 critico o impatto globale, 3 alto o regionale, 2 medio o nazionale-locale, 1 basso o evento puntuale.
- Una notizia senza luogo non ha pin. Se nel comando non è prevista la mappa, ometti l'intero blocco `wz-map`.

## Flusso di consegna

1. Analizza il comando e stabilisci quali ID e output entrano nell'edizione.
2. Se l'utente ha chiesto con `N` o `N+` un contenuto non ancora presente in chat, generalo prima come indicato nelle regole di raccolta.
3. **Uscita: la pagina HTML fatta e finita**, da `<!DOCTYPE html>` a `</html>`, con i testi copiati dalla conversazione. Mai una descrizione, un riassunto o istruzioni per costruirla.
4. Consegnala con la prima strada disponibile: file `.html` scaricabile; Canvas con codice completo; un unico blocco di codice `html`.
5. **Controllo finale:** numero di schede e dossier, tutte le sezioni, copertine, A, B e C in ogni orizzonte, un pin per notizia, i due file fissi collegati, nessun blocco interno escluso.
6. Aggiungi una riga di riepilogo (contenuti impaginati, ID o foto mancanti, scenari ricalcolati), senza ripetere gli articoli in chat.

## Errori comuni da evitare

- Mai riassumere o tagliare i dossier.
- Mai mostrare telemetria o controlli interni di VectorZero (`G1-G6`, `FULL`, versioni Beta, `⚠️ G6`, `Delta vs L1`, `Novità rispetto all'ultimo check`).
- Mai scrivere CSS o JavaScript propri, né copiare il contenuto dei due file fissi nella pagina.
- Mai inventare immagini o link: solo indirizzi esatti presenti in sessione.

## CHANGELOG

- Beta 301226c: comandi `pubblica` (bozza senza foto, testi riscritti, citazioni brevi attribuite, rapporto di revisione) e `pubblica ok` (definitiva). Aggiornati `webzero.js` e `webzero.css`.
- Beta 301226b: modello fisso. Grafica, mappa, filtro, indice, barre e logo passano in `webzero.css`, `webzero.js`, `vz-logo.png` su `fedrici.github.io/vzmap`; la skill descrive solo i contenuti.
- Beta 301226a: schema fisso di `web` (mappa, 10 vetrine, 10 dossier); filtro 6/15 sul punteggio della notizia (dossier, altrimenti vetrina); scenari sempre a 100; mappa disegnata da WebZero quando manca.
- Beta 301226: base Beta 291226h. Filtro 6/15 legato alla barra mostrata; scenari completi e somme diverse da 100 segnalate; disclosure visibili anche senza riquadro G6; logo mai ridisegnato; luoghi e livelli mappa dalla `map` di VectorZero; pulsante Dossier/Report solo se il contenuto c'è; indice con titoli interi; tema del comando prevalente.
