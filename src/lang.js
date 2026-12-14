/* ================================================================
   Sprache: Verbformen, Prüfung von If-Sätzen, Text-Analyse
   ================================================================ */
// unregelmäßige Verben: Grundform -> Simple Past
const IRR = {
  be:"was", have:"had", do:"did", go:"went", see:"saw", come:"came", get:"got", take:"took", make:"made", find:"found",
  bring:"brought", buy:"bought", think:"thought", catch:"caught", teach:"taught", fight:"fought",
  fly:"flew", know:"knew", throw:"threw", grow:"grew", draw:"drew", blow:"blew",
  speak:"spoke", break:"broke", wake:"woke", choose:"chose", steal:"stole", freeze:"froze",
  write:"wrote", ride:"rode", drive:"drove", rise:"rose", hide:"hid", bite:"bit",
  give:"gave", forgive:"forgave", forget:"forgot", eat:"ate", fall:"fell", begin:"began", swim:"swam", sing:"sang", ring:"rang", drink:"drank", run:"ran", sit:"sat", win:"won",
  read:"read", put:"put", cut:"cut", let:"let", hit:"hit", hurt:"hurt", shut:"shut", cost:"cost", set:"set",
  tell:"told", sell:"sold", hold:"held", stand:"stood", understand:"understood", feel:"felt", keep:"kept", sleep:"slept", leave:"left", meet:"met", lose:"lost", send:"sent", spend:"spent", build:"built", lend:"lent",
  say:"said", pay:"paid", hear:"heard", mean:"meant", become:"became", wear:"wore", tear:"tore", light:"lit", shine:"shone", can:"could", will:"would",
  lead:"led", feed:"fed", dig:"dug", stick:"stuck", hang:"hung", swing:"swung", shoot:"shot", find_:"found",
};
const PAST_IRR = new Set(Object.values(IRR).concat(["were"]));
const VOW = "aeiou";
function s3(v){
  if(v === "be") return "is"; if(v === "have") return "has"; if(v === "can") return "can"; if(v === "do") return "does"; if(v === "go") return "goes";
  if(/(s|sh|ch|x|z|o)$/.test(v)) return v + "es";
  if(/[^aeiou]y$/.test(v)) return v.slice(0, -1) + "ies";
  return v + "s";
}
const DOUBLE = new Set(["stop", "plan", "drop", "travel", "shop", "chat", "drag", "grab", "hug", "rob", "jog", "nod", "skip", "slip", "trip", "tap", "rub", "beg", "fit", "prefer", "admit", "control", "permit", "regret", "chop", "clap", "step", "swap"]);
function past(v){
  if(IRR[v]) return IRR[v];
  if(DOUBLE.has(v)) return v + v.slice(-1) + "ed";
  if(/e$/.test(v)) return v + "d";
  if(/[^aeiou]y$/.test(v)) return v.slice(0, -1) + "ied";
  return v + "ed";
}
function regPast(v){ // falsch regelmäßig gebildete Form, z. B. "flyed"
  if(/e$/.test(v)) return v + "d"; return v + "ed";
}
const norm = s => String(s || "").toLowerCase().replace(/[’`´]/g, "'").replace(/[.!?]+$/g, "").replace(/\s+/g, " ").trim();

/* ---------- Lückensätze: erwartete Formen ---------- */
// Slot: {v:"bring", p:"3s"|"1s"|"2"|"pl", neg:bool, role:"if"|"main"}, Typ 1 oder 2
function beForm(p, type, neg){
  if(type === 1){
    const f = p === "1s" ? ["am"] : p === "3s" ? ["is"] : ["are"];
    if(!neg) return f;
    return p === "1s" ? ["am not", "'m not"] : p === "3s" ? ["is not", "isn't"] : ["are not", "aren't"];
  }
  const ok = (p === "1s" || p === "3s") ? ["were", "was"] : ["were"];
  return neg ? ok.flatMap(x => [x + " not", x + "n't"]) : ok;
}
function expected(slot, type){
  const {v, p, neg, role} = slot;
  if(role === "if"){
    if(v === "be") return beForm(p, type, neg);
    if(type === 1){
      if(v === "can") return neg ? ["can't", "cannot", "can not"] : ["can"];
      if(neg) return p === "3s" ? ["doesn't " + v, "does not " + v] : ["don't " + v, "do not " + v];
      return [p === "3s" ? s3(v) : v];
    }
    if(v === "can") return neg ? ["couldn't", "could not"] : ["could"];
    if(neg) return ["didn't " + v, "did not " + v];
    return [past(v)];
  }
  // Hauptsatz
  const aux = slot.aux || (type === 1 ? "will" : "would");
  if(type === 1 && aux === "will") return neg ? ["won't " + v, "will not " + v] : ["will " + v];
  if(aux === "would") return neg ? ["wouldn't " + v, "would not " + v] : ["would " + v];
  return neg ? [aux + "n't " + v, aux + " not " + v] : [aux + " " + v];
}
function shown(slot, type){ return expected(slot, type)[0]; }
// Fehlerdiagnose für eine Lücke -> deutscher Hinweis
function diagnose(given, slot, type){
  const g = norm(given), exp = expected(slot, type).map(norm);
  if(exp.includes(g)) return null;
  const {v, p, neg, role} = slot, words = g.split(" ");
  const right = `Richtig: <b>${exp[0]}</b>`;
  if(!g) return "Die Lücke ist noch leer.";
  if(role === "if"){
    if(/\bwill\b|\bwon't\b|'ll\b/.test(g)) return `Im if-Satz steht nie <b>will</b>! ${type === 1 ? "Typ 1: if + Simple Present." : "Typ 2: if + Simple Past."} ${right}`;
    if(/\bwould\b|\bwouldn't\b|'d\b/.test(g)) return `Im if-Satz steht nie <b>would</b>! ${type === 2 ? "Typ 2: if + Simple Past." : "Typ 1: if + Simple Present."} ${right}`;
    if(type === 1){
      const pastForms = [past(v), "didn't " + v, "did not " + v, "were", "was", "could"];
      if(pastForms.includes(g)) return `Das wäre Typ 2. Hier ist die Situation aber <b>wirklich möglich</b> → Typ 1 („Mission Possible“): if + Simple Present. ${right}`;
      if(p === "3s" && !neg && g === v && v !== "be") return `he / she / it – das <b>s</b> muss mit! ${right}`;
      if(neg && p === "3s" && /^don't|^do not/.test(g)) return `Bei he / she / it heißt die Verneinung <b>doesn't</b>. ${right}`;
      if(neg && /^doesn't|^does not/.test(g) && words[words.length - 1] !== v) return `Nach <b>doesn't</b> kommt die Grundform (ohne s). ${right}`;
      if(neg && /^not\b/.test(g)) return `Verneinung im Simple Present mit <b>don't / doesn't</b>. ${right}`;
    } else {
      const presForms = [v, s3(v), "don't " + v, "doesn't " + v, "do not " + v, "does not " + v, "is", "are", "am", "can"];
      if(presForms.includes(g)) return `Das wäre Typ 1. Die Situation ist aber <b>nur ausgedacht</b> → Typ 2 („Mission Very Unlikely“): if + Simple Past. ${right}`;
      if(/^didn't|^did not/.test(g) && words[words.length - 1] !== v) return `Nach <b>didn't</b> kommt die Grundform: didn't ${v}. ${right}`;
      if(IRR[v] && (g === regPast(v) || g === v + "ed")) return `<b>${v}</b> ist unregelmäßig: ${v} – <b>${past(v)}</b>. ${right}`;
      if(neg && /^not\b|^don't/.test(g)) return `Verneinung im Simple Past mit <b>didn't</b>. ${right}`;
      if(v === "be" && /^was/.test(g)) return `Bei you / we / they heißt es immer <b>were</b>. ${right}`;
    }
    return right;
  }
  // Hauptsatz
  if(type === 1 && /\bwould\b|'d\b|wouldn't/.test(g)) return `<b>would</b> gehört zu Typ 2. Hier ist es wirklich möglich → <b>will</b>. ${right}`;
  if(type === 2 && /\bwill\b|won't|'ll\b/.test(g)) return `<b>will</b> gehört zu Typ 1. Hier ist es nur ausgedacht → <b>would</b>. ${right}`;
  if(!/\bwill\b|won't|would|wouldn't|could|couldn't|might|can/.test(g)) return `Im Hauptsatz fehlt <b>${type === 1 ? "will" : "would"}</b>. ${right}`;
  const last = words[words.length - 1];
  if(last !== v && (last === s3(v) || last === past(v) || last === v + "ing" || last === "to")) return `Nach <b>${type === 1 ? "will" : "would"}</b> kommt immer die Grundform: ${v}. ${right}`;
  if(neg && /not|n't/.test(g) === false) return `Hier soll es verneint sein. ${right}`;
  return right;
}
function checkSlot(given, slot, type){ const d = diagnose(given, slot, type); return {ok:!d, msg:d}; }

/* ---------- Freie If-Sätze prüfen ---------- */
const MAINMARK = /^(will|would|won't|wouldn't|could|couldn't|might|can|may|shall)$/;
const SUBJ = new Set(["i", "you", "he", "she", "it", "we", "they"]);
function tokens(s){ return norm(s).replace(/[,;:]/g, " , ").replace(/[^a-z0-9', ]/g, " ").split(/\s+/).filter(Boolean)
  .flatMap(t => { const m = t.match(/^(\w+)'(ll|d)$/); return m ? [m[1], m[2] === "ll" ? "will" : "would"] : [t]; }); }
const BASES = () => { const set = new Set(Object.keys(IRR)); EXTRA_VERBS.forEach(v => set.add(v)); return set; };
const EXTRA_VERBS = ["open", "help", "look", "walk", "climb", "call", "stay", "play", "watch", "need", "want", "use", "follow", "visit", "show", "finish", "stop", "start", "close", "find", "save", "rescue", "explore", "enter", "check", "listen", "talk", "ask", "answer", "jump", "travel", "work", "learn", "like", "love", "live", "move", "try", "carry", "miss", "wait", "arrive", "invite", "practise", "pack", "rain", "switch", "push", "pull", "catch", "escape", "discover", "notice", "decide", "return", "reach", "worry", "hurry", "study", "cry", "own", "share", "weigh", "change", "protect", "destroy", "scare", "warn", "tell", "turn", "clean", "paint", "cook", "dance", "laugh", "smile", "plant", "post", "film", "fix"];
// Satz zerlegen in if-Teil und Hauptsatz
function splitIf(s){
  const t = tokens(s), i = t.indexOf("if");
  if(i < 0) return null;
  if(i === 0 || (i === 1 && t[0] === ",")){
    const c = t.indexOf(",", i + 1);
    if(c > 0) return {ifp:t.slice(i + 1, c), main:t.slice(c + 1), ifFirst:true, comma:true};
    // ohne Komma: Hauptsatz beginnt beim Subjekt vor will/would
    for(let k = i + 2; k < t.length; k++){
      if(MAINMARK.test(t[k]) && k - 1 > i + 1) return {ifp:t.slice(i + 1, k - 1), main:t.slice(k - 1), ifFirst:true, comma:false};
    }
    return {ifp:t.slice(i + 1), main:[], ifFirst:true, comma:false};
  }
  return {ifp:t.slice(i + 1).filter(x => x !== ","), main:t.slice(0, i).filter(x => x !== ","), ifFirst:false, comma:t[i - 1] === ","};
}
function isPastTok(w){ return PAST_IRR.has(w) || /[a-z]{2,}ed$/.test(w) || w === "didn't" || w === "did" || w === "couldn't"; }
// Prüft einen frei geschriebenen If-Satz. type: 1 | 2 | 0 (egal). need: [[wörter, …], …]
function checkIfSentence(raw, type, opt = {}){
  const res = {ok:false, errs:[], tips:[], type:null};
  const s = String(raw || "").trim();
  const t = tokens(s);
  if(t.filter(w => w !== ",").length < (opt.min || 6)) { res.errs.push("Schreib einen ganzen Satz (mindestens " + (opt.min || 6) + " Wörter)."); return res; }
  const sp = splitIf(s);
  if(!sp){ res.errs.push("In deinem Satz fehlt das Wort <b>if</b>."); return res; }
  if(!sp.main.length || !sp.ifp.length){ res.errs.push("Ein If-Satz hat zwei Teile: den <b>if-Teil</b> und den <b>Hauptsatz</b> (mit will oder would)."); return res; }
  const ifp = sp.ifp, main = sp.main, bases = BASES();
  // 1) will/would im if-Teil
  if(ifp.some(w => /^(will|won't|would|wouldn't)$/.test(w))) res.errs.push("Im <b>if-Teil</b> steht nie will oder would. Typ 1: if + Simple Present, Typ 2: if + Simple Past.");
  // 2) Typ bestimmen anhand des Hauptsatzes
  const mAux = main.find(w => MAINMARK.test(w));
  const mt = !mAux ? 0 : /^(will|won't|can|may|shall)$/.test(mAux) ? 1 : 2;
  // Verb des if-Teils finden (nach dem Subjekt)
  const DET = new Set(["the", "my", "your", "our", "his", "her", "their", "a", "an", "this", "that", "mrs", "mr", "dr"]);
  const ADV = new Set(["really", "only", "still", "never", "always", "just", "ever", "suddenly"]);
  let vi = DET.has(ifp[0]) ? 2 : 1;
  while(ADV.has(ifp[vi])) vi++;
  const vtok = ifp[vi] || "";
  const ipast = isPastTok(vtok) && !(BASES().has(vtok) && !PAST_IRR.has(vtok)) || ["were", "was", "had", "could", "didn't", "couldn't", "wasn't", "weren't"].includes(vtok);
  res.type = mt;
  if(!mAux) res.errs.push(`Im Hauptsatz fehlt <b>${type === 2 ? "would" : "will"}</b>.`);
  else if(type && mt !== type) res.errs.push(type === 1 ? "Hier ist es <b>wirklich möglich</b> → Typ 1 mit <b>will</b> (nicht would)." : "Hier ist es <b>nur ausgedacht</b> → Typ 2 mit <b>would</b> (nicht will).");
  // 3) passt der if-Teil zum Typ?
  const want = type || mt;
  if(want === 1 && ipast && !ifp.includes("will")) res.errs.push("Typ 1: Im if-Teil steht das <b>Simple Present</b> (z. B. if you open, if it rains).");
  if(want === 2 && !ipast && !res.errs.some(e => /if-Teil/.test(e))) res.errs.push("Typ 2: Im if-Teil steht das <b>Simple Past</b> (z. B. if I had, if I were, if you didn't …).");
  // 4) he/she/it + s (Typ 1)
  if(want === 1 && ifp.length >= 2){
    const sub = ifp[0], verb = vtok;
    const is3 = ["he", "she", "it", "nobody", "everybody", "somebody"].includes(sub) || (DET.has(sub) && sub !== "your" && sub !== "our" && sub !== "their" && !/s$/.test(ifp[1] || "")) || (opt.names || []).map(n => n.toLowerCase()).includes(sub);
    if(is3 && bases.has(verb) && verb !== "can" && s3(verb) !== verb) res.errs.push(`he / she / it – das <b>s</b> muss mit: ${DET.has(sub) ? sub + " " + ifp[1] : sub} <b>${s3(verb)}</b>.`);
    if(is3 && verb === "don't") res.errs.push("Bei he / she / it heißt es <b>doesn't</b>.");
    if(sub === "i" && verb === "is") res.errs.push("Es heißt <b>I am</b>.");
  }
  // 5) nach didn't / doesn't / don't die Grundform
  [ifp, main].forEach(part => part.forEach((w, k) => {
    if(/^(didn't|doesn't|don't|did|does)$/.test(w) && part[k + 1] && (isPastTok(part[k + 1]) && !bases.has(part[k + 1]) || /[a-z]s$/.test(part[k + 1]) && bases.has(part[k + 1].replace(/e?s$/, "")) && !bases.has(part[k + 1])))
      res.errs.push(`Nach <b>${w}</b> kommt die Grundform (ohne -s, ohne -ed).`);
  }));
  // 6) nach will/would die Grundform
  main.forEach((w, k) => {
    if(!MAINMARK.test(w)) return;
    let n = main[k + 1]; if(n === "not") n = main[k + 2];
    if(!n) { res.errs.push(`Nach <b>${w}</b> fehlt das Verb.`); return; }
    if(n === "to") res.errs.push(`Nach <b>${w}</b> kommt kein „to“, sondern direkt das Verb.`);
    else if(!bases.has(n) && (PAST_IRR.has(n) || (/ed$/.test(n) && bases.has(n.replace(/e?d$/, ""))) || (/s$/.test(n) && bases.has(n.replace(/e?s$/, "")) && n !== "is") || /ing$/.test(n)))
      res.errs.push(`Nach <b>${w}</b> kommt immer die Grundform des Verbs.`);
  });
  // 7) Inhalt passend zur Situation
  (opt.need || []).forEach(group => {
    if(!group.some(x => t.includes(x) || norm(s).includes(x))) res.errs.push(`Pass den Satz an die Situation an. Verwende z. B. <b>${group[0]}</b>.`);
  });
  // Tipps (zählen nicht als Fehler)
  if(!/^[A-Z]/.test(s)) res.tips.push("Satzanfang groß schreiben.");
  if(!/[.!?]$/.test(s)) res.tips.push("Am Ende fehlt ein Punkt.");
  if(sp.ifFirst && !sp.comma) res.tips.push("Steht der if-Teil vorne, kommt ein Komma davor: „If …, I will …“.");
  if(/\bi\b/.test(s)) res.tips.push("„I“ (ich) schreibt man immer groß.");
  res.errs = [...new Set(res.errs)];
  res.ok = res.errs.length === 0;
  return res;
}

/* ---------- Text-Analyse für Writing ---------- */
const LINKING = ["first", "first of all", "then", "after that", "afterwards", "later", "next", "finally", "in the end", "at the end", "suddenly", "because", "but", "so", "when", "while", "after", "before", "also", "at first", "at last", "luckily", "unfortunately", "however", "although"];
// typische Present-Formen, die im Bericht ins Simple Past gehören
const PRES2PAST = {am:"was", is:"was", are:"were", go:"went", goes:"went", have:"had", has:"had", see:"saw", sees:"saw", come:"came", comes:"came", get:"got", gets:"got", take:"took", takes:"took", find:"found", finds:"found", make:"made", makes:"made", say:"said", says:"said", tell:"told", tells:"told", give:"gave", gives:"gave", run:"ran", runs:"ran", think:"thought", thinks:"thought", know:"knew", knows:"knew", feel:"felt", feels:"felt", want:"wanted", wants:"wanted", walk:"walked", walks:"walked", climb:"climbed", climbs:"climbed", look:"looked", looks:"looked", open:"opened", opens:"opened", talk:"talked", talks:"talked", stop:"stopped", stops:"stopped", can:"could", eat:"ate", eats:"ate", sit:"sat", sits:"sat", meet:"met", meets:"met", leave:"left", leaves:"left", stand:"stood", stands:"stood", reach:"reached", reaches:"reached", arrive:"arrived", arrives:"arrived", start:"started", starts:"started", hear:"heard", hears:"heard", read:"read", reads:"read", write:"wrote", writes:"wrote", try:"tried", tries:"tried"};
const WRONGPAST = {goed:"went", seed:"saw", comed:"came", taked:"took", finded:"found", maked:"made", sayed:"said", telled:"told", gived:"gave", runned:"ran", thinked:"thought", knowed:"knew", feeled:"felt", eated:"ate", sitted:"sat", meeted:"met", leaved:"left", standed:"stood", writed:"wrote", flyed:"flew", buyed:"bought", bringed:"brought", catched:"caught", getted:"got", speaked:"spoke", swimmed:"swam", winned:"won", losed:"lost", sended:"sent", spended:"spent", builded:"built", falled:"fell", hided:"hid", breaked:"broke", choosed:"chose", drived:"drove", rided:"rode", throwed:"threw", teached:"taught", stoped:"stopped", planed:"planned", droped:"dropped", tryed:"tried", studyed:"studied", carryed:"carried", hurryed:"hurried", wanded:"wanted"};
function sentencesOf(txt){ return String(txt || "").replace(/\n+/g, " ").split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(x => x.length > 1); }
function stripQuotes(t){ return t.replace(/"[^"]*"|„[^“]*“|“[^”]*”/g, " "); }
// Prüft einen Absatz oder kurzen Text. opt: {minSent, past:true, topic:"…" (erster Satz), keys:[[…]], feel:true, ifNeed:1}
function analyzeText(txt, opt = {}){
  const out = {checks:[], errs:[], score:0, max:0, presentHits:[], wrongPast:[]};
  const raw = String(txt || "").trim();
  const sents = sentencesOf(raw);
  const words = raw.split(/\s+/).filter(Boolean);
  const low = " " + stripQuotes(raw).toLowerCase().replace(/[^a-z' ]/g, " ") + " ";
  const add = (sk, ok, label, help) => { out.checks.push({sk, ok, label, help}); out.max++; if(ok) out.score++; };
  // Länge / Details
  const minS = opt.minSent || 3;
  add("W6", sents.length >= minS, `Mindestens ${minS} Sätze (du hast ${sents.length})`, "Schreib mehr Details: Wer? Was? Wo? Wann? Warum?");
  // Großschreibung und Satzzeichen
  const capsOk = sents.length > 0 && sents.every(x => /^["„“]?[A-Z0-9]/.test(x));
  const endOk = /[.!?]["”“]?$/.test(raw);
  const iLow = /(^|\s)i(\s|'|$)/.test(raw);
  add("W5", capsOk && endOk && !iLow, "Satzanfänge groß, Punkt am Ende, „I“ groß", !capsOk ? "Jeder Satz beginnt mit einem Großbuchstaben." : !endOk ? "Am Ende fehlt ein Punkt." : "Das Wort „I“ (ich) schreibt man immer groß.");
  // Simple Past
  if(opt.past !== false){
    const toks = low.split(/\s+/).filter(Boolean);
    toks.forEach(w => { if(PRES2PAST[w] && PRES2PAST[w] !== w) out.presentHits.push(w); if(WRONGPAST[w]) out.wrongPast.push(w); });
    const pastCount = toks.filter(w => (PAST_IRR.has(w) && w !== "read" && w !== "put" && w !== "cut") || /[a-z]{2,}ed$/.test(w) && !WRONGPAST[w]).length;
    const presentN = out.presentHits.length;
    const okPast = pastCount >= Math.min(3, sents.length) && presentN <= Math.max(0, Math.floor(sents.length / 4)) && out.wrongPast.length === 0;
    let help = "Ein Bericht steht im Simple Past.";
    if(out.wrongPast.length) help = "Achtung, unregelmäßige Verben: " + [...new Set(out.wrongPast)].map(w => `${w} → <b>${WRONGPAST[w]}</b>`).join(", ") + ".";
    else if(presentN) help = "Diese Wörter sind Present, im Bericht ins Simple Past setzen: " + [...new Set(out.presentHits)].slice(0, 6).map(w => `${w} → <b>${PRES2PAST[w]}</b>`).join(", ") + ".";
    else if(pastCount < 3) help = "Benutze mehr Verben im Simple Past (went, saw, found, climbed …).";
    add("W2", okPast, "Simple Past benutzt", help);
  }
  // Linking words
  if(opt.linking !== false){
    const found = LINKING.filter(l => low.includes(" " + l + " "));
    add("W4", found.length >= (opt.minLink || 2), `Linking Words (${found.length}: ${found.slice(0, 5).join(", ") || "keine"})`, "Verbinde Sätze mit first, then, after that, because, but, so, finally …");
  }
  // Topic sentence (erster Satz allgemein, nicht zu kurz)
  if(opt.topic){
    const first = sents[0] || "";
    const fw = first.split(/\s+/).length;
    add("W1", fw >= 5 && fw <= 22, "Topic Sentence am Anfang", "Der erste Satz sagt die Hauptidee des Absatzes, z. B. „On Monday our class visited a huge castle.“");
  }
  // Inhalt
  (opt.keys || []).forEach(k => {
    const ok = k.w.some(x => low.includes(x));
    add(k.sk || "W6", ok, k.label, k.help || ("Schreib auch etwas über: " + k.label));
  });
  if(opt.feel){
    const FEEL = ["happy", "sad", "scared", "afraid", "nervous", "worried", "excited", "proud", "tired", "angry", "surprised", "relieved", "lonely", "glad", "bored", "frightened", "curious", "confident", "shocked", "upset", "exhausted"];
    const f = FEEL.filter(x => low.includes(" " + x + " "));
    add("W6", f.length >= 2, `Gefühle beschrieben (${f.join(", ") || "keine"})`, "Schreib, wie du dich gefühlt hast: excited, nervous, scared, proud, relieved …");
  }
  if(opt.ifNeed){
    const ifs = sents.filter(x => /\bif\b/i.test(x));
    const good = ifs.filter(x => checkIfSentence(x, 0, {min:5}).ok).length;
    add("G6", good >= opt.ifNeed, `If-Satz richtig benutzt (${good})`, "Bau einen If-Satz ein, z. B. „If you find this message, please …“ oder „If I were you, I would …“.");
  }
  return out;
}
