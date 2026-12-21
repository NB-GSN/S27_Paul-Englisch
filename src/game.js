/* ================================================================
   Text-Adventure: Befehle verstehen, Fehler abfangen, Orte, Gegenstände
   ================================================================ */
const CH = [];        // Kapitel (werden in ch1.js … ch5.js eingetragen)
const ITEMS = {};     // Gegenstände im Rucksack
// Verben: kanonisch -> Schreibweisen (mehrteilige zuerst geprüft)
const VERBS = {
  look:["look around", "look", "l"],
  examine:["look at", "look in", "look into", "look under", "look behind", "examine", "inspect", "check", "x", "watch", "study", "observe", "describe"],
  read:["read"],
  take:["pick up", "take", "get", "grab", "collect", "pick"],
  open:["open", "unlock"],
  close:["close", "shut", "lock"],
  use:["switch on", "turn on", "use", "activate", "start", "wake up", "wake", "fly", "repair", "fix", "put on", "wear"],
  talk:["say hello to", "talk to", "talk with", "speak to", "speak with", "chat with", "talk", "speak", "greet", "hello", "hi"],
  ask:["ask"],
  give:["give", "hand"],
  show:["show"],
  go:["go back to", "go back", "go to", "go into", "go in", "go out", "go up", "go down", "go through", "walk to", "walk", "run to", "run", "climb up", "climb down", "climb", "enter", "leave", "exit", "get in", "get into", "get on", "board", "cross", "follow", "go", "move", "jump into", "jump in", "step into"],
  search:["search", "look for", "dig in", "dig", "find", "feel"],
  push:["push", "press", "pull", "knock on", "knock", "ring", "touch", "turn"],
  listen:["listen to", "listen", "hear"],
  cut:["cut", "break", "destroy"],
  inventory:["inventory", "inv", "i", "bag", "backpack", "items"],
  help:["help", "hint", "tip", "?"],
  map:["map"],
  call:["call", "phone", "contact", "radio"],
  wait:["wait", "sit down", "sit", "rest"],
};
const VERB_LIST = Object.entries(VERBS).flatMap(([k, a]) => a.map(s => [s, k])).sort((a, b) => b[0].length - a[0].length);
const FILL = new Set(["the", "a", "an", "my", "your", "some", "this", "that", "these", "those", "his", "her", "its", "our", "their", "please", "now", "again", "carefully", "quickly", "slowly", "very"]);
const DIRS = {n:"north", s:"south", e:"east", w:"west", u:"up", d:"down", north:"north", south:"south", east:"east", west:"west", up:"up", down:"down", in:"in", out:"out", inside:"in", outside:"out", upstairs:"up", downstairs:"down", back:"back"};
// deutsche Befehle erkennen
const GERMAN = {lies:"read", lese:"read", lesen:"read", nimm:"take", nehme:"take", nehmen:"take", geh:"go", gehe:"go", gehen:"go", laufe:"go", öffne:"open", oeffne:"open", öffnen:"open", schau:"look at", schaue:"look at", guck:"look at", gucke:"look at", ansehen:"look at", untersuche:"examine", sprich:"talk to", rede:"talk to", sprechen:"talk to", frag:"ask", frage:"ask", benutze:"use", benutzen:"use", nutze:"use", gib:"give", zeig:"show", zeige:"show", drücke:"push", druecke:"push", drück:"push", klopfe:"knock on", suche:"search", such:"search", hilfe:"help", karte:"map", warte:"wait", rucksack:"inventory", inventar:"inventory", hör:"listen to", höre:"listen to", ruf:"call", rufe:"call", klettere:"climb", steig:"climb", schneide:"cut", mit:"", und:"", der:"", die:"", das:"", den:"", dem:"", zum:"", zur:"", ich:"", plakat:"poster", tür:"door", tuer:"door", schlüssel:"key", flasche:"bottle", wache:"guard", lehrerin:"Mrs Baker", turm:"tower", hund:"Cadi", brief:"letter", buch:"book", tasche:"bag", karte_:"map"};
function lev(a, b){
  if(a === b) return 0; const m = a.length, n = b.length; if(!m) return n; if(!n) return m;
  // Levenshtein mit vertauschten Nachbarbuchstaben (raed -> read = 1 Fehler)
  let pp = null, p = Array.from({length:n + 1}, (_, j) => j);
  for(let i = 1; i <= m; i++){
    const c = [i];
    for(let j = 1; j <= n; j++){
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if(pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1);
    }
    pp = p; p = c;
  }
  return p[n];
}
const maxDist = w => w.length <= 3 ? 0 : w.length <= 5 ? 1 : 2;

/* ---------- Spielzustand im Kapitel ---------- */
const G = {ch:null, room:null, fails:0, lastCmd:"", busy:false};
const F = k => !!S.flags[k];
function setF(k, v = true){ S.flags[k] = v; G.fails = 0; save(); }
const has = it => S.inv.includes(it);
function giveItem(it, quiet){ if(!has(it)){ S.inv.push(it); save(); if(!quiet){ sfx("item"); out("good", `📦 <b>${ITEMS[it] ? ITEMS[it].name : it}</b> ist jetzt in deinem Rucksack.`); } renderBag(); } }
function dropItem(it){ S.inv = S.inv.filter(x => x !== it); save(); renderBag(); }
const room = () => G.ch.rooms[G.room];

/* ---------- Ausgabe ins Logbuch ---------- */
const LOGMAX = 90;
function curLog(){ return S.logs[G.ch.id] || (S.logs[G.ch.id] = []); }
function out(type, html, who){
  const e = {type, html, who}; curLog().push(e); if(curLog().length > LOGMAX) curLog().splice(0, curLog().length - LOGMAX);
  renderEntry(e, true); save();
}
const say = t => out("txt", t);
const sys = t => out("sys", t);
const good = t => out("good", t);
const cadi = t => { sfx("woof"); out("npc", t, "cadi"); };
const npc = (who, t) => out("npc", t, who);
// [[wort]] oder [[anzeige|name]] im Text -> antippbares Objekt
function markup(t){
  return String(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => `<span class="obj" data-n="${esc(b || a)}">${a}</span>`);
}
function renderEntry(e, scroll){
  const log = document.getElementById("log"); if(!log) return;
  let d;
  if(e.type === "room") d = el("div", "e-room", markup(e.html));
  else if(e.type === "cmd") d = el("div", "e-cmd", "› " + esc(e.html));
  else if(e.type === "npc"){
    const c = CAST[e.who] || {name:e.who, col:"#9fd"};
    d = el("div", "e-npc", `<div class="av">${portrait(e.who)}</div><div class="bub"><span class="nm" style="color:${c.col}">${c.name}</span>${markup(e.html)}</div>`);
    if(e.who !== "cadi") d.querySelector(".bub").append(speakBtn(() => e.html));
  }
  else d = el("div", "e-" + e.type, markup(e.html));
  log.append(d);
  if(scroll) later(() => d.scrollIntoView({behavior:"smooth", block:"end"}), 30);
}

/* ---------- Befehl verstehen ---------- */
function clean(raw){
  let s = String(raw).toLowerCase().replace(/[’`´]/g, "'").replace(/[.!?,;:"]/g, " ").replace(/\s+/g, " ").trim();
  s = s.replace(/^(i want to|i would like to|i'd like to|i will|i'll|let's|lets|let me|can i|could i|i can|i try to|try to|i|please)\s+/, "");
  s = s.replace(/\s+(please|now)$/, "");
  return s;
}
function matchVerb(s){
  for(const [form, v] of VERB_LIST){ if(s === form || s.startsWith(form + " ")) return {v, form, rest:s.slice(form.length).trim()}; }
  return null;
}
function fuzzyVerb(s){
  const words = s.split(" ");
  let best = null;
  for(const [form, v] of VERB_LIST){
    const fw = form.split(" "); if(fw.length > words.length) continue;
    const cand = words.slice(0, fw.length).join(" ");
    const d = lev(cand, form);
    if(d > 0 && d <= maxDist(form) && (!best || d < best.d)) best = {v, form, d, rest:words.slice(fw.length).join(" ")};
  }
  return best;
}
// sichtbare Dinge: Objekte im Raum, Ausgänge, Rucksack
function visible(){
  const r = room(), list = [];
  Object.entries(r.objs || {}).forEach(([k, o]) => { if(!o.hidden || !o.hidden()) list.push({k, o, kind:"obj", names:o.n}); });
  Object.entries(r.exits || {}).forEach(([k, x]) => { if(!x.hidden || !x.hidden()) list.push({k, o:x, kind:"exit", names:x.n || [k]}); });
  S.inv.forEach(k => { const it = ITEMS[k]; if(it) list.push({k, o:it, kind:"item", names:it.n}); });
  return list;
}
function findThing(words){
  const w = words.filter(x => !FILL.has(x)).join(" ").trim();
  if(!w) return {none:true};
  const vis = visible();
  for(const t of vis) if(t.names.some(n => n === w)) return {t};
  for(const t of vis) if(t.names.some(n => w.endsWith(n) || n.endsWith(" " + w) || w === n + "s")) return {t};
  for(const t of vis) if(t.names.some(n => w.includes(n))) return {t};
  // Tippfehler?
  let best = null;
  vis.forEach(t => t.names.forEach(n => { const d = lev(w, n); if(d <= maxDist(n) && (!best || d < best.d)) best = {t, d, n}; }));
  if(best) return {typo:best};
  return {unknown:w};
}
function visibleNames(){ return [...new Set(visible().filter(t => t.kind !== "exit").map(t => t.names[0]))]; }

/* ---------- Befehl ausführen ---------- */
function command(raw, viaButton){
  if(G.busy) return;
  const text = String(raw || "").trim(); if(!text) return;
  out("cmd", text);
  if(endWaiting()){ sys("📡 Control wartet noch auf deinen Bericht. Weiter geht's!"); askEnd(600); return; }
  const s = clean(text);
  if(!s){ return; }
  // Deutsch?
  const toks = s.split(" ");
  const ger = toks.filter(t => GERMAN[t] !== undefined || /[äöüß]/.test(t));
  if(ger.length && (ger.length >= toks.length / 2 || GERMAN[toks[0]])){
    S.cmd.german++;
    const v = toks.map(t => GERMAN[t] !== undefined ? GERMAN[t] : t).filter(Boolean).join(" ");
    sys(`🇬🇧 Auf Englisch, Agent! Versuch es mit: ${suggestBtn(v.replace(/_/g, ""))}`);
    return;
  }
  // Richtung allein ("north", "up")
  if(DIRS[s]) return doGo(DIRS[s], s);
  let m = matchVerb(s), typoV = null;
  if(!m){
    typoV = fuzzyVerb(s);
    if(typoV){
      S.cmd.typo++;
      const fixed = (typoV.form + " " + typoV.rest).trim();
      sys(`🔎 ${typoV.v === "inventory" ? "Das Wort kenne ich nicht." : "Das Verb kenne ich nicht."} Meintest du ${suggestBtn(fixed)}? <span class="small">(Richtig geschrieben: <b>${typoV.form}</b>)</span>`);
      fail(); return;
    }
    // vielleicht nur ein Gegenstand getippt
    const ft = findThing(toks);
    if(ft.t){ sys(`Was willst du mit <b>${ft.t.names[0]}</b> machen? Vor das Wort gehört ein Verb: ${verbIdeas(ft.t).map(v => suggestBtn(v + " " + ft.t.names[0])).join(" ")}`); fail(); return; }
    S.cmd.unknown++;
    sys(`❓ Das verstehe ich nicht. Ein Befehl beginnt mit einem <b>Verb</b>, dann kommt das Ding: <i>read poster, talk to guard, go to tower</i>.${G.fails >= 1 ? " Tippe <b>help</b>, wenn du feststeckst." : ""}`);
    fail(); return;
  }
  const v = m.v; let rest = m.rest.split(" ").filter(Boolean);
  // Wörter ohne Ding
  if(v === "look" && !rest.length) return showRoom(true);
  if(v === "look" && rest.length){ return doExamine(rest); }
  if(v === "inventory") return showBag();
  if(v === "help") return giveHint();
  if(v === "map") return openMapSheet();
  if(v === "wait"){ say("You wait a moment. Nothing happens."); return; }
  if(v === "call"){ const r = room(); if(r.call) return run(r.call); say("You call Control on your tablet. <i>\"Keep going, Agent P. You can do it!\"</i>"); return; }
  if(v === "go"){
    const fw = m.form.split(" ").slice(1).find(x => DIRS[x]);            // "go up", "climb down", "go back"
    if(rest.length){ const ft = findThing(rest); if(ft.t && ft.t.kind === "obj" && ft.t.o.go) return run(ft.t.o.go); }   // "climb rocks"
    return doGo(rest.join(" ") || (fw ? DIRS[fw] : ""), s);
  }
  // Ziel bei give/show/use/ask: "give ticket to guard", "use key on door", "ask guard about tower"
  let topic = null, target = null;
  if(v === "ask" || v === "talk"){ const i = rest.indexOf("about"); if(i >= 0){ topic = rest.slice(i + 1).filter(x => !FILL.has(x)).join(" "); rest = rest.slice(0, i); } }
  if(["give", "show", "use", "open", "cut", "push"].includes(v)){
    const i = rest.findIndex(x => ["to", "on", "with", "at", "in", "into", "for"].includes(x));
    if(i >= 0){ target = rest.slice(i + 1); rest = rest.slice(0, i); }
  }
  if(v === "talk" && rest[0] === "to") rest = rest.slice(1);
  if(!rest.filter(x => !FILL.has(x)).length){
    const q = {examine:"Look at what?", read:"Read what?", take:"Take what?", open:"Open what?", close:"Close what?", use:"Use what?", talk:"Talk to whom?", ask:"Ask whom?", give:"Give what?", show:"Show what?", search:"Search what?", push:"Push what?", listen:"Listen to what?", cut:"Cut what?"}[v] || "What?";
    const opts = visible().filter(t => t.kind !== "exit" && handlerFor(t, v)).map(t => suggestBtn(m.form + " " + t.names[0]));
    say(`<i>${q}</i>`); sys(`Nach dem Verb fehlt noch das Ding.${opts.length ? " Zum Beispiel: " + opts.slice(0, 4).join(" ") : ""}`);
    fail(); return;
  }
  const ft = findThing(rest);
  if(ft.typo){ S.cmd.typo++; const fixed = (m.form + " " + ft.typo.n + (target ? " " + "on " + target.join(" ") : "")).trim();
    sys(`🔎 Meintest du ${suggestBtn(fixed)}? <span class="small">(Richtig geschrieben: <b>${ft.typo.n}</b>)</span>`); fail(); return; }
  if(ft.unknown){
    S.cmd.unknown++;
    const vn = visibleNames();
    say(`<i>There is no ${esc(ft.unknown)} here.</i>`);
    sys(`Hier gibt es: ${vn.map(n => `<span class="obj" data-n="${esc(n)}">${n}</span>`).join(" · ") || "nichts Besonderes"}.`);
    fail(); return;
  }
  let tgt = null;
  if(target && target.filter(x => !FILL.has(x)).length){
    const tt = findThing(target);
    if(tt.t) tgt = tt.t;
    else if(tt.typo){ S.cmd.typo++; sys(`🔎 Meintest du ${suggestBtn(m.form + " " + ft.t.names[0] + " " + (v === "give" || v === "show" ? "to " : "on ") + tt.typo.n)}?`); fail(); return; }
    else { say(`<i>There is no ${esc(tt.unknown || target.join(" "))} here.</i>`); fail(); return; }
  }
  S.cmd.ok++;
  act(v, ft.t, tgt, topic);
}
// Kapitelende (Bericht) anbieten – auch wenn das Blatt geschlossen oder die Seite neu geladen wurde
function askEnd(delay){ G.endAsked = Date.now(); later(() => { if(G.ch && G.ch.finish && !S.done[G.ch.id]) G.ch.finish(); }, delay || 900); }
function endWaiting(){ return G.ch && G.ch.endFlag && F(G.ch.endFlag) && !S.done[G.ch.id] && !SHEET && Date.now() - (G.endAsked || 0) > 5000; }
function suggestBtn(cmd){ return `<button class="sug" data-cmd="${esc(cmd)}">${esc(cmd)} ▶</button>`; }
function fail(){
  G.fails++;
  if(G.fails === 3){ const h = hintsNow(); if(h) cadi(`Wuff! Kleiner Tipp: ${h[1]}`); }
  if(G.fails >= 5){ const h = hintsNow(); if(h && h[2]) { cadi(`Probier mal genau das: ${suggestBtn(h[2])}`); G.fails = 2; } }
}
function verbIdeas(t){
  const o = t.o, list = [];
  if(t.kind === "exit") return ["go to"];
  if(o.read) list.push("read"); if(o.talk) list.push("talk to"); if(o.take) list.push("take"); if(o.open) list.push("open"); if(o.use) list.push("use"); if(o.search) list.push("search"); if(o.push) list.push("push");
  list.push("look at");
  return list.slice(0, 4);
}
function handlerFor(t, v){
  const o = t.o;
  if(v === "examine") return true;
  if(v === "ask") return o.talk || o.ask;
  return o[v];
}
function run(h, arg){ const r = typeof h === "function" ? h(arg) : h; if(typeof r === "string") say(r); }
function doExamine(words){
  const ft = findThing(words);
  if(ft.t) return act("examine", ft.t);
  if(ft.typo){ S.cmd.typo++; sys(`🔎 Meintest du ${suggestBtn("look at " + ft.typo.n)}?`); fail(); return; }
  say(`<i>There is no ${esc(ft.unknown || "")} here.</i>`); sys(`Hier gibt es: ${visibleNames().join(" · ")}.`); fail();
}
function act(v, t, tgt, topic){
  const o = t.o;
  if(t.kind === "exit"){
    if(["examine"].includes(v)){ say(o.look || `You can go to the <b>${t.names[0]}</b> from here.`); return; }
    if(["go", "open", "use", "push"].includes(v) || v === "take") return doGo(t.names[0]);
  }
  // Gegenstand im Rucksack auf ein Ziel anwenden
  if(t.kind === "item" && tgt && (v === "use" || v === "give" || v === "show" || v === "open" || v === "cut" || v === "push")){
    const h = (tgt.o.with && (tgt.o.with[t.k] || tgt.o.with["*"])) || (o.on && o.on[tgt.k]);
    if(h) return run(h, {v, item:t.k});
    say(v === "give" ? `${capName(tgt)} doesn't want the ${t.names[0]}.` : v === "show" ? `${capName(tgt)} looks at the ${t.names[0]}, but says nothing.` : `That doesn't work. The ${t.names[0]} doesn't help here.`);
    fail(); return;
  }
  if(tgt && t.kind !== "item" && (v === "use" || v === "open" || v === "cut") && tgt.kind === "item"){
    const h = (o.with && (o.with[tgt.k] || o.with["*"]));
    if(h) return run(h, {v, item:tgt.k});
  }
  if(v === "examine"){ return run(o.look || o.x || `You see nothing special about the ${t.names[0]}.`); }
  if(v === "ask" && !o.ask && o.talk) return run(o.talk, topic);
  if((v === "give" || v === "show") && t.kind !== "item"){ sys(`Was willst du zeigen oder geben? Zum Beispiel: ${S.inv.length ? suggestBtn(v + " " + (ITEMS[S.inv[0]] || {n:[S.inv[0]]}).n[0] + " to " + t.names[0]) : "(dein Rucksack ist leer)"}`); return; }
  const h = o[v];
  if(h) return run(h, topic);
  // Standard-Antworten
  const n = t.names[0];
  const DEF = {
    read:`There is nothing to read on the ${n}.`, take: t.kind === "item" ? `You already have the ${n}.` : o.person ? `You can't take ${capName(t)}!` : `You can't take the ${n}.`,
    open:`You can't open the ${n}.`, close:`You can't close the ${n}.`, use:`You can't use the ${n} here.`,
    talk: o.person ? `${capName(t)} doesn't want to talk now.` : `The ${n} doesn't answer. It's a ${n}! 😄`, ask:`${capName(t)} doesn't know.`,
    search:`You search the ${n}, but you find nothing.`, push:`Nothing happens.`, listen:`You hear nothing special.`, cut:`You can't cut the ${n}.`,
  };
  say(DEF[v] || "Nothing happens."); fail();
}
const capName = t => { const n = t.o.dname || t.names[0]; return t.o.person ? n.replace(/\b\w/g, c => c.toUpperCase()) : "The " + n; };
function doGo(where, raw){
  const r = room(), w = String(where || "").split(" ").filter(x => !FILL.has(x) && x !== "to").join(" ");
  if(!w){ sys(`Wohin? ${exitsBtns()}`); fail(); return; }
  const ex = Object.entries(r.exits || {}).filter(([k, x]) => !x.hidden || !x.hidden());
  const dw = DIRS[w];
  let hit = ex.find(([k, x]) => (x.n || [k]).some(n => n === w || w.endsWith(" " + n) || (dw && n === dw)) || (x.dir && (x.dir === dw || x.dir === w)));
  if(!hit){
    let best = null; ex.forEach(([k, x]) => (x.n || [k]).forEach(n => { const d = lev(w, n); if(d <= maxDist(n) && (!best || d < best.d)) best = {k, x, n, d}; }));
    if(best){ S.cmd.typo++; sys(`🔎 Meintest du ${suggestBtn("go to " + best.n)}?`); fail(); return; }
    say(`<i>You can't go there from here.</i>`); sys(`Von hier aus kannst du gehen: ${exitsBtns()}`); fail(); return;
  }
  const x = hit[1];
  if(x.cond){ const c = x.cond(); if(c !== true){ if(typeof c === "string") say(c); fail(); return; } }
  if(x.go) return run(x.go);
  enterRoom(x.to);
}
function exitsBtns(){ return Object.entries(room().exits || {}).filter(([k, x]) => !x.hidden || !x.hidden()).map(([k, x]) => suggestBtn("go to " + (x.n || [k])[0])).join(" ") || "nirgendwohin"; }
function enterRoom(id, quiet){
  G.room = id; S.room = id; G.fails = 0; save();
  setSceneImg(room().img);
  if(!quiet) showRoom();
  if(room().enter) room().enter();
  renderChips();
}
function showRoom(again){
  const r = room();
  const desc = typeof r.desc === "function" ? r.desc() : r.desc;
  const ex = Object.entries(r.exits || {}).filter(([k, x]) => !x.hidden || !x.hidden()).map(([k, x]) => `[[${(x.n || [k])[0]}]]`);
  out("room", `<div class="rn">📍 ${r.name}</div>${desc}${ex.length ? `<div class="exits">Exits: ${ex.join(" · ")}</div>` : ""}`);
  if(!again && !F("seen_" + G.ch.id + G.room)){ setF("seen_" + G.ch.id + G.room); }
}
function hintsNow(){ const r = room(); return r.hint ? r.hint() : null; }
function giveHint(){
  S.cmd.help++;
  const h = hintsNow();
  G.helpStep = (G.helpRoom === G.room + JSON.stringify(h)) ? (G.helpStep || 0) + 1 : 0;
  G.helpRoom = G.room + JSON.stringify(h);
  if(!h){ cadi("Schau dich um: <b>look</b>. Dann lies, sprich mit Leuten oder geh weiter."); return; }
  const st = Math.min(G.helpStep, 2);
  if(st < 2) cadi(`Tipp ${st + 1}/3: ${h[st]}${st === 0 ? " <span class='small'>(Tippe nochmal <b>help</b> für einen genaueren Tipp.)</span>" : ""}`);
  else cadi(`Tipp 3/3: Tippe genau das: ${suggestBtn(h[2])}`);
}
function showBag(){
  if(!S.inv.length){ say("Your backpack is empty."); return; }
  say("You have: " + S.inv.map(k => `[[${ITEMS[k] ? ITEMS[k].name : k}|${ITEMS[k] ? ITEMS[k].n[0] : k}]]`).join(", ") + ".");
}

/* ---------- Bildschirm des Abenteuers ---------- */
function startChapter(id, fresh){
  const ch = CH.find(c => c.id === id); if(!ch) return;
  G.ch = ch; S.ch = id; S.started = true;
  const isNew = fresh || !S.logs[id] || !S.logs[id].length || !S.room || !ch.rooms[S.room];
  if(isNew){
    // Kapitel neu: eigene Schalter und Fundstücke zurücksetzen (Wiederholen soll wieder Rätsel haben)
    Object.keys(S.flags).forEach(k => { if(k.startsWith("c" + id + "_") || k.startsWith("seen_" + id)) delete S.flags[k]; });
    const own = {1:["backpack", "card", "ticket"], 2:["bottle", "receipt", "sticker"], 3:["drone", "rope", "torch"], 4:["photo", "plan"]}[id] || [];
    S.inv = S.inv.filter(k => !own.includes(k));
    S.logs[id] = []; S.room = ch.start; S.flags["ch" + id + "_started"] = true; dayRec().ch.push(id); }
  G.room = S.room; if(!has("tablet")) S.inv.unshift("tablet");
  (ch.needs || []).forEach(k => { if(!has(k)) S.inv.push(k); });   // Fundstücke aus früheren Kapiteln sicherstellen
  save();
  if(isNew && ch.intro) storyScene(ch.intro, () => buildAdv(true), {img:ch.img, title:ch.title});
  else buildAdv(isNew);
}
function buildAdv(isNew){
  const ch = G.ch;
  const s = screen("adv");
  const top = el("div", "advtop", `<div class="chname">${ch.short}</div><div class="pts" title="Agentenpunkte">${S.pts}</div>`);
  const bag = el("button", "topb", ICON.bag); bag.title = "Rucksack"; bag.onclick = () => command("inventory");
  const mp = el("button", "topb", ICON.map); mp.title = "Karte"; mp.onclick = () => openMapSheet();
  const hb = el("button", "topb cadib", `<span class="mini">${portrait("cadi")}</span>`); hb.title = "Cadi um Hilfe fragen"; hb.onclick = () => command("help");
  top.prepend(el("div", "spacer")); top.append(bag, mp, hb);
  const scene = el("div", "scene", ""); scene.id = "sceneimg";
  const bagRow = el("div", "bagrow"); bagRow.id = "bagrow";
  const log = el("div", "log"); log.id = "log";
  const inbar = el("div", "inbar");
  const chips = el("div", "chips"); chips.id = "chips";
  const row = el("div", "inrow");
  const inp = noAuto(el("input", "cmdin")); inp.id = "cmdin"; inp.placeholder = "Type a command … (z. B. read poster)"; inp.enterKeyHint = "go";
  const go = btn("▶", "pri gob", () => submit());
  function submit(){ const v = inp.value; inp.value = ""; command(v); G.lastCmd = v; }
  inp.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); submit(); } else if(e.key === "ArrowUp"){ inp.value = G.lastCmd; } else sfx("key"); });
  row.append(inp, go); inbar.append(chips, row);
  s.append(top, scene, bagRow, log, inbar);
  log.addEventListener("click", e => {
    const sg = e.target.closest(".sug"); if(sg){ sfx("click"); command(sg.dataset.cmd, true); return; }
    const ob = e.target.closest(".obj"); if(ob){ sfx("click"); objMenu(ob.dataset.n, ob); }
  });
  setSceneImg(room().img);
  renderBag(); renderChips();
  if(isNew){ if(ch.onStart) ch.onStart(); showRoom(); if(room().enter) room().enter(); }
  else { curLog().forEach(e => renderEntry(e)); later(() => { log.scrollTop = log.scrollHeight; }, 30); sys("Weiter geht's! Du bist in <b>" + room().name + "</b>. Tippe <b>look</b>, um dich umzusehen."); if(endWaiting()){ sys("📡 Control wartet noch auf deinen Bericht."); askEnd(1500); } }
}
function setSceneImg(img){
  const sc = document.getElementById("sceneimg"); if(!sc) return;
  sc.innerHTML = sceneArt(img) + `<div class="scenecap">${room() ? room().name : ""}</div>`;
}
function renderBag(){
  const b = document.getElementById("bagrow"); if(!b) return;
  b.innerHTML = S.inv.map(k => `<span class="bagit obj" data-n="${ITEMS[k] ? ITEMS[k].n[0] : k}">${ITEMS[k] && ITEMS[k].ico ? itemIcon(ITEMS[k].ico) : "📦"}<span>${ITEMS[k] ? ITEMS[k].name : k}</span></span>`).join("");
  b.onclick = e => { const ob = e.target.closest(".obj"); if(ob) objMenu(ob.dataset.n, ob); };
}
// Verb-Leiste unter dem Logbuch
function renderChips(){
  const c = document.getElementById("chips"); if(!c) return;
  c.innerHTML = "";
  const list = S.mode === "profi" ? ["look", "help"] : ["look", "look at", "read", "take", "talk to", "open", "use", "go to", "help"];
  list.forEach(v => { const b = el("button", "chip", v); b.onclick = () => { sfx("click"); const inp = document.getElementById("cmdin"); if(v === "look" || v === "help"){ command(v); return; } inp.value = v + " "; inp.focus(); }; c.append(b); });
}
// Antippen eines Wortes: passende Verben anbieten
function objMenu(name, anchor){
  const inp = document.getElementById("cmdin");
  if(S.mode === "profi"){ inp.value = (inp.value.trim() ? inp.value.trim() + " " : "") + name; inp.focus(); return; }
  const t = visible().find(x => x.names.includes(name)); if(!t){ inp.value = (inp.value.trim() ? inp.value.trim() + " " : "") + name; inp.focus(); return; }
  document.querySelectorAll(".objmenu").forEach(x => x.remove());
  const m = el("div", "objmenu");
  const verbs = t.kind === "exit" ? ["go to"] : verbIdeas(t);
  if(t.kind === "item" && !verbs.includes("use")) verbs.unshift("use");
  verbs.forEach(v => { const b = el("button", "chip", `${v} <b>${name}</b>`); b.onclick = () => { m.remove(); if(v === "use" && t.kind === "item"){ inp.value = `use ${name} on `; inp.focus(); return; } inp.value = v + " " + name; inp.focus(); toast("Drück ▶ oder Enter", 1200); }; m.append(b); });
  const r = anchor.getBoundingClientRect();
  m.style.left = Math.max(8, Math.min(window.innerWidth - 230, r.left)) + "px"; m.style.top = (r.bottom + 6) + "px";
  document.body.append(m);
  setTimeout(() => document.addEventListener("click", function h(e){ if(!m.contains(e.target)){ m.remove(); document.removeEventListener("click", h); } }), 10);
}

/* ---------- Story-Szene mit Sprechblasen (Intro / Kapitelende) ---------- */
function storyScene(lines, done, opts = {}){
  const s = screen("story", {noMenu:!!opts.noMenu});
  s.append(el("div", "storybg", sceneArt(opts.img || (G.ch && G.ch.img) || "h02-hostel")), el("div", "shade"));
  if(opts.title) s.append(el("div", "storytitle", opts.title));
  const d = el("div", "dlg"); s.append(d);
  let i = 0;
  const nextB = btn("Weiter ▶", "pri", () => step());
  const skip = el("button", "linkbtn", "überspringen"); skip.onclick = () => { i = lines.length; step(); };
  const row = el("div", "row between"); row.append(skip, nextB); d.append(row);
  function step(){
    if(i >= lines.length){ stopSpeak(); done(); return; }
    const [who, txt] = lines[i++];
    const c = CAST[who] || {name:who, col:"#9fd"};
    const ln = el("div", "line", `<div class="av big">${portrait(who)}</div><div class="bub"><span class="nm" style="color:${c.col}">${c.name}</span>${txt.replace(/\{N\}/g, Math.max(0, daysLeft()))}</div>`);
    if(who !== "sys" && !/[äöüÄÖÜß]/.test(txt)) ln.querySelector(".bub").append(speakBtn(txt));
    d.insertBefore(ln, row);
    const all = [...d.querySelectorAll(".line")]; while(all.length > 2) all.shift().remove();
    all.forEach((l, k) => l.classList.toggle("old", k < all.length - 1));
    if(i >= lines.length) nextB.innerHTML = opts.last || "Los geht's ▶";
  }
  step();
}
