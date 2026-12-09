# Portfolio — Irene Gambuzzi

Sito statico: HTML, CSS e JavaScript senza build. Si pubblica su GitHub Pages con il dominio irenegambuzzi.it.

```
index.html                         homepage
progetti/studio-legale-pennisi.html  pagina progetto (anche modello per le prossime)
css/base.css                       stili comuni a tutte le pagine
css/home.css                       solo homepage
css/progetto.css                   modello delle pagine progetto
js/main.js                         scroll morbido, cursore, otturatore
js/home.js                         movimenti della homepage
js/progetto.js                     movimenti delle pagine progetto
js/vendor/                         GSAP, ScrollTrigger, Lenis (in locale)
fonts/                             Archivo, Cormorant Garamond, Permanent Marker (in locale)
img/  video/                       immagini e video
404.html  robots.txt  sitemap.xml  favicon.svg  CNAME
```

Tutti i testi stanno nell'HTML. La futura versione inglese sarà una copia tradotta delle pagine in `/en/`, con gli stessi CSS e JS. Nelle pagine in `/en/` i percorsi andranno aggiornati, come in `progetti/` (`../css/…`).

## Vedere il sito in locale

Serve un piccolo server: aprendo il file con doppio clic alcuni percorsi non funzionano.

1. Apri il Terminale nella cartella `portfolio`.
2. Scrivi:

   ```
   python3 -m http.server 8000
   ```

3. Apri nel browser http://localhost:8000
4. Per fermarlo: `ctrl + C` nel Terminale.

## Pubblicare su GitHub Pages

1. Su github.com crea un repository pubblico chiamato `portfolio` nell'account `irenegambuzzi` (senza README, è già tutto qui).
2. Nel Terminale, dalla cartella `portfolio`:

   ```
   git remote add origin https://github.com/irenegambuzzi/portfolio.git
   git push -u origin main
   ```

3. Sul repository: **Settings → Pages**. In "Build and deployment" scegli **Deploy from a branch**, ramo `main`, cartella `/ (root)`, e salva.
4. Dopo un paio di minuti il sito è online. Il file `CNAME` dice già a GitHub che il dominio è `irenegambuzzi.it`.

Ogni modifica successiva: `git add -A`, `git commit -m "…"`, `git push`. GitHub ripubblica da solo.

## Collegare irenegambuzzi.it

Dal pannello del registrar (dove hai comprato il dominio), nella gestione DNS:

| Tipo  | Nome            | Valore                       |
|-------|-----------------|------------------------------|
| A     | @ (dominio principale) | 185.199.108.153       |
| A     | @               | 185.199.109.153              |
| A     | @               | 185.199.110.153              |
| A     | @               | 185.199.111.153              |
| CNAME | www             | irenegambuzzi.github.io      |

Facoltativi, per IPv6 (tipo AAAA, nome @): `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.

Togli eventuali altri record A o CNAME su `@` e `www` che puntano altrove (per esempio una pagina "parcheggio" del registrar).

Poi su GitHub, **Settings → Pages**:
1. In "Custom domain" deve comparire `irenegambuzzi.it` (se non c'è, scrivilo e salva).
2. Aspetta che il controllo DNS diventi verde (da pochi minuti a qualche ora).
3. Spunta **Enforce HTTPS**.

## Aggiungere un nuovo progetto

La pagina Pennisi è il modello.

1. Copia `progetti/studio-legale-pennisi.html` e rinominala, per esempio `progetti/bellariva.html`.
2. Nel `<body>` cambia i colori e il logo (un solo punto):

   ```html
   <body class="progetto" style="--p-scuro:#…; --p-medio:#…; --p-chiaro:#…; --p-logo:url('../img/logo-bellariva.png');">
   ```

3. Cambia `<title>`, meta description, i tag `og:` (anche l'immagine 1200×630) e `canonical`.
4. Cambia testi e immagini sezione per sezione. Le sezioni sono indipendenti: se un progetto non ha, per esempio, i telefoni, cancella tutta la `<section class="p-telefoni">` e il resto continua a funzionare. Le sezioni sono: `.p-intro`, `.p-logo`, `.p-colori`, `.p-idea`, `.p-carosello`, `.p-telefoni`, `.p-piano`, `.p-rubriche`, `.p-crediti`. In più ci sono `.p-fogli` (stampati che arrivano sul tavolo uno alla volta, per esempio i menù: la posizione di ogni foglio sta in `data-x`, `data-y`, `data-r`) e `.p-galleria` (foto in orizzontale). Per post quadrati aggiungi `p-carosello--quadrato` e `p-telefoni--quadrato` alla sezione. Esempio completo: `progetti/fishmood.html`. Per i progetti fotografici ci sono anche `.p-grande` (una foto che si apre a tutto schermo), `.p-sequenza` (coppie di foto impaginate come una rivista; aggiungi `p-sequenza__foto--larga` alla prima foto se è orizzontale, `p-sequenza__riga--inversa` per scambiare i lati) e `.p-capitolo` (un titolo che separa due parti della pagina). `.p-fogli--scuro` mette i fogli sul colore scuro. Esempio: `progetti/ristoranti-affrico.html`. Per avere più di tre colori nella sezione colori usa `p-colori__campione--libero` con `style="--c:#…; --t:#fff"` (sfondo e testo): esempio in `progetti/caiarossa.html`. Per un video che parte piccolo e si allarga a tutto schermo usa `.p-video` (esempio: `progetti/joycemag.html`).
5. Ogni immagine ha `width` e `height` reali e un `alt` che descrive cosa si vede.
6. In homepage (`index.html`, sezione Lavori) trasforma la scheda del progetto da `<article class="card … card--presto">` a link:

   ```html
   <a class="card card--w5" href="progetti/bellariva.html" data-cursor="Apri"> … </a>
   ```

   e togli la riga "In arrivo".
7. In fondo alla pagina del progetto precedente, nel blocco "Prossimo lavoro", metti il link e il nome del nuovo.
8. Aggiungi l'indirizzo in `sitemap.xml`.

## Progetti personali

La tesi `progetti/komm-susser-tod.html` usa sezioni pensate per i progetti personali, riutilizzabili:
`.p-soglia` (apertura nera con titolo che compare lettera per lettera), `.p-nebbia` (foto che escono dalla foschia),
`.p-reperti` (dettagli isolati e numerati), `.p-velina` (ritratti dietro un foglio traslucido che si solleva),
`.p-tv` (un vecchio televisore con il video dentro e il pulsante per l'audio), più le varianti scure
`.p-idea--scuro`, `.p-capitolo--scuro`, `.p-galleria--nera`, `.p-fogli--chiaro`.
In homepage il blocco "Progetti personali" (`#progetti-personali`) sta dopo "Fuori orario".

## Preparare un video per il sito

I video della fotocamera pesano troppo. Dal Terminale, nella cartella `portfolio`:

```
swift strumenti/webvideo.swift "percorso/del/video.mp4" video/nome.mp4 1280 1000000
```

Aggiungi `audio` in fondo per tenere la colonna sonora (come per il film della tesi).

Crea una versione larga 1280 px, a circa 1 Mbit/s, senza audio (sul sito i video sono muti): 44 secondi pesano circa 5 MB. Per l'immagine di copertina: `qlmanage -t -s 1280 -o video video/nome.mp4` crea un PNG, da convertire in JPG.

## Privacy e cookie

Il sito non usa cookie e non ha statistiche, quindi non serve il banner. La pagina `privacy.html` spiega cosa succede ai dati (log di GitHub Pages, messaggi via email e WhatsApp) ed è collegata nel piè di pagina di tutte le pagine. Se un giorno aggiungi statistiche (per esempio Google Analytics), un video di YouTube o una mappa di Google, il banner diventa necessario e la pagina va aggiornata.

## Cose da completare

- Logo originale dello Studio Pennisi: sostituisci `img/pennisi-logo.png` (o cambia `--p-logo` nel `<body>`).
- Anno del logo: "Il logo · ANNO" nella pagina Pennisi.
- Musica del film della tesi: "MUSICA DA-INSERIRE" nei crediti di `progetti/komm-susser-tod.html`.
