# statistik-lernhilfe

Interaktive Lernhilfe für eine schriftliche **Statistik-Klausur** (Rechenklausur).
Läuft komplett offline im Browser — kein Server, keine KI nötig.

## Loslegen
- **Online (GitHub Pages):** einfach die veröffentlichte Seite öffnen — landet automatisch auf dem Hub.
- **Lokal:** `index.html` doppelklicken.

## Was drin ist
- **Hub** (`index.html`) — einzige Einstiegsseite: Karte aller Blöcke mit Online-Badges, direkt shell-gerendert.
- **Block 0 „Das große Bild"** — Pflicht-Einstieg vor den Fach-Blöcken: 0.1 Das Modul als Prozess ·
  0.2 Daten beschreiben (A–D) · 0.3 Den Zufall verstehen (E) · 0.4 Vom Sample aufs Ganze (F–H).
- **Leitprojekt „Daten-Detektei"** — ein unbekannter Datensatz wird Station für Station (Block A→H)
  aufgeklärt; jede Lektion ist ein Schritt daran.
- **Lektionen** (`lessons/`) — 39 Atom-Lektionen (4 in Block 0 + 35 in A–H) mit durchgerechneten
  Musterbeispielen und „🧮 Lösung aufdecken"-Aufgaben.
- **Karteikarten** (`reference/karteikarten.html`) — Multiple-Choice-Karten im Leitner-System (3 Boxen), Antworten werden gemischt.
- **Abnahmen** (`reference/boss-<block>.html`) — Blocktest je Baugruppe: gewertete MC-Runde,
  ab ≥ 80 % geht die Baugruppe **online** (kein XP/Level). Dazu offene Transfer-Drills mit
  Klausuraufgaben und Schritt-für-Schritt-Lösung.
- **Spickzettel** — Formelsammlung + Verteilungstabellen (z, t, χ²).

Themen: univariate & bivariate Beschreibung, lineare Regression, Indizes & Zeitreihen,
Wahrscheinlichkeit & Verteilungen, Parameterschätzung, Hypothesentests.

## Technik
- Statisches HTML/CSS/JS, Fortschritt im `localStorage` des Browsers.
- Formeln via **KaTeX** (lokal in `reference/vendor/katex/`, kein CDN).
- `.nojekyll` ist nötig, damit GitHub Pages die `_game.js`/`_manifest.js` ausliefert (Dateien mit `_` ).
