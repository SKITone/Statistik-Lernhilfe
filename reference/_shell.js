/* _shell.js — dual-use (Node + Browser). Reine Logik + Render-Strings + (Browser) Mount.
   Lern-Pipeline v3 — EINE Hub-Seite (Hero + Erklaerung + Karte), Block 0 "Das grosse Bild",
   Inbetriebnahme-Theme (Abnahme statt Boss, Baugruppen gehen online), CTA manifest-getrieben. */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function orderedAtoms(manifest) {
    const out = [];
    for (const b of manifest.blocks)
      for (const a of b.atoms)
        out.push({ block: b.id, id: a.id, title: a.title, file: a.file });
    return out;
  }

  /* Hat ein Block eine Abnahme? Default: ja (Datei reference/boss-<id>.html), ausser block.boss === false. */
  function blockHasBoss(block) { return block.boss !== false; }
  function bossFile(blockId) { return 'reference/boss-' + String(blockId).toLowerCase() + '.html'; }
  function landkarteFile(blockId) { return 'lessons/landkarte-' + String(blockId).toLowerCase() + '.html'; }

  /* Stationsreihenfolge (Top-Down): je Block erst die UEBERSICHT (kind 'landkarte'),
     dann alle Atome (kind 'atom'), dann dessen Abnahme (kind 'boss'). Dadurch fuehrt
     der Weiter-Button nach einer Abnahme zur Uebersicht des naechsten Blocks — nie
     direkt ins erste Atom. */
  function orderedStations(manifest) {
    const out = [];
    for (const b of manifest.blocks) {
      out.push({ kind: 'landkarte', block: b.id, id: 'landkarte-' + b.id, title: 'Uebersicht ' + b.id, file: landkarteFile(b.id) });
      for (const a of b.atoms)
        out.push({ kind: 'atom', block: b.id, id: a.id, title: a.title, file: a.file });
      if (blockHasBoss(b))
        out.push({ kind: 'boss', block: b.id, id: 'boss-' + b.id, title: 'Abnahme ' + b.id, file: bossFile(b.id) });
    }
    return out;
  }

  function stats(manifest, doneSet) {
    const blocks = {};
    let mDone = 0, mTotal = 0;
    for (const b of manifest.blocks) {
      let d = 0;
      for (const a of b.atoms) if (doneSet.has(a.id)) d++;
      blocks[b.id] = { done: d, total: b.atoms.length };
      mDone += d; mTotal += b.atoms.length;
    }
    return { module: { done: mDone, total: mTotal }, blocks: blocks };
  }

  function resolveLink(base, file) { return (base || '') + file; }

  /* Root-Pfad zum Modul-Root. base ist massgeblich, wenn gesetzt. reference/-Seiten
     (boss, karteikarten) tragen base:'' (liegen aber eine Ebene tief) -> '../'. Zentraler Fix. */
  function rootPath(page) {
    if (page && page.base) return page.base;
    if (page && (page.type === 'boss' || page.type === 'karteikarten')) return '../';
    return '';
  }

  /* Nachbar-ATOME in Manifest-Reihenfolge (block-uebergreifend). Backward-compat. */
  function neighbors(manifest, atomId) {
    const a = orderedAtoms(manifest);
    const i = a.findIndex(x => x.id === atomId);
    return { prev: i > 0 ? a[i - 1] : null, next: (i >= 0 && i < a.length - 1) ? a[i + 1] : null };
  }

  /* Aktuelle Station aus der PAGE bestimmen (Uebersicht, Atom oder Abnahme). */
  function currentStationIndex(stations, page) {
    if (!page) return -1;
    if (page.atom) return stations.findIndex(s => s.kind === 'atom' && s.id === page.atom);
    if (page.type === 'boss' && page.block)
      return stations.findIndex(s => s.kind === 'boss' && s.block === page.block);
    if (page.type === 'landkarte' && page.block)
      return stations.findIndex(s => s.kind === 'landkarte' && s.block === page.block);
    return -1;
  }

  /* Nachbar-STATIONEN (Atome + Abnahmen) — steuert die grossen prev/next-Buttons. */
  function stationNeighbors(manifest, page) {
    const st = orderedStations(manifest);
    const i = currentStationIndex(st, page);
    if (i < 0) return { prev: null, next: null };
    return { prev: i > 0 ? st[i - 1] : null, next: i < st.length - 1 ? st[i + 1] : null };
  }

  /* Erstes noch nicht erledigtes Atom (fuer Hub-CTA 'Weiter'). */
  function firstUndoneAtom(manifest, doneSet) {
    for (const a of orderedAtoms(manifest)) if (!doneSet.has(a.id)) return a;
    return null;
  }
  /* Allererstes Atom des Moduls (CTA 'Los geht's' / 'Wiederholen'). */
  function firstAtom(manifest) {
    const a = orderedAtoms(manifest);
    return a.length ? a[0] : null;
  }

  function storageKey(manifest) { return 'lp_done_' + manifest.module.id; }
  function loadDone(manifest, storage) {
    try { return new Set(JSON.parse(storage.getItem(storageKey(manifest)) || '[]')); }
    catch (e) { return new Set(); }
  }
  function saveDone(manifest, storage, doneSet) {
    storage.setItem(storageKey(manifest), JSON.stringify(Array.from(doneSet)));
  }
  function toggleDone(manifest, storage, atomId) {
    const s = loadDone(manifest, storage);
    if (s.has(atomId)) s.delete(atomId); else s.add(atomId);
    saveDone(manifest, storage, s);
    return s;
  }

  /* ── Inbetriebnahme-Status (liest Abnahme-Ergebnisse aus dem Game-Store) ──── */
  const ONLINE_PCT = 80;
  function gameStorageKey(manifest) { return 'lpv2_game_' + manifest.module.id; }
  function loadBossState(manifest, storage) {
    try { return (JSON.parse(storage.getItem(gameStorageKey(manifest)) || '{}').boss) || {}; }
    catch (e) { return {}; }
  }
  /* Status einer Baugruppe: 'online' (Abnahme >= 80 %) · 'abnahme' (alle Lektionen
     verstanden, Abnahme offen) · 'arbeit' (angefangen) · 'offline' (unberuehrt). */
  function blockStatus(st, bossState, blockId) {
    const bo = (bossState || {})[blockId];
    if (bo && bo.bestPct >= ONLINE_PCT) return 'online';
    const bs = st.blocks[blockId] || { done: 0, total: 0 };
    if (bs.total && bs.done >= bs.total) return 'abnahme';
    if (bs.done > 0) return 'arbeit';
    return 'offline';
  }
  const STATUS_BADGE = {
    online:  { cls: 'lp-badge-online',  txt: '&#128994; online' },
    abnahme: { cls: 'lp-badge-arbeit',  txt: '&#128295; Abnahme offen' },
    arbeit:  { cls: 'lp-badge-arbeit',  txt: '&#128295; in Arbeit' },
    offline: { cls: 'lp-badge-offline', txt: '&#9898; offline' }
  };

  function hubLabel(manifest) {
    const b = (manifest.module && manifest.module.banner) || {};
    return b.hubLabel || 'Start';
  }

  function renderProgressBar(st) {
    const pct = st.module.total ? Math.round(100 * st.module.done / st.module.total) : 0;
    return '<div class="lp-progress" role="progressbar" aria-valuenow="' + st.module.done
      + '" aria-valuemax="' + st.module.total + '">'
      + '<div class="lp-progress-fill" style="width:' + pct + '%"></div>'
      + '<span class="lp-progress-label">Modul ' + st.module.done + '/' + st.module.total + '</span></div>';
  }

  /* Klickbare Flow-Chips 0->A->...->H (Banner der Unterseiten). */
  function renderFlowChips(manifest, st) {
    const b = manifest.module.banner || {};
    return (b.flow || manifest.blocks.map(x => x.id)).map(function (id) {
      const bs = st.blocks[id] || { done: 0, total: 0 };
      const full = bs.total && bs.done >= bs.total;
      return '<a class="lp-chip' + (full ? ' lp-chip-done' : '') + '" data-block="' + esc(id)
        + '" data-file="' + landkarteFile(id) + '">' + esc(id) + '</a>';
    }).join('<span class="lp-arrow">&rarr;</span>');
  }

  /* Banner mit Titel + Flow-Chips — fuer ALLE Seiten AUSSER der Hub-Seite. */
  function renderBanner(manifest, st) {
    const b = manifest.module.banner || {};
    return '<div class="lp-banner" style="--lp-accent:' + (b.accent || '#6ea8fe') + '">'
      + '<div class="lp-banner-title">' + esc(manifest.module.title) + '</div>'
      + '<div class="lp-banner-sub">' + esc(b.subtitle || '') + '</div>'
      + '<div class="lp-flow">' + renderFlowChips(manifest, st) + '</div></div>';
  }

  /* ── Hub-Zone 2: "So funktioniert dieses Lernpaket" (aus dem Manifest) ────── */
  function renderHowto(manifest, st) {
    const nB = manifest.blocks.length, nL = st.module.total;
    const lp = manifest.module.leitprojekt;
    const intro = lp
      ? '<p class="lp-howto-intro">Alles h&auml;ngt an einem Leitprojekt: <b>' + esc(lp)
        + '</b> &mdash; jede Lektion ist ein Schritt daran.</p>'
      : '';
    const steps = [
      ['&#128506;&#65039;', nB + ' Bl&ouml;cke', 'Das Modul ist in ' + nB + ' Bl&ouml;cke (Themengebiete) geteilt. '
        + 'Block 0 &bdquo;Das gro&szlig;e Bild&ldquo; zeigt zuerst, wie alles zusammenh&auml;ngt &mdash; starte dort.'],
      ['&#128218;', nL + ' Lektionen', 'Jeder Block hat eine &Uuml;bersicht und kurze Lektionen. Am Ende jeder Lektion '
        + 'markierst du &bdquo;verstanden&ldquo; &mdash; das f&uuml;llt deinen Fortschritt.'],
      ['&#128295;', 'Abnahme', 'Jeder Block endet mit einer Abnahme (Test). Ab ' + ONLINE_PCT + '&nbsp;% geht die '
        + 'Baugruppe <b>online</b> &mdash; dein Ziel: das ganze System in Betrieb nehmen.'],
      ['&#127183;', 'Karteikarten', 'Die Leitner-App (unten) wiederholt alle Pr&uuml;fungsfragen in 3 Boxen &mdash; '
        + 'richtig beantwortete steigen auf, falsche kommen &ouml;fter dran.'],
      ['&#128190;', 'Fortschritt', 'Dein Stand wird lokal im Browser gespeichert. Jederzeit schlie&szlig;en und '
        + 'sp&auml;ter weitermachen &mdash; nichts geht verloren.'],
      ['&#129302;', 'Eigene KI (optional)', 'Jede Lektion hat &#128203; &bdquo;F&uuml;r KI kopieren&ldquo; f&uuml;r '
        + 'ChatGPT/Claude &amp; Co. Alles funktioniert aber auch komplett ohne KI.']
    ];
    return '<section class="lp-howto"><h2 class="lp-h2">So funktioniert dieses Lernpaket</h2>' + intro
      + '<div class="lp-howto-grid">' + steps.map(function (s) {
          return '<div class="lp-how"><span class="lp-how-ic">' + s[0] + '</span>'
            + '<span class="lp-how-t">' + s[1] + '</span>'
            + '<span class="lp-how-d">' + s[2] + '</span></div>';
        }).join('') + '</div></section>';
  }

  /* ── Hub-Zone 3: Die Karte (alle Bloecke inkl. Block 0, mit Status-Badges) ── */
  function renderMap(manifest, st, base, bossState) {
    base = base || '';
    return '<section class="lp-stations"><h2 class="lp-h2 lp-stations-h">Die Karte</h2>'
      + '<p class="lp-stations-sub">Die Baugruppen des Systems &mdash; nimm sie der Reihe nach in Betrieb.</p>'
      + manifest.blocks.map(function (blk) {
          const bs = st.blocks[blk.id] || { done: 0, total: 0 };
          const status = blockStatus(st, bossState, blk.id);
          const badge = STATUS_BADGE[status];
          return '<a class="lp-station' + (status === 'online' ? ' lp-station-done' : '') + '" href="'
            + resolveLink(base, landkarteFile(blk.id)) + '">'
            + '<span class="lp-station-id">' + esc(blk.id) + '</span>'
            + '<span class="lp-station-body"><span class="lp-station-title">' + esc(blk.title) + '</span>'
            + (blk.desc ? '<span class="lp-station-desc">' + esc(blk.desc) + '</span>' : '')
            + '</span>'
            + '<span class="lp-station-right"><span class="lp-station-prog">' + bs.done + '/' + bs.total + '</span>'
            + '<span class="lp-badge ' + badge.cls + '">' + badge.txt + '</span></span></a>';
        }).join('')
      + '</section>';
  }

  /* ── Hub-Seite (index.html): Hero + Erklaerung + Karte + Werkzeuge ─────────── */
  function renderFrontpageBody(manifest, st, base, doneSet, bossState) {
    base = base || '';
    const mod = manifest.module;
    const b = mod.banner || {};
    const done = st.module.done;
    // Top-Down: Einstieg und Wiederholung starten bei der UEBERSICHT des ersten Blocks,
    // nie direkt im ersten Atom.
    const firstLk = manifest.blocks.length ? landkarteFile(manifest.blocks[0].id) : 'index.html';
    const cta = done === 0
      ? { label: '&#9654; Los geht\'s', href: resolveLink(base, firstLk) }
      : (function () {
          const nx = doneSet ? firstUndoneAtom(manifest, doneSet) : firstUndoneAtomFromStats(manifest, st);
          return nx
            ? { label: '&#9654; Weiter', href: resolveLink(base, nx.file) }
            : { label: '&#9654; Wiederholen', href: resolveLink(base, firstLk) };
        })();

    const hero = '<section class="lp-hero" style="--lp-accent:' + (b.accent || '#6ea8fe') + '">'
      + '<div class="lp-kicker">' + esc(b.kicker || 'Lernpaket') + '</div>'
      + '<h1 class="lp-hero-title">' + esc((b.emoji ? b.emoji + ' ' : '') + mod.title) + '</h1>'
      + '<p class="lp-hero-sub">' + esc(b.subtitle || '') + '</p>'
      + '<a class="lp-cta" href="' + cta.href + '">' + cta.label + '</a>'
      + '</section>';

    // Werkzeuge: Karteikarten + optionale module.tools
    const tiles = [
      { icon: '&#127183;', title: 'Karteikarten', desc: 'Leitner-System &ndash; schnell wiederholen', file: 'reference/karteikarten.html' }
    ].concat(Array.isArray(mod.tools) ? mod.tools : []);
    const tools = '<div class="lp-tiles">' + tiles.map(function (t) {
      return '<a class="lp-tile" href="' + resolveLink(base, t.file) + '">'
        + '<span class="lp-tile-ic">' + (t.icon || '&#128278;') + '</span>'
        + '<span class="lp-tile-t">' + esc(t.title || '') + '</span>'
        + '<span class="lp-tile-d">' + esc(t.desc || '') + '</span></a>';
    }).join('') + '</div>';

    return hero + renderHowto(manifest, st) + renderMap(manifest, st, base, bossState) + tools;
  }
  // interne Hilfe: erstes Undone anhand stats (ohne doneSet) — Node-/Strukturtests.
  function firstUndoneAtomFromStats(manifest, st) {
    for (const b of manifest.blocks) {
      const bs = st.blocks[b.id] || { done: 0, total: 0 };
      if (bs.done < bs.total) return { block: b.id, id: b.atoms[bs.done].id, title: b.atoms[bs.done].title, file: b.atoms[bs.done].file };
    }
    return null;
  }

  /* Grosse primaere Aktionsleiste (verstanden + naechste Station). */
  function renderPrimaryActions(manifest, page, isDone) {
    const rp = rootPath(page);
    const nb = stationNeighbors(manifest, page);
    let btns = '';
    if (page.type === 'lektion' && page.atom) {
      btns += '<button type="button" class="lp-btn-big lp-verstanden' + (isDone ? ' lp-done' : '')
        + '" data-atom="' + esc(page.atom) + '">'
        + (isDone ? '&#10003; verstanden' : 'Als verstanden markieren') + '</button>';
    }
    if (nb.next) {
      const isBoss = nb.next.kind === 'boss';
      let label;
      if (isBoss) label = '&#128295; Abnahme ' + esc(nb.next.block) + ' &rarr;';
      else if (nb.next.kind === 'landkarte') label = '&#128506;&#65039; &Uuml;bersicht Block ' + esc(nb.next.block) + ' &rarr;';
      else label = (page.type === 'landkarte' ? 'Erste Lektion' : 'Naechste Lektion') + ' &rarr;';
      btns += '<a class="lp-btn-big lp-next-big' + (isBoss ? ' lp-next-boss' : '') + '" href="'
        + resolveLink(rp, nb.next.file) + '">' + label + '</a>';
    }
    return btns ? '<div class="lp-actions">' + btns + '</div>' : '';
  }

  /* Sekundaere, kleinere Navigation (prev · Uebersicht · Abnahme · Hub). */
  function renderNav(manifest, page) {
    const rp = rootPath(page);
    const parts = [];
    const nb = stationNeighbors(manifest, page);
    if (nb.prev) {
      const pl = nb.prev.kind === 'boss' ? '&#128295; Abnahme ' + esc(nb.prev.block)
        : nb.prev.kind === 'landkarte' ? '&Uuml;bersicht ' + esc(nb.prev.block)
        : esc(nb.prev.id);
      parts.push('<a class="lp-nav-prev" href="' + resolveLink(rp, nb.prev.file) + '">&larr; ' + pl + '</a>');
    }
    if (page.block && page.type !== 'landkarte')
      parts.push('<a class="lp-nav-up" href="' + resolveLink(rp, landkarteFile(page.block)) + '">&uarr; Uebersicht</a>');
    if (page.block && page.type !== 'boss')
      parts.push('<a class="lp-nav-boss" href="' + resolveLink(rp, bossFile(page.block)) + '">&#128295; Abnahme</a>');
    parts.push('<a class="lp-nav-home" href="' + resolveLink(rp, 'index.html') + '">&#8962; ' + esc(hubLabel(manifest)) + '</a>');
    return '<nav class="lp-nav">' + parts.join('') + '</nav>';
  }

  /* Backward-compat: einzelner grosser verstanden-Button (Tests / Alt-Aufrufe). */
  function renderVerstanden(page, isDone) {
    return '<button type="button" class="lp-btn-big lp-verstanden' + (isDone ? ' lp-done' : '') + '" data-atom="' + esc(page.atom) + '">'
      + (isDone ? '&#10003; verstanden' : 'Als verstanden markieren') + '</button>';
  }

  const API = { esc, orderedAtoms, orderedStations, blockHasBoss, bossFile, landkarteFile,
                stats, resolveLink, rootPath, neighbors, stationNeighbors, currentStationIndex,
                firstUndoneAtom, firstAtom, storageKey, loadDone, saveDone, toggleDone, hubLabel,
                ONLINE_PCT, gameStorageKey, loadBossState, blockStatus,
                renderProgressBar, renderFlowChips, renderBanner, renderHowto, renderMap,
                renderFrontpageBody, renderPrimaryActions, renderNav, renderVerstanden };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.LPShell = API;
    function mount() {
      const M = window.LP_MANIFEST, P = window.LP_PAGE;
      if (!M || !P) return;
      const done = loadDone(M, window.localStorage);
      const st = stats(M, done);
      const boss = loadBossState(M, window.localStorage);
      const head = document.getElementById('lp-shell-header');
      if (head) {
        // Hub: nur Hero traegt den Titel — KEIN Banner-Titel (keine Doppelung).
        head.innerHTML = (P.type === 'frontpage') ? '' : renderBanner(M, st) + renderProgressBar(st);
      }
      const foot = document.getElementById('lp-shell-footer');
      if (foot) {
        let html = '';
        if (P.type === 'frontpage') {
          html = renderFrontpageBody(M, st, P.base || '', done, boss);
        } else {
          html += renderPrimaryActions(M, P, P.atom ? done.has(P.atom) : false);
          html += renderNav(M, P);
        }
        foot.innerHTML = html;
        const btn = foot.querySelector('.lp-verstanden');
        if (btn) btn.addEventListener('click', function () {
          toggleDone(M, window.localStorage, P.atom);
          mount();
        });
      }
      // Flow-Chips klickbar (Header-Banner der Unterseiten)
      [document.getElementById('lp-shell-header'), document.getElementById('lp-shell-footer')].forEach(function (host) {
        if (!host) return;
        host.querySelectorAll('.lp-chip').forEach(function (c) {
          c.addEventListener('click', function () {
            window.location.href = resolveLink(rootPath(P), c.dataset.file);
          });
        });
      });
    }
    API.refresh = mount;
    document.addEventListener('DOMContentLoaded', mount);
  } else if (typeof window !== 'undefined') {
    window.LPShell = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
