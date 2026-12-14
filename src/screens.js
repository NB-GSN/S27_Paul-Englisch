/* ================================================================
   Start, HQ-Menü, Karte, Kapitelende, Training, Handbuch,
   Generalprobe, Auswertung, Elternbereich, Fahrplan, Einstellungen
   ================================================================ */
const chapterOpen = n => n === 1 || !!S.done[n - 1];
const nextChapter = () => { for(const c of CH) if(!S.done[c.id]) return c.id; return null; };
const fmtDate = d => { const x = new Date(d + "T12:00:00"); return x.toLocaleDateString("de-DE", {weekday:"short", day:"2-digit", month:"2-digit"}); };
function isApp(){ return window.navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches); }

/* ---------- Startbildschirm ---------- */
function showTitle(){
  const s = screen("title", {noMenu:true});
  s.append(el("div", "titlebg", sceneArt("h01-titel")), el("div", "titleshade"));
  const box = el("div", "titlebox");
  box.append(el("div", "logo", `<div class="l1">OPERATION</div><div class="l2">RED DRAGON</div><div class="l3">An English Spy Adventure · Klasse 7 · Unit 2 Wales</div>`));
  const dl = daysLeft();
  box.append(el("div", "count", dl > 0 ? `⏳ Noch <b>${dl}</b> ${dl === 1 ? "Tag" : "Tage"} bis zur Klassenarbeit (${fmtDate(S.testDate)})` : dl === 0 ? "🍀 Heute ist die Klassenarbeit – viel Erfolg!" : "Klassenarbeit geschafft? Hier kannst du weiter üben."));
  const btns = el("div", "col");
  if(!S.started){
    btns.append(btn("▶ Mission starten", "pri big", () => chooseMode(() => startChapter(1, true))));
  } else {
    const n = S.ch && !S.done[S.ch] ? S.ch : nextChapter();
    if(n) btns.append(btn(`▶ Weiter: ${CH.find(c => c.id === n).short}`, "pri big", () => startChapter(n, S.ch !== n)));
    else btns.append(btn("🏆 Mission erfüllt – zur Auswertung", "pri big", () => showReport()));
    btns.append(btn("🗺️ Missionskarte", "", () => showMap()));
  }
  const row = el("div", "row center");
  row.append(btn("🎯 Training", "ghost", () => showTraining()), btn("📘 Handbuch", "ghost", () => showDossier()), btn("👪 Für Eltern", "ghost", () => showParents()));
  btns.append(row);
  box.append(btns);
  if(isApp() && !S.started){
    const ic = el("details", "importbox"); ic.append(el("summary", "", "Spielstand aus Safari übernehmen"));
    const ta = el("textarea", "savecode"); ta.rows = 3; ta.placeholder = "Sicherungscode hier einfügen …";
    ic.append(ta, btn("Übernehmen", "ghost small", () => importCode(ta.value)));
    box.append(ic);
  }
  s.append(box);
}
function chooseMode(then){
  modal(`<h2>Wie willst du spielen?</h2>
    <div class="modes"><div class="mode"><b>🧭 Lehrling</b><br>Verb-Knöpfe unter der Eingabe, antippbare Wörter mit Vorschlägen, Satzanfänge und Wortbausteine, Signalwörter werden markiert.</div>
    <div class="mode"><b>🕶️ Profi</b><br>Wie in der Klassenarbeit: Du tippst alles selbst, ohne Bausteine und Markierungen. Bei Fehlern hilft dir das Spiel trotzdem.</div></div>
    <p class="small">Du kannst den Modus jederzeit im HQ-Menü unter Einstellungen wechseln.</p>`,
    [["🧭 Lehrling", "pri", () => { S.mode = "lehrling"; save(); then(); }], ["🕶️ Profi", "", () => { S.mode = "profi"; save(); then(); }]], true);
}

/* ---------- HQ-Menü (über jedem Bildschirm) ---------- */
function showHQ(){
  const sh = openSheet(`📱 HQ · Agent P. <span class="rank">${rank()} · ${S.pts} Punkte</span>`, "hq");
  const x = el("button", "sheetx", "✕"); x.onclick = () => closeSheet(); sh.head.append(x);
  const g = el("div", "tiles");
  const tile = (ic, t, sub, fn) => { const b = el("button", "tile", `<span class="ti">${ic}</span><b>${t}</b><span>${sub}</span>`); b.onclick = () => { sfx("click"); closeSheet(); fn(); }; g.append(b); };
  const n = S.ch && !S.done[S.ch] ? S.ch : nextChapter();
  if(screen.cur !== "adv" && n) tile("▶️", "Weiterspielen", CH.find(c => c.id === n).short, () => startChapter(n, S.ch !== n));
  tile("🗺️", "Missionskarte", "Alle Kapitel", () => showMap());
  tile("🎯", "Training", "Deine Schwächen üben", () => showTraining());
  tile("📘", "Handbuch", "Regeln zum Nachschlagen", () => showDossier());
  tile("📝", "Generalprobe", "Probe-Klassenarbeit", () => showGP());
  tile("📅", "Fahrplan", "Was mache ich wann?", () => showPlan());
  tile("🏅", "Auswertung", "Stärken und Schwächen", () => showReport());
  tile("👪", "Elternbereich", "Texte, Fehler, Einstellungen", () => showParents());
  tile("🏠", "Startbildschirm", "", () => showTitle());
  sh.body.append(g);
  const set = el("div", "row center mt");
  const mb = btn(S.mode === "profi" ? "Modus: 🕶️ Profi" : "Modus: 🧭 Lehrling", "ghost small", () => { S.mode = S.mode === "profi" ? "lehrling" : "profi"; save(); mb.innerHTML = S.mode === "profi" ? "Modus: 🕶️ Profi" : "Modus: 🧭 Lehrling"; renderChips(); });
  const sb = btn(S.sound ? "🔊 Ton an" : "🔇 Ton aus", "ghost small", () => { S.sound = !S.sound; save(); sb.innerHTML = S.sound ? "🔊 Ton an" : "🔇 Ton aus"; });
  set.append(mb, sb); sh.body.append(set);
}

/* ---------- Karte ---------- */
function openMapSheet(){
  const sh = openSheet("🗺️ North Wales · Missionskarte");
  const x = el("button", "sheetx", "✕"); x.onclick = () => closeSheet(); sh.head.append(x);
  sh.body.append(el("div", "mapwrap", walesMap({cur:G.ch ? G.ch.id : 0})));
  sh.body.append(el("p", "small center", "🟢 geschafft · 🟡 offen · 🔴 Showdown · Die gestrichelte Linie ist deine Route."));
}
function showMap(){
  const s = screen("mapscr");
  s.append(el("h2", "center", "🗺️ Mission North Wales"));
  const mw = el("div", "mapwrap", walesMap({cur:nextChapter() || 0})); s.append(mw);
  const list = el("div", "chlist");
  CH.forEach(c => {
    const open = chapterOpen(c.id), done = S.done[c.id];
    const row = el("div", "chrow " + (done ? "done" : open ? "open" : "locked"), `<div class="chimg">${sceneArt(c.img)}</div><div class="cht"><b>${c.title}</b><span>${done ? "✓ geschafft" : open ? "bereit" : "🔒 erst Kapitel " + (c.id - 1) + " schaffen"}</span></div>`);
    if(open) row.append(btn(done ? "nochmal" : S.ch === c.id && S.logs[c.id] && S.logs[c.id].length ? "weiter" : "starten", done ? "ghost small" : "pri small", () => startChapter(c.id, done || !(S.ch === c.id))));
    list.append(row);
  });
  s.append(list);
  mw.addEventListener("click", e => { const g = e.target.closest(".mpt"); if(!g) return; const n = +g.dataset.ch; if(n && chapterOpen(n)) startChapter(n, S.done[n] || S.ch !== n); else if(n) toast("🔒 Erst die Kapitel davor schaffen!"); });
}

/* ---------- Kapitelende ---------- */
function endChapter(id){
  const first = !S.done[id];
  S.done[id] = true; if(first) addPts(25); save();
  if(id === 5){ celebrate(); return; }
  const c = CH.find(x => x.id === id), nx = CH.find(x => x.id === id + 1);
  const s = screen("chend");
  s.append(el("div", "titlebg dim", sceneArt(c.img)), el("div", "titleshade"));
  const box = el("div", "endbox");
  const d = dayRec();
  box.append(el("div", "stamp", "MISSION<br>ACCOMPLISHED"), el("h2", "", c.title), el("p", "", `Rang: <b>${rank()}</b> · ${S.pts} Agentenpunkte`));
  if(d.a) box.append(el("p", "small", `Heute: ${d.ok} von ${d.a} Aufgaben auf Anhieb richtig (${Math.round(d.ok / d.a * 100)} %).`));
  const weak = weakestSkills(2);
  if(weak.length) box.append(el("p", "small", "Cadi empfiehlt fürs Training: " + weak.map(k => `<b>${SKILLS[k].n}</b>`).join(" und ") + "."));
  if(nx) box.append(el("p", "", `Nächste Mission: <b>${nx.title}</b>. Am besten <b>morgen</b> – ein Kapitel pro Tag.`));
  const r = el("div", "col");
  if(nx) r.append(btn(`▶ ${nx.short} (gleich weiter)`, "pri", () => startChapter(nx.id, true)));
  r.append(btn("🎯 Schwächen-Training (10 Min.)", "", () => showTraining()), btn("🗺️ Missionskarte", "ghost", () => showMap()));
  box.append(r); s.append(box); sfx("win");
}
function celebrate(){
  const s = screen("chend");
  s.append(el("div", "titlebg", sceneArt("h13-sieg")), el("div", "titleshade"));
  const box = el("div", "endbox");
  box.append(el("div", "medal", `<div class="mimg">${portrait("paulwin")}</div>`), el("div", "stamp", "OPERATION<br>RED DRAGON<br>COMPLETE"), el("p", "", `Agent P. ist jetzt <b>${rank()}</b> mit ${S.pts} Punkten.`));
  box.append(el("p", "", S.gp ? "Du hast die Generalprobe schon gemacht – schau dir die Auswertung an!" : "Letzter Schritt vor der Klassenarbeit: die <b>Generalprobe</b> – eine Probe-Klassenarbeit mit Reading, Grammatik und Writing."));
  const r = el("div", "col");
  r.append(btn("🏅 Auswertung ansehen", "pri", () => showReport()), btn("📝 Generalprobe", "", () => showGP()), btn("🎯 Training", "ghost", () => showTraining()));
  box.append(r); s.append(box); sfx("win");
}

/* ---------- Training ---------- */
function weakestSkills(n){ return Object.keys(SKILLS).filter(k => S.skill[k] && S.skill[k].hist.length >= 2).sort((a, b) => (mastery(a) - mastery(b))).filter(k => mastery(k) < .8).slice(0, n); }
function gramPick(filter, n){ return shuffle(GRAM_LIST.filter(filter)).slice(0, n).map(x => x.id); }
const TRAIN = [
  {k:"mix", ic:"🧠", t:"Mein Schwächen-Mix", s:"Cadi sucht aus, was du üben musst", run:() => weakMix()},
  {k:"G1", ic:"🔎", t:"Typ 1 oder Typ 2?", s:"Signalwörter erkennen", run:() => [{kind:"type", items:gramPick(() => true, 10)}]},
  {k:"G2", ic:"✅", t:"Typ 1 bilden", s:"if + Present, will", run:() => [{kind:"gaps", items:gramPick(x => x.t === 1, 6)}]},
  {k:"G3", ic:"💭", t:"Typ 2 bilden", s:"if + Past, would", run:() => [{kind:"gaps", items:gramPick(x => x.t === 2, 6)}]},
  {k:"G4", ic:"🚫", t:"Verneinung", s:"don't, doesn't, didn't, won't, wouldn't", run:() => [{kind:"gaps", items:gramPick(x => /not /.test(x.s), 6)}]},
  {k:"G5", ic:"❓", t:"Fragen bauen", s:"What will … if …?", run:() => [{kind:"order", items:shuffle(ORDER_LIST).slice(0, 4)}]},
  {k:"G6", ic:"✍️", t:"Eigene If-Sätze", s:"Frei schreiben", run:() => freeSentences()},
  {k:"W2", ic:"⏪", t:"Simple Past", s:"Unregelmäßige Verben", run:() => [{kind:"past", verbs:shuffle(["go", "see", "take", "find", "come", "get", "make", "say", "tell", "give", "run", "think", "know", "feel", "eat", "meet", "leave", "write", "buy", "bring", "catch", "fly", "speak", "swim", "win", "lose", "sit", "stand", "hear", "throw"]).slice(0, 8)}]},
  {k:"W1", ic:"🎯", t:"Topic Sentences", s:"Die Hauptidee finden", run:() => [{kind:"topic", items:shuffle(TOPIC_LIST).slice(0, 4)}]},
  {k:"W3", ic:"📝", t:"Einen Absatz schreiben", s:"Topic Sentence + Details", run:() => [freeParagraph()]},
  {k:"R", ic:"📖", t:"Texte nochmal lesen", s:"Reading der gespielten Kapitel", run:() => rereadList()},
];
function showTraining(){
  const s = screen("train");
  s.append(el("h2", "center", "🎯 Trainingslager"));
  s.append(el("p", "center small", "10 Minuten Training am Tag machen den Unterschied. Die Prozentzahl zeigt, wie sicher du gerade bist."));
  const g = el("div", "tiles");
  TRAIN.forEach(t => {
    const m = SKILLS[t.k] ? mastery(t.k) : null;
    const b = el("button", "tile" + (t.k === "mix" ? " hot" : ""), `<span class="ti">${t.ic}</span><b>${t.t}</b><span>${t.s}</span>${m != null ? `<span class="mbar"><i style="width:${Math.round(m * 100)}%"></i></span><span class="small">${Math.round(m * 100)} %</span>` : ""}`);
    b.onclick = () => { sfx("click"); const list = t.run(); if(!list || !list.length){ toast("Noch nichts zum Wiederholen – spiel erst ein Kapitel!"); return; } runTasks(t.ic + " " + t.t, list, r => trainDone(r)); };
    g.append(b);
  });
  s.append(g);
}
function trainDone(r){
  modal(`<h2>Training geschafft! 💪</h2><p>${r.max ? `${r.score} von ${r.max} Punkten.` : ""}</p><p class="small">Die Ergebnisse fließen in die Auswertung ein.</p>`, [["Weiter trainieren", "pri", () => showTraining()], ["Zur Karte", "", () => showMap()]]);
}
function weakMix(){
  const list = [];
  const rev = S.revenge.map(r => r.id).filter(id => GRAM[id]).slice(0, 5);
  if(rev.length) list.push({kind:"gaps", de:"Diese Sätze hattest du schon einmal falsch. Jetzt klappt's!", items:rev});
  const weak = weakestSkills(3);
  weak.forEach(k => {
    if(k === "G1") list.push({kind:"type", items:gramPick(() => true, 6)});
    if(k === "G2") list.push({kind:"gaps", items:gramPick(x => x.t === 1, 4)});
    if(k === "G3") list.push({kind:"gaps", items:gramPick(x => x.t === 2, 4)});
    if(k === "G4") list.push({kind:"gaps", items:gramPick(x => /not /.test(x.s), 4)});
    if(k === "G5") list.push({kind:"order", items:shuffle(ORDER_LIST).slice(0, 3)});
    if(k === "G6") list.push(...freeSentences().slice(0, 2));
    if(k === "W1") list.push({kind:"topic", items:shuffle(TOPIC_LIST).slice(0, 3)});
    if(k === "W2") list.push({kind:"past", verbs:shuffle(Object.keys(IRR).filter(v => v.length > 2 && !/_|can|will/.test(v))).slice(0, 8)});
    if(["W3", "W4", "W5", "W6"].includes(k)) list.push(freeParagraph());
    if(k[0] === "R") list.push(...rereadList().slice(0, 1));
  });
  if(!list.length) list.push({kind:"type", items:gramPick(() => true, 6)}, {kind:"gaps", items:gramPick(() => true, 4)});
  return list.slice(0, 4);
}
function freeSentences(){
  const P1 = [["What will you do if it rains on Saturday?", "If it rains on Saturday, I will "], ["What will you do if you finish your homework early?", "If I finish my homework early, I will "], ["What will happen if you don't learn for the test?", "If I don't learn for the test, "], ["What will your parents say if you come home late?", "If I come home late, my parents will "]];
  const P2 = [["What would you do if you had a million pounds?", "If I had a million pounds, I would "], ["What would you do if you were the head teacher?", "If I were the head teacher, I would "], ["Where would you live if you could choose any place?", "If I could choose any place, I would "], ["What would you do if you met a real dragon?", "If I met a real dragon, I would "]];
  const a = pick(P1), b = pick(P2);
  return [{kind:"sentence", type:1, say:`<i>${a[0]}</i>`, start:a[1], model:a[1] + "…"}, {kind:"sentence", type:2, say:`<i>${b[0]}</i>`, start:b[1], model:b[1] + "…"}].map(x => Object.assign(x, {who:"cadi", model:x.model.replace("…", "stay at home and read a book.")}));
}
function freeParagraph(){
  const T = pick([
    {t:"Your last birthday", p:"Write a paragraph about your last birthday.", ph:"My last birthday was a great day."},
    {t:"A school trip", p:"Write a paragraph about a school trip you remember.", ph:"Last year our class went on a trip to …"},
    {t:"Last weekend", p:"Write a paragraph about what you did last weekend.", ph:"Last weekend was really exciting."},
    {t:"A day at the beach", p:"Write a paragraph about a day at the beach (real or made up).", ph:"Last summer my family spent a day at the beach."},
  ]);
  return {kind:"write", id:"train-" + Date.now(), label:"Writing · Paragraph", title:"Training: " + T.t, wkind:"train", pts:15,
    prompt:T.p + " Start with a <b>topic sentence</b>, then write <b>at least 4 details</b> in the <b>simple past</b>. Use linking words.",
    checklist:["Topic Sentence", "4+ Details", "Simple Past", "Linking Words"],
    fields:[{key:"topic", label:"Topic Sentence", rows:2, ph:T.ph}, {key:"details", label:"Details", rows:6}], topicFields:["topic"], joinWith:" ",
    analyze:{minSent:5, minLink:2}, words:REPORT_WORDS};
}
function rereadList(){
  const L = [];
  if(S.done[1] || F("c1_nia_read")) L.push(Object.assign({kind:"reading"}, NIA_BLOG));
  if(S.done[2] || F("c2_letter")) L.push(Object.assign({kind:"reading"}, OWEN_LETTER));
  if(S.done[3] || F("c3_paper")) L.push(Object.assign({kind:"reading"}, NEWS));
  if(S.done[4] || F("c4_legend")) L.push(Object.assign({kind:"reading"}, LEGEND));
  return L.length ? [pick(L)] : [];
}

/* ---------- Handbuch (Lernzettel) ---------- */
function showDossier(){
  const s = screen("dossier");
  s.append(el("h2", "center", "📘 Agenten-Handbuch"));
  const sec = (t, h) => { const d = el("details", "dsec"); d.append(el("summary", "", t), el("div", "dbody", h)); s.append(d); return d; };
  sec("✅ Typ 1 · Mission Possible", `<p>Etwas kann <b>wirklich</b> passieren (in der Zukunft).</p><div class="rule">if + <b>Simple Present</b>, &nbsp; <b>will</b> + Grundform</div><p>If it <b>rains</b>, we <b>will stay</b> in the hostel.<br>We <b>will stay</b> in the hostel if it <b>rains</b>.</p><p>👉 he / she / it: das <b>s</b>! (If Nia <b>brings</b> …)<br>👉 <b>Nie will im if-Teil!</b><br>👉 Komma nur, wenn der if-Teil vorne steht.</p>`).open = true;
  sec("💭 Typ 2 · Mission Very Unlikely", `<p>Etwas ist <b>nur ausgedacht</b>, unwahrscheinlich oder nicht real.</p><div class="rule">if + <b>Simple Past</b>, &nbsp; <b>would</b> + Grundform</div><p>If I <b>had</b> wings, I <b>would fly</b> to Snowdon.<br>If I <b>were</b> you, I <b>would hurry</b>.</p><p>👉 I / he / she / it: <b>was</b> oder <b>were</b>; you / we / they: nur <b>were</b>.<br>👉 <b>Nie would im if-Teil!</b><br>👉 statt would auch <b>could</b> (könnte) oder <b>might</b> (vielleicht).</p>`);
  sec("🔎 Welcher Typ? Signalwörter", `<p><b>Typ 1:</b> might, may, maybe, plans to, is going to, tomorrow, possible → <i>kann wirklich passieren</i></p><p><b>Typ 2:</b> imagine, cannot, doesn't have, is not, only a dream, not real → <i>ist nicht so, nur vorgestellt</i></p><p>Tipp: Frag dich: <b>Ist das realistisch?</b> Ja → Typ 1. Nein → Typ 2.</p>`);
  sec("🚫 Verneinung", `<table class="tbl"><tr><th></th><th>if-Teil</th><th>Hauptsatz</th></tr><tr><td>Typ 1</td><td>don't / <b>doesn't</b> + Grundform</td><td>won't (= will not)</td></tr><tr><td>Typ 2</td><td>didn't + Grundform</td><td>wouldn't (= would not)</td></tr></table><p>If Jana <b>doesn't pack</b> a raincoat, she <b>will get</b> wet.<br>If you <b>didn't go</b> to bed so late, you <b>wouldn't feel</b> so tired.</p>`);
  sec("❓ Fragen", `<div class="rule">Fragewort + will/would + Subjekt + Verb … if …?</div><p><b>What will</b> we <b>do</b> if it rains?<br><b>What would</b> you <b>do</b> if you met a dragon?</p>`);
  sec("📝 Einen Bericht schreiben (Blog-Report)", `<ol><li><b>Plan:</b> 5 Ws – Who? What? When? Where? Why?</li><li><b>Titel</b></li><li><b>Mindestens 4 Absätze</b>, in der Reihenfolge, wie es passiert ist.</li><li>Jeder Absatz beginnt mit einer <b>Topic Sentence</b> (Hauptidee), dann kommen <b>Details</b>.</li><li>Alles im <b>Simple Past</b>.</li><li><b>Linking Words:</b> first, then, after that, later, suddenly, finally, in the end, because, but, so</li></ol><p>Beispiel-Topic-Sentence: <i>The second part of our walk was really hard.</i></p>`);
  sec("⏪ Unregelmäßige Verben (Auswahl)", `<div class="irr">${Object.entries(IRR).filter(([k]) => !/_|can|will/.test(k)).slice(0, 60).map(([a, b]) => `<span>${a} – <b>${b}</b></span>`).join("")}</div>`);
  sec("📖 Reading: 3 Arten von Fragen", `<p><b>Base Camp (Fakten):</b> Wer? Wo? Wann? – Schlüsselwort im Text suchen.</p><p><b>Waterfall Camp (Warum?):</b> Die Stelle finden und die Sätze davor und danach lesen.</p><p><b>Summit Camp (zwischen den Zeilen):</b> Was fühlt die Person? Was meint sie wirklich?</p><p><b>Offene Fragen:</b> 2–3 ganze Sätze, eigene Worte, nicht abschreiben.</p>`);
  s.appendChild(el("div", "row center mt")).append(btn("⬅ zurück", "ghost", () => showTitle()));
}

/* ---------- Generalprobe ---------- */
const GP_TEXT = {id:"gp-fog", label:"Part A · Reading comprehension", title:"The Day the Fog Came",
  text:`<p>Carys had only lived in Betws-y-Coed for three weeks. She missed her old school in Cardiff, and she still didn't have a real friend in her new class. So when Mr Hughes announced a class walk to a lake in the mountains, she wasn't excited at all.</p>
<p>The morning was sunny, and everybody was in a good mood. Tom, the loudest boy in the class, told jokes the whole time. Carys walked at the back and looked at the hills. Secretly, she had to admit that they were beautiful.</p>
<p>After lunch at the lake, the weather changed very quickly. Grey fog came down from the mountains, and soon Carys couldn't see the others any more. She called their names, but nobody answered. Her heart was beating fast. "If I stay here, somebody will find me," she told herself, and she sat down on a rock.</p>
<p>Ten minutes later she heard a voice. It was Tom. He had lost the group too, and for the first time he didn't look funny at all – he looked frightened. "Have you got a phone?" he asked. Carys had one, but there was no signal. Then she remembered something her grandfather always said: "If you get lost, follow the water downhill." She could hear a little stream nearby.</p>
<p>Together they followed the stream, and after half an hour they saw the car park – and Mr Hughes, who was talking to a mountain rescue team. "Where were you?" he shouted, but he looked very relieved.</p>
<p>On the bus home, Tom sat next to Carys. "Thanks," he said quietly. "Without you, I'd still be up there." Carys smiled. Maybe this new place wasn't so bad after all.</p>`,
  qs:[
    {lv:2, q:"Why wasn't Carys excited about the class walk?", o:["She was ill.", "She was new and didn't have a real friend yet.", "She doesn't like lakes.", "She had to stay at home."], a:1, why:"Sie war erst drei Wochen da, vermisste ihre alte Schule und hatte noch keine Freundin."},
    {lv:1, q:"What happened after lunch?", o:["It started to snow.", "Fog came down and Carys lost the group.", "Tom told jokes.", "The bus arrived."], a:1, why:"„Grey fog came down … soon Carys couldn't see the others any more.“"},
    {lv:2, q:"Why did Carys sit down on a rock?", o:["She was tired.", "She thought somebody would find her if she stayed there.", "She wanted to eat.", "She hurt her foot."], a:1, why:"„If I stay here, somebody will find me.“"},
    {lv:1, q:"How did Tom look when he found Carys?", o:["Frightened.", "Bored.", "Angry.", "Funny as usual."], a:0, why:"„he didn't look funny at all – he looked frightened“."},
    {lv:3, q:"Mr Hughes \"shouted, but he looked very relieved\". What does this show?", o:["He was angry, but mostly glad that they were safe.", "He didn't care about them.", "He wanted to go home.", "He was angry with the rescue team."], a:0, why:"Er schimpft, aber vor allem ist er erleichtert (relieved), dass die beiden wieder da sind."},
  ],
  open:[
    {q:"How did Carys help Tom?", keys:[["water", "stream", "downhill"], ["grandfather", "grandpa", "remembered"], ["car park", "group", "found", "way", "back"]], need:2, clue:"Woran erinnerte sie sich? Was haben die beiden gemacht?",
      model:"Carys remembered a tip from her grandfather: lost walkers should go downhill along a stream. So she and Tom walked next to a small stream until they reached the car park."},
    {q:"How did Carys' feelings change during the day?", keys:[["not excited", "sad", "lonely", "missed", "bored", "unhappy"], ["scared", "afraid", "frightened", "heart", "nervous"], ["happy", "smiled", "not so bad", "friend", "better", "glad"]], need:2, clue:"Morgens? Im Nebel? Am Ende im Bus?",
      model:"In the morning Carys wasn't excited because she felt lonely in her new town. In the fog she was scared. In the end she was happy because Tom thanked her, and maybe she found a new friend."},
  ]};
function showGP(){
  const s = screen("gp");
  s.append(el("div", "titlebg dim", sceneArt("h11-watkin-path")), el("div", "titleshade"));
  const box = el("div", "endbox");
  box.append(el("h2", "", "📝 Generalprobe"), el("p", "", "Eine Probe-Klassenarbeit wie am " + fmtDate(S.testDate) + ": <b>Part A Reading</b>, <b>Part B Grammar</b>, <b>Part C Writing</b>."),
    el("p", "small", "Wie in der echten Arbeit: <b>keine Hilfen</b>, keine Wortbausteine, bei Multiple Choice nur ein Versuch. Plane etwa 45 Minuten ein. Du kannst die Teile auch an zwei Tagen machen."));
  if(S.gpBest) box.append(el("p", "small", `Bisher bestes Ergebnis: <b>${S.gpBest.pct} %</b> (Note etwa ${S.gpBest.grade}).`));
  const r = el("div", "col");
  r.append(btn("▶ Generalprobe starten", "pri big", () => runGP()), btn("⬅ zurück", "ghost", () => showTitle()));
  box.append(r); s.append(box);
}
function runGP(){
  const oldMode = S.mode; S.mode = "profi";
  const topics = ["The day our class got lost in the fog", "A school trip with a big surprise", "An unusual find on the beach"];
  const parts = [
    Object.assign({kind:"reading"}, GP_TEXT),
    {kind:"gaps", label:"Part B", de:"<b>Part B · Grammar.</b> Lies den Hinweis, wähle den Typ, fülle beide Lücken.", items:["g20", "h13", "g24", "h15", "g21", "h24", "g10", "h02"]},
    {kind:"order", de:"<b>Part B · Grammar.</b> Bilde Fragen.", items:[ORDER_LIST[4], ORDER_LIST[9]]},
    {kind:"write", id:"gp-report-" + today(), label:"Part C · Writing", title:"Generalprobe: Blog-Report", wkind:"gp", pts:40,
      prompt:`Write a report for your class blog. Choose <b>one</b> topic:<br>A) ${topics[0]}<br>B) ${topics[1]}<br>C) ${topics[2]}<br>It can be real or made up. Write a <b>title</b> and <b>at least four paragraphs</b> in the <b>simple past</b>. Start each paragraph with a <b>topic sentence</b>.`,
      de:"Erst planen (5 Ws im Kopf oder auf Papier), dann schreiben. Am Ende alles nochmal lesen: Simple Past? Großschreibung? Punkt?",
      checklist:["Titel", "4 Absätze", "Topic Sentences", "Simple Past", "Linking Words"],
      fields:[{key:"title", label:"Title", rows:1}, {key:"p1", label:"Paragraph 1", rows:4}, {key:"p2", label:"Paragraph 2", rows:4}, {key:"p3", label:"Paragraph 3", rows:4}, {key:"p4", label:"Paragraph 4", rows:4}],
      joinWith:"\n\n", paragraphs:4, topicEach:true, analyze:{minSent:12, minLink:4},
      model:"<b>The Day Our Class Got Lost in the Fog</b>\n\nLast Friday our class went on a walk to a lake in the mountains. We met at school at eight o'clock, and a bus took us to a small village. The sun was shining, and everybody was in a good mood. After two hours we reached the lake and had a picnic.\n\nAfter lunch the weather suddenly changed. Thick fog came down from the mountains, and we couldn't see the path any more. Some students were scared, so our teacher told us to stay together. We walked very slowly and held hands.\n\nLuckily, my friend Tom remembered the map on his phone. He showed us the way back to the path, and our teacher checked our names every ten minutes. Then we found a sign to the village.\n\nIn the end we all got back safely. We were cold and tired, but we were also proud. At the bus we drank hot chocolate and laughed about our adventure. It was the most exciting school trip of the year!"},
  ];
  const res = {};
  runTasks("📝 Generalprobe", parts, total => {
    S.mode = oldMode;
    const [rA, rB1, rB2, rC] = total.results;
    const R = [rA.score, rA.max], Gs = [rB1.score + rB2.score, rB1.max + rB2.max], W = [Math.round(rC.score / Math.max(1, rC.max) * 15), 15];
    const pct = Math.round((R[0] + Gs[0] + W[0]) / (R[1] + Gs[1] + W[1]) * 100);
    const grade = gradeOf(pct);
    S.gp = {date:today(), R, G:Gs, W, pct, grade};
    if(!S.gpBest || pct > S.gpBest.pct) S.gpBest = {pct, grade, date:today()};
    save();
    modal(`<h2>Generalprobe geschafft! 🎉</h2><table class="tbl"><tr><td>Part A · Reading</td><td><b>${R[0]} / ${R[1]}</b></td></tr><tr><td>Part B · Grammar</td><td><b>${Gs[0]} / ${Gs[1]}</b></td></tr><tr><td>Part C · Writing (Checkliste)</td><td><b>${W[0]} / ${W[1]}</b></td></tr><tr><td>Gesamt</td><td><b>${pct} %</b></td></tr></table><p class="big">Note etwa: <b>${grade}</b></p><p class="small">Grobe Schätzung. Den Text in Part C sollte ein Erwachsener mit der Checkliste gegenlesen (Elternbereich).</p>`,
      [["Zur Auswertung", "pri", () => showReport()]], true);
  }, {onCancel:() => { S.mode = oldMode; save(); }});
}
function gradeOf(p){ return p >= 92 ? "1" : p >= 87 ? "1–" : p >= 80 ? "2" : p >= 73 ? "2–" : p >= 66 ? "3" : p >= 59 ? "3–" : p >= 52 ? "4" : p >= 45 ? "4–" : p >= 18 ? "5" : "6"; }

/* ---------- Auswertung ---------- */
function reportHTML(forParents){
  const gm = g => groupMastery(g);
  const est = S.gp ? S.gp.pct : (() => { const r = gm("R"), g = gm("G"), w = gm("W"); const v = [[r, .3], [g, .35], [w, .35]].filter(x => x[0] != null); if(!v.length) return null; const sw = v.reduce((a, b) => a + b[1], 0); return Math.round(v.reduce((a, b) => a + b[0] * b[1], 0) / sw * 100); })();
  let h = `<div class="repgrid">`;
  ["R", "G", "W"].forEach(g => { const m = gm(g); h += `<div class="repbox"><div class="rt">${GROUPS[g]}</div><div class="big">${m == null ? "–" : Math.round(m * 100) + " %"}</div><div class="mbar"><i style="width:${m == null ? 0 : Math.round(m * 100)}%"></i></div></div>`; });
  h += `</div>`;
  if(est != null) h += `<p class="center">Prognose: <b>${est} %</b> → Note etwa <b>${gradeOf(est)}</b> <span class="small">(${S.gp ? "aus der Generalprobe vom " + fmtDate(S.gp.date) : "aus dem bisherigen Spiel – mach die Generalprobe für eine genauere Prognose"})</span></p>`;
  const rated = Object.keys(SKILLS).filter(k => S.skill[k] && S.skill[k].hist.length >= 2);
  const strong = rated.filter(k => mastery(k) >= .8).sort((a, b) => mastery(b) - mastery(a)).slice(0, 4);
  const weak = rated.filter(k => mastery(k) < .7).sort((a, b) => mastery(a) - mastery(b)).slice(0, 4);
  h += `<div class="twocol"><div><h3>💪 Stärken</h3>${strong.length ? "<ul>" + strong.map(k => `<li>${SKILLS[k].n} <span class="small">(${Math.round(mastery(k) * 100)} %)</span></li>`).join("") + "</ul>" : "<p class='small'>Noch zu wenig Daten.</p>"}</div>`;
  h += `<div><h3>🎯 Üben</h3>${weak.length ? "<ul>" + weak.map(k => `<li>${SKILLS[k].n} <span class="small">(${Math.round(mastery(k) * 100)} %)</span></li>`).join("") + "</ul>" : "<p class='small'>Keine großen Baustellen – super!</p>"}</div></div>`;
  h += `<h3>Alle Fähigkeiten</h3><div class="skilllist">` + Object.keys(SKILLS).map(k => { const m = mastery(k), s = S.skill[k]; return `<div class="sk"><span>${SKILLS[k].n}</span><span class="mbar"><i style="width:${m == null ? 0 : Math.round(m * 100)}%;background:${m == null ? "#555" : m >= .8 ? "#5bd17a" : m >= .6 ? "#f2c14e" : "#ff6b6b"}"></i></span><span class="small">${m == null ? "–" : Math.round(m * 100) + " %"}${s ? ` · ${s.ok + s.bad}×` : ""}</span></div>`; }).join("") + `</div>`;
  // Tipps
  const tips = [];
  if(weak.includes("G1")) tips.push("<b>Typ erkennen:</b> Vor jedem Satz laut fragen: „Ist das realistisch?“ Signalwörter im Handbuch ansehen.");
  if(weak.includes("G2") || weak.includes("G4")) tips.push("<b>Typ 1:</b> he/she/it-s und doesn't üben. Kurz-Drill: 5 Sätze mit „If my brother …, he will …“.");
  if(weak.includes("G3")) tips.push("<b>Typ 2:</b> Die Simple-Past-Formen sitzen noch nicht. Unregelmäßige Verben (Handbuch) täglich 5 Minuten.");
  if(weak.includes("W2")) tips.push("<b>Simple Past im Text:</b> Nach dem Schreiben jedes Verb unterstreichen und prüfen: Ist es in der Vergangenheit?");
  if(weak.includes("W1") || weak.includes("W3")) tips.push("<b>Aufbau:</b> Vor dem Schreiben 4 Stichpunkte notieren – einen pro Absatz. Daraus werden die Topic Sentences.");
  if(weak.includes("W5")) tips.push("<b>Großschreibung und Punkt:</b> Am Ende einmal nur auf Satzanfänge und Punkte achten.");
  if(weak.some(k => k[0] === "R")) tips.push("<b>Reading:</b> Bei Warum-Fragen die Stelle im Text suchen und den Satz davor und danach lesen. Bei offenen Fragen: 2–3 ganze Sätze, eigene Worte.");
  if(!tips.length) tips.push("Weiter so: jeden Tag ein Kapitel oder 10 Minuten Schwächen-Mix.");
  h += `<h3>💡 Tipps</h3><ul>${tips.map(t => `<li>${t}</li>`).join("")}</ul>`;
  if(forParents){
    const errs = S.errors.slice(0, 15);
    h += `<h3>🔍 Typische Fehler (die letzten ${errs.length})</h3>` + (errs.length ? `<div class="errlist">${errs.map(e => `<div class="err"><span class="tag">${SKILLS[e.sk] ? SKILLS[e.sk].n : e.sk}</span> ${esc(String(e.txt).replace(/<[^>]+>/g, "")).slice(0, 120)}<br><span class="bad">✗ ${esc(e.given || "–")}</span> ${e.right ? `<span class="good">✓ ${esc(String(e.right).replace(/<[^>]+>/g, ""))}</span>` : ""}</div>`).join("")}</div>` : "<p class='small'>Noch keine Fehler gespeichert.</p>");
    const c = S.cmd; const tot = c.ok + c.typo + c.german + c.unknown;
    h += `<h3>⌨️ Befehle im Abenteuer</h3><p class="small">${tot} Befehle: ${c.ok} verstanden, ${c.typo} mit Tippfehler, ${c.german} auf Deutsch, ${c.unknown} unklar, ${c.help}× Hilfe geholt.</p>`;
  }
  return h;
}
function showReport(){
  const s = screen("report");
  s.append(el("h2", "center", "🏅 Auswertung · Agent P."));
  s.append(el("div", "card", reportHTML(false)));
  const r = el("div", "row center mt");
  r.append(btn("🎯 Training", "pri", () => showTraining()), btn("📝 Generalprobe", "", () => showGP()), btn("👪 Elternbereich", "ghost", () => showParents()));
  s.append(r);
}

/* ---------- Fahrplan ---------- */
function planDays(){
  const out = [], t0 = new Date(today() + "T12:00:00"), tEnd = new Date(S.testDate + "T12:00:00");
  const todo = CH.filter(c => !S.done[c.id]).map(c => ({t:`${c.short} spielen`, ch:c.id}));
  const days = []; for(let d = new Date(t0); d < tEnd; d.setDate(d.getDate() + 1)) days.push(d.toISOString().slice(0, 10));
  days.forEach((d, i) => {
    const last = i === days.length - 1, item = [];
    if(last){ item.push(S.gp ? "Schwächen-Mix + Handbuch lesen" : "📝 Generalprobe", "Früh schlafen gehen 😴"); }
    else if(todo.length && days.length - i - 1 >= 1) { const c = todo.shift(); item.push("▶ " + c.t, "10 Min. Schwächen-Mix"); if(todo.length > days.length - i - 2 && todo.length) item.push("▶ " + todo.shift().t); }
    else item.push(i === days.length - 2 && !S.gp ? "📝 Generalprobe" : "🎯 Schwächen-Mix + ein Absatz schreiben");
    out.push({d, item, done:!!(S.days[d] && S.days[d].a > 0)});
  });
  out.push({d:S.testDate, item:["✏️ Klassenarbeit – du schaffst das!"], test:true});
  return out;
}
function planHTML(){
  return `<div class="plan">${planDays().map(p => `<div class="pday ${p.test ? "test" : ""} ${p.d === today() ? "today" : ""}"><div class="pd">${fmtDate(p.d)}${p.d === today() ? " · heute" : ""}</div><div class="pi">${p.item.join("<br>")}</div><div class="pc">${p.test ? "🎯" : p.done ? "✓" : ""}</div></div>`).join("")}</div>`;
}
function showPlan(){
  const s = screen("planscr");
  s.append(el("h2", "center", "📅 Fahrplan bis zur Klassenarbeit"));
  s.append(el("p", "center small", "Ein Kapitel pro Tag (ca. 30–40 Minuten) und kurz trainieren. Ein ✓ bedeutet: An dem Tag wurde gespielt."));
  s.append(el("div", "card", planHTML()));
  s.appendChild(el("div", "row center mt")).append(btn("⬅ zurück", "ghost", () => showTitle()));
}

/* ---------- Elternbereich ---------- */
function showParents(){
  const s = screen("parents");
  s.append(el("h2", "center", "👪 Elternbereich"));
  const tabs = el("div", "tabs"), body = el("div", "card");
  const T = {
    "Überblick":() => {
      const mins = Object.values(S.days).reduce((a, d) => a + (d.min || 0), 0);
      const dl = daysLeft();
      return `<p><b>Klassenarbeit:</b> ${fmtDate(S.testDate)} (${dl > 0 ? "noch " + dl + " Tage" : "heute / vorbei"}) · Englisch Klasse 7, Access 3 Unit 2 (Wales): Leseverstehen, if-clauses Typ 1 und 2, Writing (Bericht).</p>
        <p><b>Fortschritt:</b> ${CH.map(c => `${c.short} ${S.done[c.id] ? "✓" : "○"}`).join(" · ")}<br><b>Generalprobe:</b> ${S.gp ? `${S.gp.pct} % (Note etwa ${S.gp.grade}) am ${fmtDate(S.gp.date)}` : "noch nicht gemacht"}<br><b>Spielzeit gesamt:</b> ca. ${mins} Minuten · <b>Modus:</b> ${S.mode === "profi" ? "Profi" : "Lehrling"}</p>
        <h3>Spieltage</h3><div class="days">${Object.entries(S.days).sort().map(([d, r]) => `<div class="dayrow"><span>${fmtDate(d)}</span><span>${r.min || 0} Min.</span><span>${r.a ? Math.round(r.ok / r.a * 100) + " % richtig (" + r.a + " Aufgaben)" : "–"}</span></div>`).join("") || "<p class='small'>Noch nicht gespielt.</p>"}</div>
        <h3>Fahrplan</h3>${planHTML()}
        <h3>So ist das Spiel aufgebaut</h3><p class="small">Paul tippt im Text-Adventure englische Befehle (Fehler werden abgefangen und erklärt). An Schlüsselstellen schreibt er ganze If-Sätze, die geprüft werden (will im if-Satz, he/she/it-s, Simple Past, would + Grundform …). Jedes Kapitel hat einen Lesetext mit Fragen in drei Stufen wie bei der Lehrerin und endet mit einem Absatz seines Einsatzberichts. In Kapitel 4 wird daraus ein ganzer Bericht mit 4 Absätzen (Format der Klassenarbeit). Der Showdown hat drei Runden wie die Arbeit. Die Generalprobe ist eine Probe-Klassenarbeit ohne Hilfen.</p>`;
    },
    "Auswertung":() => reportHTML(true),
    "Pauls Texte":() => textsHTML(),
    "Einstellungen":() => "",
  };
  Object.keys(T).forEach((k, i) => { const b = el("button", "tab" + (i ? "" : " on"), k); b.onclick = () => { tabs.querySelectorAll(".tab").forEach(x => x.classList.remove("on")); b.classList.add("on"); show(k); }; tabs.append(b); });
  function show(k){ body.innerHTML = T[k](); if(k === "Einstellungen") settingsInto(body); if(k === "Pauls Texte") wireRatings(body); }
  s.append(tabs, body); show("Überblick");
  s.appendChild(el("div", "row center mt")).append(btn("⬅ zurück zum Spiel", "ghost", () => showTitle()));
}
function textsHTML(){
  if(!S.texts.length) return "<p>Noch keine Texte geschrieben. Die erste Schreibaufgabe kommt am Ende von Kapitel 1.</p>";
  return `<p class="small">Hier stehen alle Texte, die Paul geschrieben hat – mit der automatischen Checkliste und dem Mustertext. Bitte lesen Sie wenigstens die Berichte kurz gegen und bewerten Sie sie mit den Sternen. Das fließt in die Auswertung (Schreiben) ein. Gemeinsam besprechen bringt am meisten: <i>Was ist gut? Was fehlt noch?</i></p>` +
    S.texts.slice().reverse().map((t, i) => { const idx = S.texts.length - 1 - i; return `<div class="ptext"><div class="pth"><b>${esc(t.title)}</b> <span class="small">${new Date(t.t).toLocaleString("de-DE", {weekday:"short", day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit"})}</span></div>
      <div class="mine">${esc(t.text).replace(/\n/g, "<br>")}</div>
      ${t.auto && t.auto.checks ? `<div class="small">${t.auto.checks.map(c => `${c.ok ? "✓" : "✗"} ${c.label}`).join(" · ")}</div>` : ""}
      ${t.model ? `<details><summary>Mustertext</summary><div class="model">${t.model.replace(/\n/g, "<br>")}</div></details>` : ""}
      ${t.kind !== "open" ? `<div class="rate" data-i="${idx}">${["Inhalt", "Aufbau", "Sprache"].map((c, j) => `<span class="rc">${c}: ${[0, 1, 2].map(v => `<button class="star ${t.rating && t.rating[j] >= v + 1 ? "on" : ""}" data-j="${j}" data-v="${v + 1}">★</button>`).join("")}</span>`).join("")}</div>` : ""}</div>`; }).join("");
}
function wireRatings(box){
  box.querySelectorAll(".rate").forEach(r => r.addEventListener("click", e => {
    const b = e.target.closest(".star"); if(!b) return;
    const t = S.texts[+r.dataset.i]; t.rating = t.rating || [0, 0, 0];
    const j = +b.dataset.j, v = +b.dataset.v; t.rating[j] = t.rating[j] === v ? v - 1 : v;
    // Elternbewertung zählt ins Schreiben
    rec(j === 0 ? "W6" : j === 1 ? "W3" : "W2", t.rating[j] >= 2); save();
    r.querySelectorAll(`.star[data-j="${j}"]`).forEach(x => x.classList.toggle("on", +x.dataset.v <= t.rating[j]));
    toast("Bewertung gespeichert");
  }));
}
function settingsInto(body){
  body.innerHTML = "";
  body.append(el("h3", "", "Datum der Klassenarbeit"));
  const di = el("input", "dateinp"); di.type = "date"; di.value = S.testDate; di.onchange = () => { S.testDate = di.value || TEST_DEFAULT; save(); toast("Datum gespeichert"); };
  body.append(di);
  body.append(el("h3", "", "Modus"));
  const r1 = el("div", "row");
  r1.append(btn("🧭 Lehrling" + (S.mode !== "profi" ? " ✓" : ""), S.mode !== "profi" ? "pri small" : "ghost small", () => { S.mode = "lehrling"; save(); settingsInto(body); }), btn("🕶️ Profi" + (S.mode === "profi" ? " ✓" : ""), S.mode === "profi" ? "pri small" : "ghost small", () => { S.mode = "profi"; save(); settingsInto(body); }));
  body.append(r1, el("p", "small", "Lehrling: Verb-Knöpfe, Satzanfänge, Wortbausteine, markierte Signalwörter. Profi: alles selbst tippen, wie in der Klassenarbeit. Empfehlung: Lehrling für Kapitel 1–2, danach Profi."));
  body.append(el("h3", "", "Ton und Vorlesen"));
  const r2 = el("div", "row"); r2.append(btn(S.sound ? "🔊 Ton an" : "🔇 Ton aus", "ghost small", () => { S.sound = !S.sound; save(); settingsInto(body); }), btn("🔊 Stimme testen", "ghost small", () => speak("Hello Agent P. Welcome to North Wales!")));
  body.append(r2);
  body.append(el("h3", "", "Als App auf dem iPad"));
  body.append(el("p", "small", "In Safari: Teilen-Symbol → „Zum Home-Bildschirm“. Dann startet das Spiel wie eine App im Vollbild."));
  if(!isApp()) body.append(el("p", "small warnline", "Wichtig: Die App hat einen eigenen Speicher. Vorher unten den Sicherungscode erzeugen und in der App auf dem Startbildschirm einfügen. Danach immer nur über das App-Symbol spielen."));
  body.append(el("h3", "", "Spielstand sichern / umziehen"));
  body.append(el("p", "small", "Der Spielstand liegt nur in diesem Browser. Zum Umziehen auf ein anderes Gerät: Code erzeugen, kopieren, dort einfügen."));
  const ta = el("textarea", "savecode"); ta.rows = 3; ta.placeholder = "Sicherungscode …";
  const r3 = el("div", "row");
  r3.append(btn("📋 Code erzeugen", "ghost small", () => { ta.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); ta.select(); try{ navigator.clipboard.writeText(ta.value).then(() => toast("Code kopiert!"), () => {}); }catch(e){} }),
    btn("⬆ Code einlesen", "ghost small", () => importCode(ta.value)));
  body.append(ta, r3);
  body.append(el("h3", "", "Neu anfangen"));
  const rb = btn("🗑️ Spielstand löschen", "ghost small", () => {}); confirm2(rb, "Wirklich alles löschen? Nochmal tippen!", () => { localStorage.removeItem(KEY); S = fresh(); save(); showTitle(); });
  body.append(rb);
}
function importCode(code){
  try{ const o = JSON.parse(decodeURIComponent(escape(atob(String(code).trim())))); if(!o || !o.v) throw 0; S = Object.assign(fresh(), o); save(); toast("Spielstand übernommen ✓"); showTitle(); }
  catch(e){ toast("Der Code passt nicht. Bitte ganz kopieren."); }
}

/* ---------- Start ---------- */
function boot(){
  load();
  document.addEventListener("click", () => ac(), {once:true});
  if(S.started && S.ch && !S.done[S.ch] && S.logs[S.ch] && S.logs[S.ch].length) showTitle();
  else showTitle();
}
window.addEventListener("load", boot);
