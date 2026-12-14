/* ================================================================
   Kapitel 5 · Snowdon: Watkin Path und Showdown mit Red Dragon
   ================================================================ */
const RD_SPEECH = {label:"Red Dragon's message", title:"To the people of Wales",
  text:`<p>For years I have watched the tourists on my mountain. They come in thousands, they leave their rubbish on the paths, and they take selfies on stones that are older than their countries. Nobody listens to the mountain.</p>
<p>I tried to be polite. I wrote letters to the Mountain Office, but they never answered. So now I have no choice. In a few minutes my machine will wake up. Its lights and its storm will frighten everybody, and the Mountain Office will close Snowdon for months.</p>
<p>If the mountain is quiet again, the old places will be safe. If I were a bad man, I would destroy the paths. But I am not a bad man. I am only the Red Dragon – and the red dragon always wins.</p>`};

CH.push({
  id:5, needs:["drone", "rope", "plan"], short:"5 · Snowdon", title:"Chapter 5 · Showdown on Snowdon", place:"Snowdon", img:"h11-watkin-path", start:"falls",
  intro:[
    ["control", "Agent P., it's Saturday – 5:15 in the morning. Mrs Baker agreed to a <b>sunrise walk</b> up the Watkin Path. She doesn't know why we asked her …"],
    ["control", "The police are on their way, but they won't be there before six. If somebody can stop the machine in time, it's you."],
    ["cadi", "Woof! Drone, rope launcher, night torch, blueprint – alles im Rucksack. Los geht's!"],
  ],
  rooms:{
    falls:{name:"Watkin Path · Waterfalls", img:"h11-watkin-path",
      desc:() => `You are on the Watkin Path. The sky is getting lighter. Next to the rocky path, a series of [[waterfalls]] fall into clear blue pools. Your class is walking ahead with [[Mrs Baker]]. [[Jana]] is sitting on a rock. High above you, the summit of Snowdon is hidden in dark [[clouds]].`,
      objs:{
        waterfalls:{n:["waterfalls", "waterfall", "pools", "pool", "water"], look:"The water is so clear that you can see every stone. If it weren't so early, you would jump in!"},
        baker:{n:["mrs baker", "baker", "teacher"], person:true, dname:"Mrs Baker", talk:() => npc("baker", "<i>\"Come on, Paul! If we walk fast, we'll see the sunrise from the top. We'll have breakfast at the waterfalls on the way back.\"</i>")},
        jana:{n:["jana"], person:true, look:"Jana looks very tired.", talk:() => npc("jana", "<i>\"I'm not complaining, but … is it still far? If I were a bird, I'd already be at the top!\"</i>")},
        clouds:{n:["clouds", "summit", "top", "snowdon", "sky", "mountain"], look:"Dark clouds around the summit. Inside them, three red lights are blinking. You hear a deep humming noise."},
      },
      exits:{up:{n:["up", "path", "summit", "top", "steep path"], dir:"up", cond:() => F("c5_drone") || "Wait! First find out what's happening up there. Mrs Jones gave you something that can fly …", to:"steep"}},
      hint:() => !F("c5_drone") ? ["Was passiert oben auf dem Gipfel? Ein Gadget kann fliegen …", "Benutze die Drohne: <b>use</b> …", "use drone"] : ["Schnell nach oben!", "Geh den Weg hinauf: <b>go</b> …", "go up"],
    },
    steep:{name:"Watkin Path · The Steep Part", img:"h11-watkin-path",
      desc:() => `The path becomes steeper and steeper. Rocks, loose stones and the wind. Sometimes you have to use your hands like a real climber. ${F("c5_steps") ? "You made it up the rocks – the summit is just above you!" : "In front of you is a wall of [[rocks]]."}`,
      objs:{rocks:{n:["rocks", "rock", "wall", "stones"], look:"A steep wall of rocks. Every step must be right!", go:() => climbRocks(), push:() => climbRocks(), use:() => climbRocks(), search:() => climbRocks()}},
      exits:{summit:{n:["summit", "top", "up"], dir:"up", cond:() => F("c5_steps") || "The rocks are too steep. You need to climb them step by step.", go:() => { if(F("c5_steps")) startBoss(); }},
        down:{n:["down", "waterfalls", "back"], dir:"down", to:"falls"}},
      hint:() => !F("c5_steps") ? ["Die Felsen sind steil.", "Klettere hinauf: <b>climb</b> …", "climb rocks"] : ["Der Gipfel ist direkt über dir!", "Geh nach oben: <b>go to</b> …", "go to summit"],
    },
  },
});
ITEMS.drone.use = () => {
  if(!(G.ch && G.ch.id === 5)){ say("You let the drone fly a little circle. It comes back to your hand. Good drone!"); return; }
  if(F("c5_drone")){ say("The drone is back in your backpack. You've seen enough!"); return; }
  setF("c5_drone"); addPts(5); sfx("beep");
  say("The drone flies up into the clouds. On your tablet you see the summit: a huge <b>antenna</b> with three red lamps, a black metal case – and a man in a long black coat and a <b>red dragon mask</b>!");
  later(() => cadi("Wuff! Es ist 5:40 Uhr. Noch 20 Minuten! Schnell nach oben! (<b>go up</b>)"), 1300);
};
ITEMS.rope.use = () => { if(G.ch && G.ch.id === 5 && G.room === "steep") climbRocks(); else say("You don't need the rope launcher here."); };
function climbRocks(){
  if(F("c5_steps")){ say("You are already up!"); return; }
  runTasks("🧗 The Steep Rocks", [{kind:"type", de:"Jede richtige Entscheidung ist ein sicherer Schritt nach oben. <b>Typ 1 oder Typ 2?</b>", items:["g20", "h11", "g02", "h18", "g16", "h05"]}],
    () => { setF("c5_steps"); addPts(10); say("Step by step you climb up the rocks. Your rope launcher helps at the last part. <b>You can see the summit!</b>"); });
}

/* ---------- Bossfight ---------- */
const BOSS = {on:false, power:100};
function startBoss(){
  storyScene([
    ["rd", "<i>\"Well, well. The little agent from Germany. You are too late! In fifteen minutes my machine will wake up.\"</i>"],
    ["paul", "<i>\"If you switch it on, the whole of Wales will be scared!\"</i>"],
    ["rd", "<i>\"Exactly! Read my message to the people of Wales. Then you'll understand.\"</i>"],
    ["cadi", "Wuff! Drei Runden, Agent P.: <b>Reading – Grammatik – Writing</b>. Wie in der Klassenarbeit! Jede richtige Antwort schwächt die Maschine."],
  ], () => bossScreen(), {img:"h12-gipfel", title:"⚡ Showdown on Snowdon"});
}
function bossScreen(){
  BOSS.on = true; BOSS.power = Math.max(BOSS.power, 100); BOSS.phase = 0;
  const s = screen("boss");
  s.append(el("div", "bossbg", sceneArt("h12-gipfel")));
  const hud = el("div", "bosshud", `<div class="bport">${portrait("rd")}</div><div class="bmid"><div class="bname">RED DRAGON'S STORM MACHINE</div><div class="pbar"><i id="pw" style="width:100%"></i></div><div class="small" id="pwt">Power 100% · 5:45 am</div></div><div class="bport me">${portrait("paul")}</div>`);
  const area = el("div", "bossarea"); area.id = "bossarea";
  s.append(hud, area);
  bossPhase();
}
function bossUpd(){
  const w = document.getElementById("pw"), t = document.getElementById("pwt"); if(!w) return;
  w.style.width = Math.max(0, BOSS.power) + "%"; t.textContent = `Power ${Math.max(0, Math.round(BOSS.power))}%`;
}
function bossHit(){ if(!BOSS.on) return; BOSS.power = Math.max(6, BOSS.power - 5); sfx("hit"); bossUpd(); const h = document.querySelector(".bosshud"); if(h){ h.classList.remove("shake"); void h.offsetWidth; h.classList.add("shake"); } }
function bossMiss(){ if(!BOSS.on) return; BOSS.power = Math.min(100, BOSS.power + 3); sfx("alarm"); bossUpd(); }
function bossPhase(){
  const area = document.getElementById("bossarea"); area.innerHTML = "";
  const PH = [
    {title:"Round 1 · Reading", list:[
      Object.assign({kind:"note", de:"Lies Red Dragons Botschaft genau."}, RD_SPEECH),
      {kind:"mc", de:"Beantworte die Fragen. Jede richtige Antwort trifft die Maschine!", items:[
        {q:"Why is Red Dragon angry with the tourists?", o:["They leave rubbish and don't respect the old stones.", "They don't buy his books.", "They are too quiet."], a:0, sk:"R2", why:"„they leave their rubbish on the paths, and they take selfies on stones …“"},
        {q:"What happened to his letters to the Mountain Office?", o:["Nobody answered them.", "They were in the newspaper.", "The police read them."], a:0, sk:"R1", why:"„they never answered“."},
        {q:"What will happen if the machine wakes up?", o:["Its lights and storm will frighten everybody and Snowdon will be closed.", "It will clean the paths.", "It will build a new castle."], a:0, sk:"R1", why:"„Its lights and its storm will frighten everybody, and the Mountain Office will close Snowdon for months.“"},
        {q:"\"If I were a bad man, I would destroy the paths. But I am not a bad man.\" What does Red Dragon want us to think?", o:["That he is doing the right thing.", "That he is going to destroy the paths.", "That he is sorry."], a:0, sk:"R3", why:"Er hält sich für den Guten. Typ 2: Er ist (seiner Meinung nach) <b>kein</b> böser Mann."},
      ]},
    ]},
    {title:"Round 2 · Grammar", list:[{kind:"gaps", de:"Red Dragon schreit dir Sätze entgegen. Typ erkennen, Formen bilden – schnell!", items:bossGrammar(8)}]},
    {title:"Round 3 · Writing", list:[
      {kind:"sentence", who:"rd", type:1, say:"<i>\"Why should I stop? Tell me!\"</i>", de:"Warne ihn mit Typ 1: <b>If you don't stop the machine, …</b>", start:"If you don't stop the machine, ", need:[["machine", "stop", "switch"]], model:"If you don't stop the machine, the police will arrest you.", words:["the police will arrest you", "the people will be scared", "you will go to prison", "nobody will listen to you"]},
      {kind:"sentence", who:"rd", type:2, say:"<i>\"Ha! And what would a real friend of the mountain do?\"</i>", de:"Antworte mit Typ 2: <b>If you were a real friend of the mountain, you would …</b>", start:"If you were a real friend of the mountain, you would ", need:[["friend", "mountain"]], model:"If you were a real friend of the mountain, you would talk to people and not scare them.", words:["talk to the people", "pick up the rubbish", "show visitors the old stones", "not scare children"]},
      {kind:"write", id:"boss-truth", label:"Writing · The truth", title:"Showdown: Was ich herausgefunden habe", wkind:"short", pts:15,
        prompt:"Red Dragon laughs: <i>\"You know nothing!\"</i> Prove him wrong. Write <b>3–4 sentences in the simple past</b>: What did you find out this week?",
        de:"Kurz und knackig im Simple Past: Was hast du gefunden, gelesen, gesehen?", checklist:["3+ Sätze", "Simple Past", "Linking Words"],
        fields:[{key:"t", label:"What I found out", rows:5, ph:"On Monday I found your card on the Eagle Tower. …"}],
        analyze:{minSent:3, minLink:1}, words:["On Monday", "I found", "your card", "I read", "Owen saw you", "your notebook", "a blueprint", "Then", "After that", "Finally"],
        model:"On Monday I found your red card on the Eagle Tower. Then I read Owen's letter, and he saw you on the Watkin Path. After that, I read your notebook in the café. Finally, I found the blueprint of your storm machine in the cave."},
    ]},
  ];
  if(BOSS.phase >= PH.length){
    if(BOSS.power > 30){
      area.append(el("div", "bosstalk", `<div class="av">${portrait("rd")}</div><div class="bub"><i>"Ha! My machine still has ${Math.round(BOSS.power)}% power!"</i></div>`));
      area.append(el("p", "de center", "Eine Extrarunde mit deinen schwierigsten Sätzen!"));
      const b = btn("Extrarunde ⚡", "pri", () => runTasks("⚡ Extra Round", [{kind:"gaps", items:bossGrammar(5)}], () => bossPhase(), {closable:false, cls:"bosssheet"}));
      const r = el("div", "row center"); r.append(b); area.append(r);
      return;
    }
    return bossFinal(area);
  }
  const ph = PH[BOSS.phase];
  area.append(el("div", "phasettl", ph.title));
  const b = btn("Los ▶", "pri big", () => runTasks("⚡ " + ph.title, ph.list, () => { BOSS.phase++; bossUpd(); bossPhase(); }, {closable:false, cls:"bosssheet"}));
  const r = el("div", "row center"); r.append(b); area.append(r);
  if(BOSS.phase === 0) area.append(el("p", "de center", "Die Aufgaben öffnen sich über dem Gipfel. Nach jeder Runde siehst du, wie stark die Maschine noch ist."));
}
// Grammatik für den Boss: zuerst Pauls alte Fehler, dann gemischt
function bossGrammar(n){
  const rev = S.revenge.map(r => r.id).filter(id => GRAM[id]);
  const rest = shuffle(GRAM_LIST.map(x => x.id).filter(id => !rev.includes(id)));
  const t1 = rest.filter(id => GRAM[id].t === 1), t2 = rest.filter(id => GRAM[id].t === 2);
  const mix = []; for(let i = 0; mix.length < n * 2 && (t1[i] || t2[i]); i++){ if(t1[i]) mix.push(t1[i]); if(t2[i]) mix.push(t2[i]); }
  return shuffle(rev.slice(0, Math.ceil(n / 2)).concat(mix).slice(0, n));
}
function bossFinal(area){
  area.append(el("div", "bosstalk", `<div class="av">${portrait("rd")}</div><div class="bub"><i>"No! My machine is getting weaker! But you'll never find its weak point!"</i></div>`));
  area.append(el("p", "de center", "Du kennst den Schwachpunkt aus dem Bauplan! <b>Tippe den Befehl</b>, um die Maschine zu stoppen."));
  const inp = noAuto(el("input", "cmdin")); inp.placeholder = "Type your command …";
  const fb = el("div", "fb center");
  const go = btn("▶", "pri gob", () => tryCut());
  const r = el("div", "inrow"); r.append(inp, go); area.append(r, fb);
  setTimeout(() => inp.focus(), 100);
  inp.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); tryCut(); } });
  let tries = 0;
  function tryCut(){
    const s = clean(inp.value); tries++;
    if(/\b(cut|break|destroy|pull)\b/.test(s) && /\b(cable|wire|red)\b/.test(s)){
      BOSS.power = 0; bossUpd(); sfx("win"); BOSS.on = false; addPts(30);
      S.flags.c5_won = true; S.boss = {date:today(), ok:true}; save();
      area.innerHTML = "<div class='bigwin'>💥 The red cable is cut! The lamps go out – the machine is dead.</div>";
      later(bossOutro, 1800); return;
    }
    sfx("bad");
    fb.innerHTML = tries === 1 ? "Was stand auf dem Bauplan? <i>If this red <b>cable</b> is <b>cut</b> …</i>" : `Tippe: <button class="sug" onclick="document.querySelector('.bossarea .cmdin').value='cut the red cable'">cut the red cable</button>`;
  }
}
function bossOutro(){
  storyScene([
    ["rd", "<i>\"No … no! My beautiful machine …\"</i> Red Dragon slowly takes off his mask."],
    ["evans", "<i>\"Yes, it's me – Huw Evans. I only wanted to protect the old places. If people had more respect, I wouldn't need a machine.\"</i>"],
    ["paul", "<i>\"If you want to protect the mountain, talk to people. Don't scare them!\"</i>"],
    ["control", "Two police officers have just arrived at the summit. Dr Evans, you'll have time to think. Agent P. – mission complete. I'm very proud of you!"],
    ["baker", "<i>\"PAUL! There you are! Where were you? … And why is there a policeman next to you?\"</i>"],
    ["nia", "<i>\"Paul! Grandpa Bryn told me everything! And look who's here – Owen! He came up with his dad.\"</i>"],
    ["cadi", "Woof! Owen sagt: <i>\"Thank you for believing me!\"</i> – Und schau: die Sonne geht auf!"],
    ["paulwin", "<i>\"If anybody asks, I was just on a class trip.\"</i> 😎"],
  ], () => { endChapter(5); }, {img:"h13-sieg", title:"🏆 Mission Complete", last:"Zur Auswertung ▶"});
}
