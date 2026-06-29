/* ════ Lern-Pipeline v2.3 · Gamification-Engine (dual-use Browser/Node) ════
   Pure Funktionen für XP/Level/Note + Fortschritt + Coach-Prompt; State-IO + DOM-Helfer.
   Werte tunebar. file://-sicher (kein fetch).
   ⚠️ Deutsche „…"-Quotes NUR in Text, nie als ASCII-" in JS-Strings (bricht Literal). */
(function (root) {
  "use strict";
  // ---- Konstanten (tunebar) ----
  const GAME_NS = "lpv2_game_", LEITNER_NS = "lpv2_leitner_";
  const XP = { lesson:50, box2:10, box3:20, archived:30, boss:200, bossTopBonus:100 };
  const LEVEL_STEP = 500, BOSS_ONLINE_PCT = 80;
  const GRADES = [[95,1.0],[90,1.3],[85,1.7],[80,2.0],[75,2.3],[70,2.7],[65,3.0],[60,3.3],[55,3.7],[50,4.0]];

  // ---- pure: XP/Level/Note ----
  function gradeFromPct(pct){ for (const [p,gr] of GRADES) if (pct>=p) return gr; return 5.0; }
  function levelFromXp(xp){ return Math.floor(xp/LEVEL_STEP)+1; }
  function computeXp(game, leitner){
    let xp = 0;
    xp += Object.keys((game&&game.lessonsDone)||{}).length * XP.lesson;
    for (const id in (leitner||{})) {
      const c = leitner[id];
      if (c.archived) xp += XP.box2 + XP.box3 + XP.archived;
      else if (c.box >= 3) xp += XP.box2 + XP.box3;
      else if (c.box >= 2) xp += XP.box2;
    }
    for (const b in ((game&&game.boss)||{})) {
      const bo = game.boss[b];
      if (bo.bestPct >= BOSS_ONLINE_PCT) { xp += XP.boss; if (bo.grade <= 1.3) xp += XP.bossTopBonus; }
    }
    return xp;
  }
  function blockOnline(game, block){ const bo=(game.boss||{})[block]; return !!bo && bo.bestPct>=BOSS_ONLINE_PCT; }

  // ---- pure: Fortschritt + Text (v2.3) ----
  function moduleProgress(game, manifest){
    const done = (game && game.lessonsDone) || {};
    const out = { module:{done:0,total:0}, block:{} };
    ((manifest && manifest.blocks) || []).forEach(b => {
      let bd=0, bt=0;
      (b.atoms || []).forEach(a => { bt++; if (done[a.id]) bd++; });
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
  function loadGame(key){ try { return JSON.parse(localStorage.getItem(GAME_NS+key)) || {}; } catch(e){ return {}; } }
  function saveGame(key, s){ localStorage.setItem(GAME_NS+key, JSON.stringify(s)); }
  function loadLeitner(key){ try { return JSON.parse(localStorage.getItem(LEITNER_NS+key)) || {}; } catch(e){ return {}; } }
  function markLessonDone(key, atom){ const s=loadGame(key); (s.lessonsDone=s.lessonsDone||{})[atom]=true; saveGame(key,s); return s; }
  function recordBoss(key, block, pct){
    const s=loadGame(key); s.boss=s.boss||{};
    const prev=s.boss[block], grade=gradeFromPct(pct);
    if (!prev || pct>prev.bestPct) s.boss[block]={bestPct:pct, grade};
    saveGame(key,s);
    return { grade: s.boss[block].grade, bestPct: s.boss[block].bestPct, online: s.boss[block].bestPct>=BOSS_ONLINE_PCT };
  }
  function overallGrade(game){
    const gs=Object.values(game.boss||{}).map(b=>b.grade); if(!gs.length) return null;
    return Math.round(gs.reduce((a,b)=>a+b,0)/gs.length*10)/10;
  }

  // ---- Block-Status + DOM-Render-Helfer ----
  function blockState(game, block, order){
    if (blockOnline(game, block)) return "online";
    const firstOpen = order.find(b => !blockOnline(game, b));
    return block === firstOpen ? "current" : "locked";
  }
  function renderChip(el, key, ctx){ // ctx = {block, atom}
    const s=loadGame(key), xp=computeXp(s, loadLeitner(key));
    el.innerHTML =
      '<a class="chip-home" href="../reference/dashboard.html">↩ Werk</a>'+
      '<span class="chip-loc">Block '+ctx.block+' · '+ctx.atom+'</span>'+
      '<span class="chip-xp">⚡ '+xp+' · ★ Lvl '+levelFromXp(xp)+'</span>';
  }
  // dünne Modul-Leiste + Label "Block X b/bt · Modul m/mt"; el ist ein eigener Container
  function renderProgress(el, key, block, manifest){
    if (!el) return;
    const p = moduleProgress(loadGame(key), manifest);
    const m = p.module, b = p.block[block] || { done:0, total:0 };
    const pct = m.total ? Math.round(m.done / m.total * 100) : 0;
    el.innerHTML =
      '<div class="lp-bar"><div class="lp-fill" style="width:'+pct+'%"></div></div>'+
      '<div class="lp-lbl">Block '+block+' '+b.done+'/'+b.total+' · Modul '+m.done+'/'+m.total+'</div>';
  }
  function markDoneButton(el, key, atom, onDone){
    const done = !!(loadGame(key).lessonsDone||{})[atom];
    el.innerHTML = done
      ? '✓ Raum abgeschlossen (+'+XP.lesson+' XP)'
      : '<button class="done-btn">✓ Raum abschließen (+'+XP.lesson+' XP)</button>';
    const btn = el.querySelector("button");
    if (btn) btn.onclick = () => {
      markLessonDone(key, atom);
      markDoneButton(el, key, atom, onDone);
      if (typeof onDone === "function") onDone();
    };
  }

  // ---- BYO-KI: Coach-Prompt (pure) + Inhalts-Extraktion + Kopieren (impure) ----
  function buildAIPrompt(kind, ctx){
    const c = ctx || {};
    const istDrill = kind === "drill";
    const was = istDrill ? "Übungs-Drill" : "Lektion";
    const inhaltWort = istDrill ? "Übungs-Inhalt" : "Lektionsinhalt";
    const losBullet = istDrill
      ? '• Sonst stell mir 2–3 klausurnahe RECHENAUFGABEN mit neuen Zahlen, eine nach der anderen.\n'+
        '  Verlange den vollständigen Rechenweg mit Zwischenschritten, nicht nur das Ergebnis.\n'
      : '• Sonst leg direkt los: rechne EIN Musterbeispiel Schritt für Schritt vor, dann gib mir\n'+
        '  eine ähnliche Aufgabe mit neuen Zahlen zum Selbstrechnen.\n';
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
      '• Geh auf meine Antworten ein, prüfe Formelwahl und Einsetzen, decke typische Rechenfehler auf, benenne meine Lücke.\n'+
      'Stil: schriftliche Rechenklausur — vollständiger Rechenweg mit Zwischenschritten, korrekte Formeln, am Ende eine ähnliche Aufgabe zum Selbstrechnen.\n\n'+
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

  const API = { GAME_NS, LEITNER_NS, XP, LEVEL_STEP, BOSS_ONLINE_PCT,
    gradeFromPct, levelFromXp, computeXp, blockOnline, shuffle,
    moduleProgress, normalizeWhitespace, ctxFromManifest,
    loadGame, saveGame, loadLeitner, markLessonDone, recordBoss, overallGrade,
    blockState, renderChip, renderProgress, markDoneButton,
    buildAIPrompt, collectLessonContent, copyForAI };
  if (typeof module !== "undefined" && module.exports) module.exports = API; // Node
  root.Game = API; // Browser (window.Game)
})(typeof window !== "undefined" ? window : globalThis);
