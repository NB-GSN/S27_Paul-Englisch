/* ================================================================
   Aufgaben: Lücken, Typ erkennen, Sätze schreiben, Fragen bauen,
   Reading, Writing-Werkstatt, Simple Past, Topic Sentences
   ================================================================ */
// Vorlage "If Amelie {if:bring/3s} her camera, she {main:take} photos." -> Teile
function parseTpl(s){
  const parts = []; let last = 0; const re = /\{(if|main):([^}]+)\}/g; let m;
  while((m = re.exec(s))){
    if(m.index > last) parts.push(s.slice(last, m.index));
    let [verb, a, b] = m[2].split("/"); verb = verb.trim();
    const neg = /^not /.test(verb); if(neg) verb = verb.slice(4);
    const slot = {role:m[1], v:verb, neg, p:"pl"};
    [a, b].forEach(x => { if(!x) return; if(/^(1s|2|3s|pl)$/.test(x)) slot.p = x; else slot.aux = x; });
    parts.push(slot); last = re.lastIndex;
  }
  if(last < s.length) parts.push(s.slice(last));
  return parts;
}
const slotHint = sl => (sl.neg ? "not " : "") + (sl.v === "can" ? "can" : sl.v) + (sl.aux && sl.aux !== "will" && sl.aux !== "would" ? " – " + sl.aux : "");
function fullSentence(it){ return parseTpl(it.s).map(p => typeof p === "string" ? p : shown(p, it.t)).join(""); }
function gapSentence(it){ return parseTpl(it.s).map(p => typeof p === "string" ? p : `___ (${slotHint(p)})`).join(""); }
// Signalwörter im Kontext hervorheben (Lehrling)
const CLUES1 = ["might", "may", "possible", "plans", "tomorrow", "is going to", "are going to", "maybe", "perhaps", "wants to", "could happen", "is possible", "this week", "tonight", "today", "later"];
const CLUES2 = ["imagine", "cannot", "can't", "doesn't have", "don't have", "isn't", "aren't", "is not", "are not", "not a", "no ", "never", "only a dream", "dream", "impossible", "not real", "made of glass", "does not", "do not", "pretend"];
function markClues(ctx){
  if(S.mode === "profi") return esc(ctx);
  let h = esc(ctx);
  [...CLUES2, ...CLUES1].forEach(c => { h = h.replace(new RegExp("\\b(" + c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), m => `<u class="clue">${m}</u>`); });
  return h;
}

/* ---------- Aufgaben-Abfolge in einem Blatt ---------- */
function runTasks(title, list, done, opts = {}){
  const sh = openSheet(title, opts.cls || "");
  if(opts.closable !== false){ const x = el("button", "sheetx", "✕"); x.title = "Später weitermachen"; x.onclick = () => { closeSheet(); if(opts.onCancel) opts.onCancel(); }; sh.head.append(x); }
  const total = {score:0, max:0, results:[]};
  let i = 0;
  function next(){
    if(i >= list.length){ closeSheet(); done && done(total); return; }
    const def = list[i++]; runTasks.cur = def;
    sh.body.innerHTML = ""; sh.body.scrollTop = 0;
    if(list.length > 1) sh.body.append(el("div", "stepdots", list.map((_, k) => `<span class="${k < i - 1 ? "done" : k === i - 1 ? "cur" : ""}"></span>`).join("")));
    const fn = TASKS[def.kind];
    fn(sh.body, def, r => { total.score += r.score || 0; total.max += r.max || 0; total.results.push(r); next(); });
  }
  next();
  return sh;
}
function taskIntro(box, def, deDefault){
  if(def.who) box.append(el("div", "e-npc tnpc", `<div class="av">${portrait(def.who)}</div><div class="bub"><span class="nm" style="color:${(CAST[def.who] || {}).col || "#9fd"}">${(CAST[def.who] || {name:def.who}).name}</span>${def.say || ""}</div>`));
  if(def.de || deDefault) box.append(el("p", "de", def.de || deDefault));
}
function doneBtn(box, label, fn){ const b = btn(label || "Weiter ▶", "pri", fn); const r = el("div", "row center mt"); r.append(b); box.append(r); setTimeout(() => b.scrollIntoView({behavior:"smooth", block:"nearest"}), 50); return b; }

const TASKS = {};

/* ---------- 1) Lückensätze mit Typ-Entscheidung ---------- */
TASKS.gaps = (box, def, done) => {
  taskIntro(box, def, "Lies erst den Hinweis. Ist es <b>wirklich möglich</b> (Typ 1, „Mission Possible“) oder <b>nur ausgedacht</b> (Typ 2, „Mission Very Unlikely“)? Dann füll beide Lücken aus.");
  const items = def.items.map(x => typeof x === "string" ? GRAM[x] : x).filter(Boolean);
  let k = 0, score = 0;
  const area = el("div", "gaparea"); box.append(area);
  const prog = el("div", "small center mt"); box.append(prog);
  function show(){
    if(k >= items.length){ area.innerHTML = ""; prog.innerHTML = ""; const r = {score, max:items.length * 2, kind:"gaps"}; if(def.after) def.after(r); done(r); return; }
    prog.textContent = `Satz ${k + 1} von ${items.length}`;
    const it = items[k]; area.innerHTML = "";
    const card = el("div", "gapcard");
    card.append(el("div", "ctx", `🔎 ${markClues(it.c)}`));
    const sent = el("div", "gsent", gapSentence(it).replace(/___ \(([^)]+)\)/g, "<span class='gapph'>___ <i>($1)</i></span>"));
    card.append(sent);
    const typeRow = el("div", "row center typerow");
    const b1 = btn("Typ 1 · Mission Possible", "type1", () => pickType(1)), b2 = btn("Typ 2 · Mission Very Unlikely", "type2", () => pickType(2));
    typeRow.append(b1, b2); card.append(typeRow);
    const fb = el("div", "fb"); card.append(fb);
    area.append(card);
    let typeOk = null;
    function pickType(t){
      typeOk = t === it.t; rec("G1", typeOk);
      [b1, b2].forEach(b => b.disabled = true);
      (t === 1 ? b1 : b2).classList.add(typeOk ? "right" : "wrong"); if(!typeOk) (it.t === 1 ? b1 : b2).classList.add("right");
      if(typeOk){ sfx("ok"); fb.innerHTML = `<span class="okt">✓ Richtig, ${it.t === 1 ? "das kann wirklich passieren." : "das ist nur ausgedacht."}</span>`; }
      else { sfx("bad"); fb.innerHTML = `<span class="badt">✗ ${it.t === 1 ? "Das kann <b>wirklich</b> passieren → Typ 1." : "Das ist <b>nicht real</b>, nur vorgestellt → Typ 2."}</span>`; logError("G1", it.c, "Typ " + t, "Typ " + it.t); addRevenge(it); }
      fillStep();
    }
    function fillStep(){
      sent.innerHTML = "";
      const parts = parseTpl(it.s), inputs = [];
      parts.forEach(p => {
        if(typeof p === "string"){ sent.append(document.createTextNode(p)); return; }
        const w = el("span", "gapw"); const inp = noAuto(el("input", "gapin")); inp.placeholder = slotHint(p); inp.size = Math.max(9, slotHint(p).length + 6);
        w.append(inp); sent.append(w); inputs.push({inp, slot:p});
      });
      if(inputs[0]) setTimeout(() => inputs[0].inp.focus(), 60);
      let tries = 0;
      const chk = btn("Prüfen ✓", "pri", () => check());
      const r = el("div", "row center mt"); r.append(chk); card.append(r);
      inputs.forEach((o, n) => o.inp.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); if(inputs[n + 1]) inputs[n + 1].inp.focus(); else check(); } }));
      function check(){
        tries++;
        const msgs = []; let allOk = true;
        inputs.forEach(o => { const d = diagnose(o.inp.value, o.slot, it.t); o.inp.classList.toggle("right", !d); o.inp.classList.toggle("wrong", !!d); if(d){ allOk = false; msgs.push(d); } });
        if(allOk){
          sfx("ok"); const pts = tries === 1 ? 2 : 1; score += pts; addPts(tries === 1 ? 4 : 2);
          rec(it.t === 1 ? "G2" : "G3", tries === 1); if(/\{(if|main):not /.test(it.s)) rec("G4", tries === 1);
          revengeHit(it.id);
          fb.innerHTML = `<span class="okt">✓ Super! ${esc(fullSentence(it))}</span>`;
          chk.remove(); r.append(btn("Weiter ▶", "pri", () => { k++; show(); }));
          return;
        }
        sfx("bad");
        if(tries === 1){
          logError(it.t === 1 ? "G2" : "G3", gapSentence(it), inputs.map(o => o.inp.value).join(" / "), fullSentence(it));
          addRevenge(it);
          fb.innerHTML = msgs.map(m => `<div class="badt">✗ ${m.replace(/Richtig: <b>[^<]*<\/b>/, "")}</div>`).join("") + `<div class="small">Versuch es nochmal!</div>`;
          rec(it.t === 1 ? "G2" : "G3", false); if(/\{(if|main):not /.test(it.s)) rec("G4", false);
        } else {
          fb.innerHTML = msgs.map(m => `<div class="badt">✗ ${m}</div>`).join("") + `<div class="okt">So heißt der Satz: ${esc(fullSentence(it))}</div>`;
          chk.remove(); r.append(btn("Weiter ▶", "pri", () => { k++; show(); }));
        }
      }
    }
  }
  show();
};

/* ---------- 2) nur Typ erkennen (schnell) ---------- */
TASKS.type = (box, def, done) => {
  taskIntro(box, def, "Lies den Hinweis und den Satz. <b>Typ 1</b> = kann wirklich passieren. <b>Typ 2</b> = nur ausgedacht, unwahrscheinlich.");
  const items = def.items.map(x => typeof x === "string" ? GRAM[x] : x).filter(Boolean);
  let k = 0, score = 0, code = "";
  const area = el("div", "gaparea"); box.append(area);
  const codeBox = def.code ? el("div", "codebox", "") : null; if(codeBox) box.prepend(codeBox);
  const upd = () => { if(codeBox) codeBox.innerHTML = `🔐 Code: <b>${(code + "_____".slice(code.length)).split("").join(" ")}</b>`; };
  upd();
  function show(){
    if(k >= items.length){ const r = {score, max:items.length, kind:"type"}; done(r); return; }
    const it = items[k]; area.innerHTML = "";
    const card = el("div", "gapcard");
    card.append(el("div", "small", `${k + 1} / ${items.length}`), el("div", "ctx", `🔎 ${markClues(it.c)}`), el("div", "gsent", esc(gapSentence(it).replace(/ \([^)]*\)/g, ""))));
    const row = el("div", "row center typerow"), fb = el("div", "fb");
    const go = t => {
      const ok = t === it.t; rec("G1", ok);
      if(ok){ sfx("ok"); score++; addPts(2); code += String(t); upd(); revengeHit(it.id); fb.innerHTML = `<span class="okt">✓ ${it.t === 1 ? "Mission Possible – das kann wirklich passieren." : "Mission Very Unlikely – das ist nur ausgedacht."}</span><div class="small">${esc(fullSentence(it))}</div>`; }
      else { sfx("bad"); logError("G1", it.c, "Typ " + t, "Typ " + it.t); addRevenge(it); fb.innerHTML = `<span class="badt">✗ Achte auf den Hinweis! ${it.t === 1 ? "Es kann <b>wirklich</b> passieren → Typ 1." : "Es ist <b>nicht real</b> → Typ 2."}</span><div class="small">${esc(fullSentence(it))}</div>`; if(def.code){ code += String(it.t); upd(); } }
      row.querySelectorAll("button").forEach(b => b.disabled = true);
      card.appendChild(el("div", "row center mt")).append(btn("Weiter ▶", "pri", () => { k++; show(); }));
    };
    row.append(btn("Typ 1 · Possible", "type1", () => go(1)), btn("Typ 2 · Very Unlikely", "type2", () => go(2)));
    card.append(row, fb); area.append(card);
  }
  show();
};

/* ---------- 3) einen If-Satz selbst schreiben ---------- */
TASKS.sentence = (box, def, done) => {
  taskIntro(box, def);
  const tag = def.type === 1 ? "Typ 1 · Mission Possible: if + Simple Present, will + Grundform" : def.type === 2 ? "Typ 2 · Mission Very Unlikely: if + Simple Past, would + Grundform" : "If-Satz";
  box.append(el("div", "rulechip " + (def.type === 2 ? "t2" : "t1"), tag));
  const ta = noAuto(el("textarea", "sentin")); ta.rows = 2;
  if(S.mode !== "profi" && def.start) ta.value = def.start;
  ta.placeholder = def.ph || "Write your sentence …";
  box.append(ta);
  if(S.mode !== "profi" && def.words){ const wb = el("div", "wordbank"); def.words.forEach(w => { const c = el("button", "chip", w); c.onclick = () => { ta.value = (ta.value.replace(/\s+$/, "") + " " + w).trim() + " "; ta.focus(); }; wb.append(c); }); box.append(el("div", "small", "Wortbausteine (antippen):"), wb); }
  setTimeout(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 80);
  const fb = el("div", "fb"); box.append(fb);
  let tries = 0, first = true;
  const chk = btn("Prüfen ✓", "pri", () => check());
  const r = el("div", "row center mt"); r.append(chk); box.append(r);
  ta.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); check(); } });
  function check(){
    const res = checkIfSentence(ta.value, def.type, {need:def.need, names:def.names, min:def.min});
    tries++;
    if(res.ok){
      sfx("ok"); rec("G6", first); if(def.type) rec(def.type === 1 ? "G2" : "G3", first);
      addPts(first ? 8 : 4);
      fb.innerHTML = `<div class="okt">✓ Stark formuliert!</div>` + (res.tips.length ? `<div class="small">Kleiner Feinschliff: ${res.tips.join(" ")}</div>` : "");
      if(res.tips.length) rec("W5", false); else rec("W5", true);
      chk.remove();
      const text = ta.value.trim(); ta.disabled = true;
      r.append(btn("Weiter ▶", "pri", () => done({score:first ? 2 : 1, max:2, kind:"sentence", text})));
      return;
    }
    sfx("bad");
    if(first){ first = false; rec("G6", false); logError("G6", def.say ? def.say.replace(/<[^>]+>/g, "") : "If-Satz", ta.value, def.model || ""); }
    let h = res.errs.map(e => `<div class="badt">✗ ${e}</div>`).join("");
    if(tries >= 2 && def.model) h += `<div class="small">💡 Beispiel: <i>${esc(def.model)}</i></div>`;
    if(tries >= 3){
      h += `<div class="small">Du kannst das Beispiel abschreiben und anpassen.</div>`;
      if(!r.querySelector(".skipb")){ const sk = btn("Beispiel übernehmen", "ghost skipb", () => { ta.value = def.model; check(); }); r.append(sk); }
    }
    fb.innerHTML = h;
  }
};

/* ---------- 4) Fragen bauen (Wortstellung) ---------- */
TASKS.order = (box, def, done) => {
  taskIntro(box, def, "Bring die Wörter in die richtige Reihenfolge und bilde eine Frage. Tipp: <b>Fragewort + will/would + Subjekt + Verb … if …</b>");
  let k = 0, score = 0; const area = el("div", "gaparea"); box.append(area);
  function show(){
    if(k >= def.items.length){ done({score, max:def.items.length, kind:"order"}); return; }
    const it = def.items[k]; area.innerHTML = "";
    const card = el("div", "gapcard");
    const words = it.w.split(" / ").map(x => x.trim());
    card.append(el("div", "small", `${k + 1} / ${def.items.length}`), el("div", "ctx", words.map(w => `<span class="wtile">${esc(w)}</span>`).join(" ")));
    const ta = noAuto(el("input", "sentin")); ta.placeholder = "Type the question …"; card.append(ta);
    if(S.mode !== "profi"){
      const wb = el("div", "wordbank"); const used = [];
      words.forEach((w, n) => { const c = el("button", "chip", w); c.onclick = () => { if(c.disabled) return; ta.value = (ta.value.trim() + " " + w).trim().replace(/ \?$/, "?"); c.disabled = true; used.push(c); }; wb.append(c); });
      const undo = el("button", "chip ghost", "⌫ löschen"); undo.onclick = () => { ta.value = ""; wb.querySelectorAll("button").forEach(b => b.disabled = false); }; wb.append(undo);
      card.append(wb);
    }
    const fb = el("div", "fb"); card.append(fb);
    let tries = 0;
    const chk = btn("Prüfen ✓", "pri", () => {
      tries++;
      const n = x => norm(x).replace(/[,?]/g, "").replace(/\s+/g, " ").trim();
      const ok = it.a.some(a => n(a) === n(ta.value));
      if(ok){
        sfx("ok"); if(tries === 1){ score++; addPts(4); } rec("G5", tries === 1);
        const caps = /^[A-Z]/.test(ta.value.trim()) && /\?$/.test(ta.value.trim());
        fb.innerHTML = `<div class="okt">✓ ${esc(it.a[0])}</div>` + (caps ? "" : `<div class="small">Denk an den großen Anfangsbuchstaben und das Fragezeichen.</div>`);
        chk.remove(); r.append(btn("Weiter ▶", "pri", () => { k++; show(); }));
      } else {
        sfx("bad");
        if(tries === 1){ rec("G5", false); logError("G5", it.w, ta.value, it.a[0]); }
        if(tries >= 2){ fb.innerHTML = `<div class="badt">✗ So ist es richtig:</div><div class="okt">${esc(it.a[0])}</div>`; chk.remove(); r.append(btn("Weiter ▶", "pri", () => { k++; show(); })); }
        else fb.innerHTML = `<div class="badt">✗ Noch nicht. Fragen beginnen mit dem Fragewort, dann <b>${/would/.test(it.w) ? "would" : "will"}</b>, dann wer, dann das Verb. Der if-Teil kommt ans Ende.</div>`;
      }
    });
    const r = el("div", "row center mt"); r.append(chk); card.append(r);
    ta.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); chk.click(); } });
    area.append(card);
  }
  show();
};

/* ---------- 5) Reading ---------- */
function readingText(def){
  const box = el("div", "readtext");
  box.append(el("div", "rtkind", def.label || "Text"), el("h3", "", esc(def.title)));
  box.append(el("div", "rtbody", def.text));
  const sp = speakBtn(() => def.title + ". " + def.text.replace(/<[^>]+>/g, " "), "🔊 Vorlesen"); sp.className = "btn ghost small";
  const st = el("button", "btn ghost small", "⏹"); st.onclick = () => stopSpeak();
  const r = el("div", "row"); r.append(sp, st); box.append(r);
  return box;
}
TASKS.reading = (box, def, done) => {
  taskIntro(box, def, def.de || "Lies den Text genau. Danach kommen Fragen. Du darfst jederzeit wieder in den Text schauen.");
  const txt = readingText(def); box.append(txt);
  let score = 0, max = 0;
  const qs = def.qs || [];
  const startQ = doneBtn(box, "Zu den Fragen ▶", () => {
    startQ.parentNode.remove(); txt.classList.add("collapsed");
    const tog = el("button", "btn ghost small", "📄 Text zeigen / verstecken"); tog.onclick = () => txt.classList.toggle("collapsed");
    txt.before(tog);
    let k = 0; const area = el("div", "qarea"); box.append(area);
    const LV = {1:["Base Camp", "R1", 1], 2:["Waterfall Camp", "R2", 2], 3:["Summit Camp", "R3", 3]};
    function nextQ(){
      if(k >= qs.length) return openQs();
      const q = qs[k], lv = LV[q.lv || 1]; max += lv[2];
      const card = el("div", "qcard lv" + (q.lv || 1));
      card.append(el("div", "qlv", `${lv[0]} · ${lv[2]} ${lv[2] > 1 ? "Punkte" : "Punkt"}`), el("div", "qq", `${k + 1}. ${esc(q.q)}`));
      const opts = el("div", "opts"); let tries = 0;
      q.o.forEach((o, n) => {
        const b = el("button", "opt", `<b>${"ABCD"[n]}</b> ${esc(o)}`);
        b.onclick = () => {
          if(b.disabled) return; tries++;
          if(n === q.a){
            sfx("ok"); b.classList.add("right"); opts.querySelectorAll("button").forEach(x => x.disabled = true);
            if(tries === 1){ score += lv[2]; addPts(lv[2] * 3); }
            rec(lv[1], tries === 1);
            card.append(el("div", "why", "💡 " + q.why));
            card.appendChild(el("div", "row center mt")).append(btn("Weiter ▶", "pri", () => { k++; nextQ(); }));
          } else {
            sfx("bad"); b.classList.add("wrong"); b.disabled = true;
            if(tries === 1){ rec(lv[1], false); logError(lv[1], q.q, o, q.o[q.a]); }
            if(S.mode === "profi" || tries >= 2){
              opts.querySelectorAll("button").forEach(x => x.disabled = true); opts.children[q.a].classList.add("right");
              card.append(el("div", "why", "💡 " + q.why));
              card.appendChild(el("div", "row center mt")).append(btn("Weiter ▶", "pri", () => { k++; nextQ(); }));
            } else card.append(el("div", "small hintline", q.lv === 3 ? "Tipp: Überleg, was die Person <b>fühlt</b> oder <b>wirklich meint</b>. Was steht zwischen den Zeilen?" : q.lv === 2 ? "Tipp: Such im Text die Stelle und lies die Sätze davor und danach. Warum passiert das?" : "Tipp: Such das Schlüsselwort aus der Frage im Text."));
          }
        };
        opts.append(b);
      });
      card.append(opts); area.innerHTML = ""; area.append(card);
      card.scrollIntoView({behavior:"smooth", block:"start"});
    }
    function openQs(){
      const oq = def.open || []; let j = 0;
      function nextO(){
        if(j >= oq.length){ area.innerHTML = ""; const r = {score, max, kind:"reading"}; if(def.after) def.after(r); done(r); return; }
        const q = oq[j]; max += 2;
        const card = el("div", "qcard lvopen");
        card.append(el("div", "qlv", "Open question · 2 Punkte"), el("div", "qq", esc(q.q)), el("p", "de", "Antworte in <b>2–3 ganzen englischen Sätzen</b>, mit eigenen Worten."));
        const ta = noAuto(el("textarea", "sentin")); ta.rows = 4; ta.placeholder = "Write 2–3 sentences …";
        if(S.mode !== "profi" && q.start) ta.value = q.start;
        card.append(ta);
        const fb = el("div", "fb"); card.append(fb);
        const r = el("div", "row center mt"); card.append(r);
        let tries = 0;
        const chk = btn("Prüfen ✓", "pri", () => {
          tries++;
          const v = ta.value.trim(), sents = sentencesOf(v), low = " " + v.toLowerCase() + " ";
          const hits = (q.keys || []).filter(g => g.some(w => low.includes(w)));
          const needHits = q.need || Math.min(2, (q.keys || []).length);
          // abgeschrieben? (7 Wörter am Stück aus dem Text)
          const src = def.text.replace(/<[^>]+>/g, " ").toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
          const mine = v.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
          let copied = false; for(let a = 0; a + 7 <= mine.length && !copied; a++){ const seq = mine.slice(a, a + 7).join(" "); if(src.join(" ").includes(seq)) copied = true; }
          const probs = [];
          if(sents.length < 2) probs.push("Schreib mindestens <b>2 ganze Sätze</b>.");
          if(hits.length < needHits) probs.push("Da fehlt noch etwas Wichtiges. Lies die Stelle im Text noch einmal: " + (q.clue || "Wer? Warum?"));
          if(copied) probs.push("Du hast einen langen Teil abgeschrieben. Sag es mit <b>eigenen Worten</b>.");
          if(sents.some(x => !/^[A-Z]/.test(x)) || !/[.!?]$/.test(v)) probs.push("<span class='small'>Großer Anfangsbuchstabe und Punkt nicht vergessen.</span>");
          const hard = probs.filter(p => !/small/.test(p));
          if(hard.length && tries < 2){ sfx("bad"); fb.innerHTML = probs.map(p => `<div class="badt">✗ ${p}</div>`).join(""); return; }
          chk.remove(); ta.disabled = true;
          fb.innerHTML = (hard.length ? `<div class="badt">Fast. Vergleich mit der Musterantwort:</div>` : `<div class="okt">✓ Gute Antwort! Vergleich sie mit der Musterantwort:</div>`) + `<div class="model">${esc(q.model)}</div><div class="small">Hast du das Gleiche gesagt?</div>`;
          const autoOk = !hard.length;
          const sel = el("div", "row center");
          [["Ja, alles", 2], ["Teilweise", 1], ["Eher nicht", 0]].forEach(([lab, p]) => sel.append(btn(lab, p === 2 ? "pri" : "ghost", () => {
            const pts = autoOk ? p : Math.min(p, 1); score += pts; addPts(pts * 3);
            rec("R4", autoOk && p >= 1); if(!(autoOk && p >= 1)) logError("R4", q.q, v, q.model);
            S.texts.push({id:"open-" + (def.id || def.title) + "-" + j, title:"Antwort: " + q.q, ch:G.ch ? G.ch.id : 0, text:v, model:q.model, kind:"open", auto:{score:autoOk ? 1 : 0, max:1}, self:p, t:Date.now()}); save();
            j++; nextO();
          })));
          fb.append(sel);
        });
        r.append(chk);
        area.innerHTML = ""; area.append(card);
      }
      nextO();
    }
    nextQ();
  });
};

/* ---------- 6) Writing-Werkstatt ---------- */
TASKS.write = (box, def, done) => {
  taskIntro(box, def);
  box.append(el("div", "wtask", `<div class="rtkind">${esc(def.label || "Writing")}</div><div class="wprompt">${def.prompt}</div>`));
  if(def.checklist) box.append(el("div", "wcheck", "<b>Checkliste:</b> " + def.checklist.map(c => `<span>☐ ${c}</span>`).join(" ")));
  if(S.mode !== "profi" && def.words){
    const det = el("details", "wbank"); det.open = !!def.bankOpen;
    det.append(el("summary", "", "🧰 Wortbausteine und Satzanfänge (antippen fügt ein)"));
    const wb = el("div", "wordbank"); def.words.forEach(w => { const c = el("button", "chip", w); c.onclick = () => { const ta = lastTa || tas[0]; if(!ta) return; ta.value = (ta.value.replace(/\s+$/, "") + " " + w).trim() + " "; ta.focus(); }; wb.append(c); });
    det.append(wb); box.append(det);
  }
  const tas = []; let lastTa = null;
  (def.fields || [{key:"text", label:"Your text", rows:7}]).forEach(f => {
    box.append(el("label", "flabel", f.label));
    const ta = noAuto(el("textarea", "wta")); ta.rows = f.rows || 4; ta.placeholder = f.ph || "";
    if(S.mode !== "profi" && f.start) ta.value = f.start;
    if(f.value) ta.value = f.value;
    if(f.rows === 1){ ta.classList.add("one"); }
    ta.onfocus = () => lastTa = ta; ta.dataset.key = f.key; tas.push(ta); box.append(ta);
    if(f.help) box.append(el("div", "small", f.help));
  });
  const fb = el("div", "fb"); box.append(fb);
  const r = el("div", "row center mt"); box.append(r);
  let checks = 0;
  const chk = btn("Text prüfen ✓", "pri", () => check()); r.append(chk);
  function joined(){ return tas.map(t => t.value.trim()).filter(Boolean).join(def.joinWith || "\n\n"); }
  function check(){
    checks++;
    const txt = joined();
    const opt = Object.assign({}, def.analyze || {});
    const body = tas.filter(t => t.dataset.key !== "title");
    const res = analyzeText(body.map(t => t.value.trim()).join(" "), opt);
    const tf = tas.find(t => t.dataset.key === "title");
    if(tf){ const okT = tf.value.trim().split(/\s+/).filter(Boolean).length >= 2; res.checks.unshift({sk:"W3", ok:okT, label:"Titel", help:"Gib deinem Bericht einen Titel, z. B. „My Secret Week in Wales“."}); res.max++; if(okT) res.score++; }
    // Topic Sentence je Absatz-Feld prüfen
    if(def.topicFields){
      def.topicFields.forEach(key => { const ta = tas.find(t => t.dataset.key === key); if(!ta) return; const w = ta.value.trim().split(/\s+/).filter(Boolean).length;
        const okT = w >= 5 && sentencesOf(ta.value).length >= 1; res.checks.unshift({sk:"W1", ok:okT, label:"Topic Sentence geschrieben", help:"Schreib einen ersten Satz mit der Hauptidee (mindestens 5 Wörter)."}); res.max++; if(okT) res.score++; });
    }
    if(def.topicEach){
      const firsts = body.map(t => sentencesOf(t.value)[0] || "").filter(x => x);
      const good = firsts.filter(x => { const w = x.split(/\s+/).length; return w >= 5 && w <= 24; }).length;
      const okE = firsts.length >= def.paragraphs && good >= firsts.length; res.checks.unshift({sk:"W1", ok:okE, label:`Topic Sentences (${good} von ${firsts.length} Absätzen)`, help:"Jeder Absatz beginnt mit einem Satz, der die Hauptidee sagt (5–24 Wörter)."}); res.max++; if(okE) res.score++;
    }
    if(def.paragraphs){
      const paras = tas.filter(t => t.value.trim().split(/\s+/).length >= 8).length;
      const okP = paras >= def.paragraphs; res.checks.unshift({sk:"W3", ok:okP, label:`${def.paragraphs} Absätze (${paras} geschrieben)`, help:"Jeder Absatz braucht eine Topic Sentence und mindestens 2 Details."}); res.max++; if(okP) res.score++;
    }
    const pct = res.max ? res.score / res.max : 0;
    fb.innerHTML = `<div class="wres"><div class="wbar"><i style="width:${Math.round(pct * 100)}%"></i></div><b>${res.score} / ${res.max}</b> Punkte der Checkliste</div>` +
      res.checks.map(c => `<div class="${c.ok ? "okt" : "badt"}">${c.ok ? "✓" : "✗"} ${c.label}${c.ok ? "" : `<div class="small">${c.help}</div>`}</div>`).join("");
    sfx(pct >= .8 ? "ok" : "beep");
    r.innerHTML = "";
    if(pct < 1) r.append(btn("✏️ Überarbeiten", "ghost", () => { tas[0].focus(); fb.scrollIntoView({behavior:"smooth"}); }));
    if(pct >= .6 || checks >= 2) r.append(btn(pct >= .8 ? "Abgeben ▶" : "Trotzdem abgeben ▶", "pri", () => submit(res, txt)));
    r.append(btn("Nochmal prüfen", "ghost", () => check()));
    fb.scrollIntoView({behavior:"smooth", block:"start"});
  }
  function submit(res, txt){
    res.checks.forEach(c => rec(c.sk, c.ok));
    const pts = Math.round(res.score / Math.max(1, res.max) * (def.pts || 20)); addPts(pts);
    const entry = {id:def.id || ("w" + Date.now()), title:def.title || def.label, ch:G.ch ? G.ch.id : 0, kind:def.wkind || "text", text:txt, model:def.model || "", auto:{score:res.score, max:res.max, checks:res.checks.map(c => ({label:c.label, ok:c.ok}))}, t:Date.now()};
    S.texts = S.texts.filter(t => t.id !== entry.id); S.texts.push(entry); save();
    if(def.saveAs) S.flags[def.saveAs] = tas.map(t => t.value.trim());
    box.innerHTML = "";
    box.append(el("div", "okt big", "✓ Text gespeichert! Deine Eltern können ihn im Elternbereich lesen."));
    box.append(el("div", "cmpwrap", `<div class="cmp"><div class="rtkind">Dein Text</div><div class="mine">${esc(txt).replace(/\n/g, "<br>")}</div></div>` + (def.model ? `<div class="cmp"><div class="rtkind">Mustertext zum Vergleichen</div><div class="model">${def.model.replace(/\n/g, "<br>")}</div></div>` : "")));
    if(def.model) box.append(el("p", "de", "Vergleich in Ruhe: Was hat der Mustertext, was dir noch fehlt? Eine gute Idee darfst du dir merken."));
    doneBtn(box, "Weiter ▶", () => done({score:res.score, max:res.max, kind:"write", text:txt}));
  }
};

/* ---------- 7) Simple Past schnell ---------- */
TASKS.past = (box, def, done) => {
  taskIntro(box, def, "Für den Bericht brauchst du das <b>Simple Past</b>. Schreib die Vergangenheitsform.");
  const list = def.verbs; let score = 0;
  const grid = el("div", "pastgrid"); box.append(grid);
  const ins = list.map(v => { const row = el("div", "pastrow", `<span>${v}</span>`); const inp = noAuto(el("input", "gapin")); inp.placeholder = "past"; row.append(inp); grid.append(row); return {v, inp}; });
  ins.forEach((o, n) => o.inp.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); (ins[n + 1] ? ins[n + 1].inp : null)?.focus(); } }));
  setTimeout(() => ins[0].inp.focus(), 60);
  const fb = el("div", "fb"); box.append(fb);
  const r = el("div", "row center mt"); box.append(r);
  r.append(btn("Prüfen ✓", "pri", () => {
    score = 0;
    ins.forEach(o => { const ok = norm(o.inp.value) === past(o.v) || (o.v === "be" && /^(was|were)$/.test(norm(o.inp.value))); o.inp.classList.toggle("right", ok); o.inp.classList.toggle("wrong", !ok); if(!ok){ o.inp.value = o.inp.value + " → " + past(o.v); logError("W2", o.v, o.inp.value, past(o.v)); } else score++; o.inp.disabled = true; });
    rec("W2", score >= list.length - 1); addPts(score);
    sfx(score === list.length ? "ok" : "beep");
    fb.innerHTML = `<div class="${score === list.length ? "okt" : "badt"}">${score} / ${list.length} richtig.</div>` + (score < list.length ? `<div class="small">Die roten Verben sind unregelmäßig – merk sie dir für den Bericht!</div>` : "");
    r.innerHTML = ""; r.append(btn("Weiter ▶", "pri", () => done({score, max:list.length, kind:"past"})));
  }));
};

/* ---------- 8) Topic Sentence auswählen ---------- */
TASKS.topic = (box, def, done) => {
  taskIntro(box, def, "Eine <b>Topic Sentence</b> steht am Anfang eines Absatzes und sagt die <b>Hauptidee</b>. Die Details kommen danach.");
  let k = 0, score = 0; const area = el("div", "gaparea"); box.append(area);
  function show(){
    if(k >= def.items.length){ done({score, max:def.items.length, kind:"topic"}); return; }
    const it = def.items[k]; area.innerHTML = "";
    const card = el("div", "gapcard");
    card.append(el("div", "small", "Welcher Satz passt am besten als Topic Sentence an den Anfang?"), el("div", "para", `<span class="gapph">[ ? ]</span> ${esc(it.para)}`));
    const opts = el("div", "opts");
    it.o.forEach((o, n) => { const b = el("button", "opt", esc(o)); b.onclick = () => {
      const ok = n === it.a; rec("W1", ok); opts.querySelectorAll("button").forEach(x => x.disabled = true);
      b.classList.add(ok ? "right" : "wrong"); if(!ok) opts.children[it.a].classList.add("right");
      if(ok){ sfx("ok"); score++; addPts(3); } else { sfx("bad"); logError("W1", it.para.slice(0, 60) + "…", o, it.o[it.a]); }
      card.append(el("div", "why", "💡 " + it.why));
      card.appendChild(el("div", "row center mt")).append(btn("Weiter ▶", "pri", () => { k++; show(); }));
    }; opts.append(b); });
    card.append(opts); area.append(card);
  }
  show();
};

/* ---------- 9) einfache Auswahlfrage ---------- */
TASKS.mc = (box, def, done) => {
  taskIntro(box, def);
  let k = 0, score = 0; const area = el("div", "gaparea"); box.append(area);
  function show(){
    if(k >= def.items.length){ done({score, max:def.items.length, kind:"mc"}); return; }
    const it = def.items[k]; area.innerHTML = "";
    const card = el("div", "gapcard"); card.append(el("div", "qq", it.q));
    const opts = el("div", "opts");
    it.o.forEach((o, n) => { const b = el("button", "opt", esc(o)); b.onclick = () => {
      const ok = n === it.a; if(it.sk) rec(it.sk, ok); opts.querySelectorAll("button").forEach(x => x.disabled = true);
      b.classList.add(ok ? "right" : "wrong"); if(!ok) opts.children[it.a].classList.add("right");
      if(ok){ sfx("ok"); score++; addPts(2); } else { sfx("bad"); if(it.sk) logError(it.sk, it.q.replace(/<[^>]+>/g, ""), o, it.o[it.a]); }
      if(it.why) card.append(el("div", "why", "💡 " + it.why));
      card.appendChild(el("div", "row center mt")).append(btn("Weiter ▶", "pri", () => { k++; show(); }));
    }; opts.append(b); });
    card.append(opts); area.append(card);
  }
  show();
};
// kurze Texteinblendung im Blatt (Brief, Notiz, Plakat)
TASKS.note = (box, def, done) => {
  taskIntro(box, def);
  box.append(readingText(def));
  doneBtn(box, def.btn || "Weiter ▶", () => done({score:0, max:0, kind:"note"}));
};
