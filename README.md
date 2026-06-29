# statistik-lernhilfe

Interaktive Lernhilfe für eine schriftliche **Statistik-Klausur** (Rechenklausur).
Läuft komplett offline im Browser — kein Server, keine KI nötig.

## Loslegen
- **Online (GitHub Pages):** einfach die veröffentlichte Seite öffnen — landet automatisch auf dem Dashboard.
- **Lokal:** `index.html` doppelklicken (oder `reference/dashboard.html`).

## Was drin ist
- **Dashboard** (`reference/dashboard.html`) — „Daten-Detektei", 8 Stationen A→H, Fortschritt/XP/Note.
- **Lektionen** (`lessons/`) — 35 Atom-Lektionen mit durchgerechneten Musterbeispielen und „🧮 Lösung aufdecken"-Aufgaben.
- **Karteikarten** (`reference/karteikarten.html`) — 90 Multiple-Choice-Karten im Leitner-System (3 Boxen), Antworten werden gemischt.
- **Block-Bosse & Transfer-Drills** — gewertete Runden + offene Klausuraufgaben mit Schritt-für-Schritt-Lösung.
- **Spickzettel** — Formelsammlung + Verteilungstabellen (z, t, χ²).

Themen: univariate & bivariate Beschreibung, lineare Regression, Indizes & Zeitreihen,
Wahrscheinlichkeit & Verteilungen, Parameterschätzung, Hypothesentests.

## Technik
- Statisches HTML/CSS/JS, Fortschritt im `localStorage` des Browsers.
- Formeln via **KaTeX** (lokal in `reference/vendor/katex/`, kein CDN).
- `.nojekyll` ist nötig, damit GitHub Pages die `_game.js`/`_manifest.js` ausliefert (Dateien mit `_` ).
