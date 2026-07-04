/* ════ Lern-Pipeline v3 · Engine (dual-use Browser/Node) ════
   Note (Abnahmen/Klausuren) + Fortschritt + Coach-Prompt; State-IO.
   v3: XP/Level/Held-Deko entfernt — Theme ist die Inbetriebnahme (Abnahme bestanden
   = Baugruppe online, siehe _shell.js). file://-sicher (kein fetch).
   ⚠️ Deutsche „…"-Quotes NUR in Text, nie als ASCII-" in JS-Strings (bricht Literal). */
(function (root) {
  "use strict";
  // ---- Konstanten (tunebar) ----
  const GAME_NS = "lpv2_game_", LEITNER_NS = "lpv2_leitner_";
  const BOSS_ONLINE_PCT = 80;
  const GRADES = [[95,1.0],[90,1.3],[85,1.7],[80,2.0],[75,2.3],[70,2.7],[65,3.0],[60,3.3],[55,3.7],[50,4.0]];

  // ---- pure: Note ----
  function gradeFromPct(pct){ for (const [p,gr] of GRADES) if (pct>=p) return gr; return 5.0; }
  // lessonsDone ist entweder das alte Objekt-Format {atomId:true} (Rueckwaertskompat.
  // fuer bereits gebaute Module) oder ein Array/Set von Atom-IDs (lp_done_*-Format).
  function _lessonsDoneHas(lessonsDone, atomId){
    if (!lessonsDone) return false;
    if (Array.isArray(lessonsDone)) return lessonsDone.indexOf(atomId) !== -1;
    if (lessonsDone instanceof Set) return lessonsDone.has(atomId);
    return !!lessonsDone[atomId];
  }

  // ---- pure: Fortschritt + Text ----
  function moduleProgress(game, manifest){
    const done = (game && game.lessonsDone) || {};
    const out = { module:{done:0,total:0}, block:{} };
    ((manifest && manifest.blocks) || []).forEach(b => {
      let bd=0, bt=0;
      (b.atoms || []).forEach(a => { bt++; if (_lessonsDoneHas(done, a.id)) bd++; });
      out.block[b.id] = { done:bd, total:bt };
      out.module.done += bd; out.module.total += bt;
    });
    return out;
  }
  function normalizeWhitespace(s){
    return String(s == null ? "" : s)
      .replace(/\r/g, "")
      .split("\n").map(l => l.replace(/[ \t ]+/g, " ").trim())
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  // baut die drei Kontext-Felder + moduleName/content aus Manifest + Standort (pure)
  function ctxFromManifest(manifest, block, atomId, content){
    const blocks = (manifest && manifest.blocks) || [];
    const b = blocks.find(x => x.id === block) || {};
    const atom = (b.atoms || []).find(a => a.id === atomId) || {};
    const blockMap = blocks.map(x => x.id + " " + (x.short || x.title || "") + (x.id === block ? " [HIER]" : "")).join(" · ");
    const location = ("Block " + (block||"") + " (" + (b.short||"") + ") › " + (atom.id||atomId||"") + " " + (atom.title||"")).trim();
    return {
      moduleName: (manifest && manifest.moduleName) || "",
      location: location,
      blockMap: blockMap,
      atomSkelett: atom.skelett || "",
      content: content || ""
    };
  }

  // ---- State-IO (nur Browser) ----
  // Atom-Completion lebt in GENAU EINEM Store: localStorage['lp_done_'+key] (Array von
  // Atom-IDs, key = LP_MANIFEST.module.id) — dieselbe Konvention wie _shell.js. game.lessonsDone
  // ist kein eigener Speicher mehr, sondern wird beim Laden aus lp_done_* eingespiegelt, damit
  // computeXp/moduleProgress/renderProgress unveraendert weiter darueber lesen koennen.
  function _doneStorageKey(key){ return "lp_done_" + key; }
  function _loadDoneArr(key){ try { return JSON.parse(localStorage.getItem(_doneStorageKey(key))) || []; } catch(e){ return []; } }
  function _saveDoneArr(key, arr){ localStorage.setItem(_doneStorageKey(key), JSON.stringify(arr)); }
  function loadGame(key){
    let s; try { s = JSON.parse(localStorage.getItem(GAME_NS+key)) || {}; } catch(e){ s = {}; }
    const done = {}; _loadDoneArr(key).forEach(id => { done[id] = true; });
    s.lessonsDone = done;
    return s;
  }
  function saveGame(key, s){
    const copy = Object.assign({}, s);
    delete copy.lessonsDone; // eigener Store (lp_done_*), nicht in GAME_NS duplizieren
    localStorage.setItem(GAME_NS+key, JSON.stringify(copy));
  }
  function loadLeitner(key){ try { return JSON.parse(localStorage.getItem(LEITNER_NS+key)) || {}; } catch(e){ return {}; } }
  function markLessonDone(key, atom){
    const arr = _loadDoneArr(key);
    if (arr.indexOf(atom) === -1) { arr.push(atom); _saveDoneArr(key, arr); }
    return loadGame(key);
  }
  function recordBoss(key, block, pct){
    const s=loadGame(key); s.boss=s.boss||{};
    const prev=s.boss[block], grade=gradeFromPct(pct);
    if (!prev || pct>prev.bestPct) s.boss[block]={bestPct:pct, grade};
    saveGame(key,s);
    return { grade: s.boss[block].grade, bestPct: s.boss[block].bestPct, online: s.boss[block].bestPct>=BOSS_ONLINE_PCT };
  }
  function recordExam(key, examId, points, maxPoints){
    const s = loadGame(key); s.exam = s.exam || {};
    const pct = Math.round(points / maxPoints * 100), grade = gradeFromPct(pct);
    const prev = s.exam[examId];
    if (!prev || points > prev.bestPoints) s.exam[examId] = { bestPoints:points, maxPoints, bestPct:pct, grade };
    saveGame(key, s);
    return s.exam[examId];
  }
  function loadExamState(key){ return loadGame(key).exam || {}; }

  // ---- BYO-KI: Coach-Prompt (pure) + Inhalts-Extraktion + Kopieren (impure) ----
  function buildAIPrompt(kind, ctx){
    const c = ctx || {};
    const istDrill = kind === "drill";
    const was = istDrill ? "Übungs-Drill" : "Lektion";
    const inhaltWort = istDrill ? "Übungs-Inhalt" : "Lektionsinhalt";
    const losBullet = istDrill
      ? '• Sonst prüf mich direkt: 2–3 Transfer-Fragen zu NEUEN, fremden Szenarien (anwenden\n'+
        '  und bewerten, nicht den Text abfragen), eine nach der anderen.\n'
      : '• Sonst leg direkt los: 2–3 Transfer-Fragen zu NEUEN, fremden Szenarien (anwenden,\n'+
        '  nicht den Text abfragen), eine nach der anderen.\n';
    return (
      'Du bist mein persönlicher Lern-Coach für das Modul "' + (c.moduleName||"") + '".\n'+
      'Aktueller Stand: '+(c.location||"")+'.\n'+
      'Modul-Karte: '+(c.blockMap||"")+'\n'+
      'Kurz-Skelett dieser '+was+': '+(c.atomSkelett||"")+'\n'+
      'Der vollständige '+inhaltWort+' steht unten unter "INHALT".\n\n'+
      'So gehst du vor:\n'+
      '• Habe ich oben schon eine Frage gestellt? Dann beantworte zuerst die — geduldig,\n'+
      '  anschaulich, knapp, mit Beispiel.\n'+
      losBullet+
      '  Danach eine Trennlinie "-----" und: "Oder hast du selbst eine Frage zum Stoff? Dann stell sie einfach."\n'+
      '• Geh auf meine Antworten ein, bohr nach, korrigiere knapp, benenne meine Lücke.\n'+
      'Stil: mündliche Prüfung — Überblick + wesentliche Unterschiede zwischen den Verfahren, kein Auswendiglernen.\n\n'+
      '--- INHALT ---\n'+(c.content||"")
    );
  }
  // Lektionsinhalt aus <main> klonen, UI per Skip-Liste entfernen, eingeklappte <details>
  // bleiben drin (textContent statt innerText), Whitespace normalisieren.
  function collectLessonContent(){
    if (typeof document === "undefined") return "";
    const main = document.querySelector("main");
    if (!main) return "";
    const clone = main.cloneNode(true);
    const SKIP = ".chip, #prog, .lessonnav, .lknav, .aibar, .done, .tpl-banner, .pbtns, .hint, [data-ai-skip], script, style, svg";
    clone.querySelectorAll(SKIP).forEach(n => { if (n.parentNode) n.parentNode.removeChild(n); });
    return normalizeWhitespace(clone.textContent || "");
  }
  function _toast(msg){
    const t = document.createElement("div"); t.textContent = msg;
    t.style.cssText = "position:fixed;left:50%;bottom:1.2rem;transform:translateX(-50%);background:#1a1f35;color:#e8ebf5;border:1px solid #34407a;border-radius:10px;padding:.6rem 1rem;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,.4)";
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  function _copyFallback(text){
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:9999;padding:1rem";
    ov.innerHTML = '<div style="background:#1a1f35;border:1px solid #34407a;border-radius:14px;padding:1rem;max-width:680px;width:100%">'+
      '<p style="color:#e8ebf5;margin:.2rem 0 .6rem;font:600 15px system-ui">Markieren (Strg+C) und in deine KI einfügen:</p>'+
      '<textarea readonly style="width:100%;height:11rem;background:#0c0f1d;color:#e8ebf5;border:1px solid #34407a;border-radius:10px;padding:.6rem;font:13px/1.5 monospace"></textarea>'+
      '<div style="text-align:right;margin-top:.6rem"><button style="font:inherit;background:#10142a;color:#6ea8fe;border:1px solid #34407a;border-radius:10px;padding:.45rem .9rem;cursor:pointer">Schließen</button></div></div>';
    ov.querySelector("textarea").value = text;
    ov.querySelector("button").onclick = () => ov.remove();
    document.body.appendChild(ov);
    const ta = ov.querySelector("textarea"); ta.focus(); ta.select();
  }
  // locator = {block, atom}; baut ctx aus window.LP_MANIFEST + DOM, dann Coach-Prompt.
  function copyForAI(kind, locator){
    const manifest = (typeof window !== "undefined" && window.LP_MANIFEST) || {};
    const loc = locator || {};
    const ctx = ctxFromManifest(manifest, loc.block, loc.atom, collectLessonContent());
    const prompt = buildAIPrompt(kind, ctx);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(prompt).then(
        () => _toast("📋 Kopiert — in deine KI einfügen."),
        () => _copyFallback(prompt));
    } else { _copyFallback(prompt); }
  }

  // Fisher-Yates: liefert eine neu gemischte Kopie (mutiert das Original nicht).
  // Für MC-Antworten (Boss/Karteikarten), damit die richtige Antwort nicht immer
  // an derselben Position steht.
  function shuffle(arr){
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  const API = { GAME_NS, LEITNER_NS, BOSS_ONLINE_PCT,
    gradeFromPct, shuffle,
    moduleProgress, normalizeWhitespace, ctxFromManifest,
    loadGame, saveGame, loadLeitner, markLessonDone, recordBoss, recordExam, loadExamState,
    buildAIPrompt, collectLessonContent, copyForAI };
  if (typeof module !== "undefined" && module.exports) module.exports = API; // Node
  root.Game = API; // Browser (window.Game)
})(typeof window !== "undefined" ? window : globalThis);
