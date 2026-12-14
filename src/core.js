/* ================================================================
   Spielstand, Lernstand, Töne, Vorlesen, Bausteine der Oberfläche
   ================================================================ */
const KEY = "operation-red-dragon-paul-v1";
const TEST_DEFAULT = "2026-12-22";
const fresh = () => ({
  v:1, started:false, name:"Paul", mode:"lehrling",          // lehrling | profi
  ch:0, room:null, flags:{}, inv:[], done:{}, pts:0,
  logs:{},                                                    // Verlauf je Kapitel (zum Fortsetzen)
  skill:{}, errors:[], revenge:[], texts:[], cmd:{ok:0, typo:0, german:0, unknown:0, help:0},
  days:{}, gp:null, gpBest:null, boss:null, testDate:TEST_DEFAULT,
  sound:true, voice:true, created:Date.now(), seenIntro:false,
});
let S = fresh();
function load(){
  try{ const raw = localStorage.getItem(KEY); if(raw){ S = Object.assign(fresh(), JSON.parse(raw)); } }catch(e){}
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
function daysLeft(){ const t = new Date((S.testDate || TEST_DEFAULT) + "T08:00:00"), n = new Date(); return Math.ceil((t - n) / 864e5); }
function dayRec(){ const d = today(); return S.days[d] || (S.days[d] = {a:0, ok:0, min:0, ch:[]}); }
// Spielzeit mitzählen (jede Minute, nur wenn die Seite sichtbar ist)
setInterval(() => { if(document.visibilityState === "visible" && S.started){ dayRec().min++; save(); } }, 60000);

/* ---------- Fähigkeiten ---------- */
const SKILLS = {
  R1:{n:"Reading: Fakten finden", g:"R"}, R2:{n:"Reading: Warum-Fragen", g:"R"}, R3:{n:"Reading: zwischen den Zeilen", g:"R"}, R4:{n:"Reading: offene Antworten", g:"R"},
  G1:{n:"If-Sätze: Typ erkennen", g:"G"}, G2:{n:"Typ 1 bilden", g:"G"}, G3:{n:"Typ 2 bilden", g:"G"}, G4:{n:"Verneinung (don't / didn't …)", g:"G"},
  G5:{n:"Fragen mit if bilden", g:"G"}, G6:{n:"If-Sätze selbst schreiben", g:"G"},
  W1:{n:"Topic Sentences", g:"W"}, W2:{n:"Simple Past im Text", g:"W"}, W3:{n:"Aufbau und Absätze", g:"W"}, W4:{n:"Linking Words", g:"W"},
  W5:{n:"Großschreibung und Satzzeichen", g:"W"}, W6:{n:"Details und Länge", g:"W"},
};
const GROUPS = {R:"Leseverstehen", G:"Grammatik", W:"Schreiben"};
function rec(sk, ok){
  if(!SKILLS[sk]) return;
  const s = S.skill[sk] || (S.skill[sk] = {ok:0, bad:0, hist:""});
  ok ? s.ok++ : s.bad++;
  s.hist = (s.hist + (ok ? "1" : "0")).slice(-14);
  const dr = dayRec(); dr.a++; if(ok) dr.ok++;
}
function mastery(sk){ const s = S.skill[sk]; if(!s || !s.hist) return null; const h = s.hist; return h.split("").filter(c => c === "1").length / h.length; }
function weakness(sk){ const m = mastery(sk); return m == null ? .5 : 1 - m; }
function groupMastery(g){ const v = Object.keys(SKILLS).filter(k => SKILLS[k].g === g).map(mastery).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }
function logError(sk, txt, given, right){
  if(typeof BOSS !== "undefined" && BOSS.on) bossMiss();
  S.errors.unshift({sk, txt, given:given || "", right:right || "", t:Date.now()});
  S.errors = S.errors.slice(0, 120);
}
function addRevenge(item){ // falsch gelöste Grammatik-Aufgabe kommt im Training wieder
  if(!item || !item.id) return;
  const ex = S.revenge.find(r => r.id === item.id);
  if(ex) ex.need = 2; else S.revenge.push({id:item.id, need:2});
  S.revenge = S.revenge.slice(-40);
}
function revengeHit(id){ const r = S.revenge.find(x => x.id === id); if(r){ r.need--; if(r.need <= 0) S.revenge = S.revenge.filter(x => x !== r); } }
function addPts(n){ if(typeof BOSS !== "undefined" && BOSS.on && n > 0) bossHit(); S.pts += n; const b = document.querySelector(".pts"); if(b) b.textContent = S.pts; }
const RANKS = [[0, "Trainee"], [150, "Junior Agent"], [400, "Field Agent"], [750, "Special Agent"], [1100, "Senior Agent"], [1500, "Top Agent"]];
const rank = () => RANKS.filter(r => S.pts >= r[0]).pop()[1];

/* ---------- Töne (Web Audio, ohne Dateien) ---------- */
let AC = null;
function ac(){ if(!AC){ try{ AC = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} } if(AC && AC.state === "suspended") AC.resume(); return AC; }
function tone(freq, dur, type = "sine", vol = .06, when = 0, slide = 0){
  const a = ac(); if(!a || !S.sound) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
const SFX = {
  click: () => tone(900, .04, "square", .02),
  key: () => tone(1400 + Math.random() * 300, .02, "square", .012),
  ok: () => { tone(660, .09, "triangle", .07); tone(990, .14, "triangle", .07, .08); },
  bad: () => { tone(220, .16, "sawtooth", .04); tone(170, .2, "sawtooth", .04, .1); },
  item: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .1, "triangle", .06, i * .06)),
  beep: () => { tone(1200, .06, "square", .03); tone(1600, .06, "square", .03, .09); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .18, "triangle", .07, i * .1)),
  alarm: () => { for(let i = 0; i < 3; i++) tone(700, .12, "square", .04, i * .22, 300); },
  hit: () => { tone(160, .25, "sawtooth", .07, 0, -100); tone(90, .3, "square", .05, .05); },
  woof: () => { tone(520, .07, "square", .05, 0, -180); tone(480, .09, "square", .05, .12, -200); },
};
function sfx(n){ try{ SFX[n] && SFX[n](); }catch(e){} }

/* ---------- Vorlesen (britische Stimme, falls vorhanden) ---------- */
let VOICE = null;
function pickVoice(){
  try{
    const vs = speechSynthesis.getVoices();
    VOICE = vs.find(v => /en-GB/i.test(v.lang) && /Daniel|Kate|Serena|Arthur|Martha|Google UK/i.test(v.name)) || vs.find(v => /en-GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }catch(e){}
}
try{ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }catch(e){}
function speak(txt, rate = .92){
  try{
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(txt).replace(/<[^>]+>/g, " ").replace(/›/g, ""));
    u.lang = "en-GB"; if(VOICE) u.voice = VOICE; u.rate = rate;
    speechSynthesis.speak(u);
  }catch(e){ toast("Vorlesen geht in diesem Browser leider nicht."); }
}
function stopSpeak(){ try{ speechSynthesis.cancel(); }catch(e){} }
function speakBtn(getTxt, label = "🔊"){
  const b = el("button", "spk", label); b.title = "Vorlesen";
  b.onclick = e => { e.stopPropagation(); speak(typeof getTxt === "function" ? getTxt() : getTxt); };
  return b;
}

/* ---------- Oberfläche ---------- */
const APP = () => document.getElementById("app");
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"}[c]));
function el(tag, cls, html){ const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
function btn(label, cls, fn){ const b = el("button", "btn " + (cls || ""), label); b.onclick = e => { sfx("click"); fn && fn(e); }; return b; }
let timers = [];
function later(fn, ms){ const t = setTimeout(fn, ms); timers.push(t); return t; }
function clearTimers(){ timers.forEach(clearTimeout); timers = []; }
function screen(cls, opts = {}){
  clearTimers(); stopSpeak(); closeSheet();
  screen.cur = cls || "";
  if(typeof BOSS !== "undefined" && cls !== "boss") BOSS.on = false;
  const a = APP(); a.innerHTML = ""; window.scrollTo(0, 0);
  const s = el("div", "screen " + (cls || "")); a.append(s);
  if(!opts.noMenu) addMenuFab();
  return s;
}
function addMenuFab(){
  const f = el("button", "menufab", `${ICON.menu}<span>HQ</span>`); f.title = "Menü";
  f.onclick = () => { sfx("click"); showHQ(); };
  document.getElementById("app").append(f);
}
function modal(html, buttons = [["OK", "pri"]], sticky = false){
  const m = el("div", "modal"), c = el("div", "card");
  c.innerHTML = html; const row = el("div", "row center"); row.style.marginTop = "14px";
  buttons.forEach(([lab, cls, fn]) => row.append(btn(lab, cls, () => { m.remove(); fn && fn(); })));
  c.append(row); m.append(c); document.body.append(m);
  if(!sticky) m.addEventListener("click", e => { if(e.target === m) m.remove(); });
  return m;
}
function toast(txt, ms = 1800){
  const t = el("div", "toast", txt); document.body.append(t);
  setTimeout(() => t.classList.add("out"), ms - 300); setTimeout(() => t.remove(), ms);
}
function confirm2(b, label, fn){
  let armed = false; const orig = b.innerHTML;
  b.onclick = () => { if(!armed){ armed = true; b.innerHTML = label; setTimeout(() => { armed = false; b.innerHTML = orig; }, 3500); } else fn(); };
}
// Vollbild-Blatt für Aufgaben (liegt über dem Abenteuer)
let SHEET = null;
function openSheet(title, cls = ""){
  closeSheet();
  const m = el("div", "sheet " + cls), c = el("div", "sheetcard");
  const head = el("div", "sheethead", `<div class="st">${title}</div>`);
  c.append(head); const body = el("div", "sheetbody"); c.append(body); m.append(c); document.body.append(m);
  SHEET = m; m.body = body; m.head = head; m.card = c;
  return m;
}
function closeSheet(){ if(SHEET){ SHEET.remove(); SHEET = null; } stopSpeak(); }
function shuffle(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const pick = a => a[Math.floor(Math.random() * a.length)];
// Eingabefelder: keine Autokorrektur (Paul soll selbst richtig schreiben)
function noAuto(inp){ ["autocomplete", "autocorrect", "autocapitalize"].forEach(a => inp.setAttribute(a, "off")); inp.spellcheck = false; return inp; }
