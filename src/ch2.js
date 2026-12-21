/* ================================================================
   Kapitel 2 · Menai Bridge und Llanddwyn Island (Typ 1, Verneinung, Fragen)
   ================================================================ */
const OWEN_LETTER = {
  id:"owen-letter", label:"Reading · Message in a bottle", title:"To whoever finds this bottle",
  text:`<p>My name is Owen, I'm thirteen, and I live in Llanberis, at the foot of Snowdon. I'm writing this letter because nobody believes me, and I don't know what else to do.</p>
<p>Last Sunday evening I was walking my dog, Mot, on the path above the lake. Suddenly Mot started barking at the mountain. I looked up and saw three red lights near the summit. They were moving slowly, and there was a strange humming noise, like a giant fridge. Then the lights went out.</p>
<p>On Monday I told my dad. He said, "If you spent less time on your computer, you wouldn't see things that aren't there." My sister just laughed at me. So I went back on Wednesday after school. This time I saw a man with a big metal case. He was coming down the Watkin Path, and he was talking on his phone. I hid behind a rock. I heard him say, "If my plan works, nobody will climb this mountain again." Then he saw Mot and walked away very fast.</p>
<p>I'm not a hero. I was so scared that I ran all the way home. But I can't forget his words. Why would anybody want to close Snowdon? It's the most beautiful place in the world.</p>
<p>If you find this letter, please tell somebody who can help. Maybe you'll be braver than me.</p>
<p>Owen</p>
<p><i>P.S. I'm throwing this bottle into the sea at Caernarfon. The water always goes to Anglesey – my grandpa says so.</i></p>`,
  qs:[
    {lv:1, q:"Where does Owen live?", o:["In Llanberis.", "In Caernarfon.", "On Anglesey."], a:0, why:"„I live in Llanberis, at the foot of Snowdon.“"},
    {lv:1, q:"What did Owen see near the summit on Sunday?", o:["Three red lights.", "A red dragon.", "A helicopter."], a:0, why:"„I looked up and saw three red lights near the summit.“"},
    {lv:2, q:"Why did Owen write the letter?", o:["Nobody believes him, and he wants help.", "He wants to find a new dog.", "It was homework for school."], a:0, why:"„I'm writing this letter because nobody believes me“ und „please tell somebody who can help“."},
    {lv:2, q:"Why did Owen hide behind a rock?", o:["He didn't want the man to see him.", "It was raining.", "He wanted to sleep."], a:0, why:"Er hatte Angst und wollte nicht gesehen werden. Später rennt er weg, weil er „so scared“ war."},
    {lv:3, q:"Owen's dad says: \"If you spent less time on your computer, you wouldn't see things that aren't there.\" What does Dad think?", o:["Owen only imagines the lights.", "Owen should buy a new computer.", "Dad saw the lights too."], a:0, why:"Der Vater glaubt, Owen bildet sich das ein (things that aren't there = Dinge, die es nicht gibt)."},
    {lv:3, q:"Owen writes: \"I'm not a hero.\" What does this show?", o:["He thinks he wasn't brave enough.", "He doesn't like films.", "He is very proud of himself."], a:0, why:"Er ist weggerannt, weil er Angst hatte. Er findet sich selbst nicht mutig."},
  ],
  open:[{q:"What did the man with the metal case say, and why is it important for Agent P.?", keys:[["plan", "nobody", "climb", "close"], ["red dragon", "dragon", "snowdon", "mountain", "saturday", "same"]], need:2,
    clue:"Was hat der Mann am Telefon gesagt? An wen erinnert dich das?", start:"The man said that ",
    model:"The man said that nobody would climb the mountain again if his plan worked. This is important because it sounds like Red Dragon's plan to close Snowdon. So the man could be Red Dragon."}],
};

ITEMS.sticker.read = () => { say(`<div class="note">A little red dragon and numbers: <b>53.13 N, 4.41 W</b></div>`); if(!F("c2_coord")) later(() => cadi("Das sind Koordinaten! Gib sie in dein Tablet ein: <b>use tablet</b>"), 700); };
ITEMS.bottle.read = () => readOwen();
ITEMS.bottle.open = () => readOwen();
ITEMS.receipt.read = () => { say(`<div class="note"><b>QUAY CAFÉ · CONWY</b><br>1 × tea · 1 × Welsh cake<br>Thursday, 4:15 pm<br><i>Thank you – croeso!</i></div>`); if(!F("c2_receipt_read")){ setF("c2_receipt_read"); askEnd(1000); } };

CH.push({
  id:2, endFlag:"c2_receipt_read", finish:() => c2End(), short:"2 · Menai & Anglesey", title:"Chapter 2 · The Message in the Bottle", place:"Menai Bridge", img:"h05-menai-bridge", start:"bridge",
  intro:[
    ["control", "Good morning, Agent P. Your report was very helpful. Today your class goes to the island of <b>Anglesey</b>."],
    ["control", "Remember Red Dragon's card: <i>Follow the iron chains that cross the water.</i> The class bus stops at the Menai Suspension Bridge first. Keep your eyes open!"],
    ["cadi", "Woof! Today I'm in your backpack again. If you need me, type <b>help</b>!"],
  ],
  tablet:() => {
    if(G.room === "bridge" && has("sticker") && !F("c2_coord")){
      setF("c2_coord"); addPts(5); sfx("beep");
      say("You type <b>53.13 N, 4.41 W</b> into your tablet. A red dot appears on the map: <b>Llanddwyn Island</b>, Anglesey – a small island with a lighthouse!");
      later(() => npc("baker", "<i>\"Come on, everybody! We're taking the bus to Newborough Beach. From there we'll walk to Llanddwyn Island. It takes about an hour.\"</i>"), 900);
      later(() => cadi("Eine Stunde? Viel zu langsam! Vielleicht kann uns der Fischer mit seinem Boot hinbringen."), 1900);
      return;
    }
    openMapSheet();
  },
  rooms:{
    bridge:{name:"Menai Suspension Bridge", img:"h05-menai-bridge",
      desc:() => `You are on the Menai Suspension Bridge. Far below you, the water of the Menai Strait is moving fast. Huge iron [[chains]] hang between two stone towers. ${has("sticker") ? "" : "On one chain there is a small red [[sticker]]. "}Down at the water, an old [[fisherman]] is working on his [[boat]]. [[Mrs Baker]] is counting the class.`,
      objs:{
        chains:{n:["chains", "chain", "iron chains", "bridge", "towers"], look:() => has("sticker") ? "Iron chains that cross the water – just like Red Dragon wrote!" : "Iron chains that cross the water – just like Red Dragon wrote! On one chain you see a small red sticker."},
        sticker:{n:["sticker", "red sticker"], hidden:() => has("sticker"), look:"A small red dragon sticker with numbers on it.", read:() => { giveItem("sticker", true); ITEMS.sticker.read(); }, take:() => { say("You carefully take the sticker off the chain."); giveItem("sticker"); }},
        fisherman:{n:["fisherman", "bryn", "old man", "man", "sailor"], person:true, dname:"Bryn",
          look:"An old fisherman with a white beard and a yellow jacket. He is fixing a rope on his boat.",
          talk:() => {
            if(F("c2_boat")){ npc("bryn", "<i>\"In you get, young man! The sea won't wait.\"</i>"); return; }
            if(!F("c2_coord")){ npc("bryn", "<i>\"Lovely morning, isn't it? But the wind is changing. If you want to go out on the water, go early!\"</i>"); return; }
            runTasks("💬 Bryn, the fisherman", [
              {kind:"order", who:"bryn", say:"<i>\"Llanddwyn Island? I can take you there in twenty minutes. I'm Nia's grandpa, you know – she told me about you! But I'm a careful man. Ask me the right questions first.\"</i>", items:[ORDER_LIST[0], ORDER_LIST[2], ORDER_LIST[3]]},
              {kind:"gaps", who:"bryn", say:"<i>\"Good questions! Now listen to my sailor's rules. Fill them in correctly!\"</i>", items:["g07", "g22", "g04", "g08"]},
              {kind:"sentence", who:"bryn", type:1, say:"<i>\"One last thing: <b>What will you do if you find Red Dragon on the island?</b>\"</i>",
                de:"Antworte mit Typ 1: <b>If I find Red Dragon, I will …</b>", start:"If I find Red Dragon, I will ", need:[["find", "see", "meet"]], model:"If I find Red Dragon, I will call Control at once.",
                words:["call Control", "take a photo", "hide behind a rock", "follow him", "tell Mrs Baker", "be very careful"]},
            ], () => { npc("bryn", "<i>\"Good lad! I'll call your teacher – she knows me. Jump in!\"</i>"); setF("c2_boat"); addPts(10); });
          }},
        boat:{n:["boat", "fishing boat"], look:"A small red and blue fishing boat called <i>Seren</i> – that's Welsh for <i>star</i>.", use:() => doGo("boat")},
        baker:{n:["mrs baker", "baker", "teacher"], person:true, dname:"Mrs Baker", look:"Mrs Baker is counting the class for the third time.",
          talk:() => npc("baker", F("c2_coord") ? "<i>\"If Bryn takes you by boat, you'll be there before us. Fine – but stay with him!\"</i>" : "<i>\"Isn't this bridge amazing? It was built in 1826!\"</i>")},
      },
      exits:{boat:{n:["boat", "water", "quay", "down", "fisherman", "island", "llanddwyn"], dir:"down",
        cond:() => !F("c2_coord") ? "Where do you want to go? You don't know yet. Look around first." : F("c2_boat") || "The boat belongs to the fisherman. Talk to him first.",
        go:() => { say("The little boat races across the water. Twenty minutes later you jump out onto the golden sand of Llanddwyn Island."); addPts(5); enterRoom("beach"); }}},
      hint:() => !has("sticker") ? ["Red Dragon schrieb von eisernen Ketten über dem Wasser. Schau dir die Ketten an!", "An einer Kette klebt ein Sticker. Nimm ihn: <b>take</b> …", "take sticker"]
        : !F("c2_coord") ? ["Auf dem Sticker stehen Zahlen – Koordinaten!", "Benutze dein Tablet: <b>use</b> …", "use tablet"]
        : !F("c2_boat") ? ["Mit dem Bus dauert es zu lange. Wer hat ein Boot?", "Sprich mit dem Fischer: <b>talk to</b> …", "talk to fisherman"]
        : ["Bryn wartet auf dich.", "Steig ins Boot: <b>go to</b> …", "go to boat"],
    },
    beach:{name:"Beach, Llanddwyn Island", img:"h06-llanddwyn",
      desc:() => `You are on the beach of Llanddwyn Island. The sand is golden and the sea is calm. A small white [[lighthouse]] stands on the rocks. ${has("bottle") ? "" : "Something green is shining in the [[sand]] near your feet. "}[[Footprints]] lead towards the lighthouse.`,
      objs:{
        sand:{n:["sand", "something green", "bottle", "glass", "something"], hidden:() => has("bottle"), look:"An old green glass bottle! There is a letter inside.",
          take:() => { say("You pull the bottle out of the sand. There's a rolled-up letter inside!"); giveItem("bottle"); later(() => cadi("Öffne die Flasche und lies den Brief: <b>read letter</b>"), 800); }, search:() => room().objs.sand.take(),
          open:() => { giveItem("bottle", true); readOwen(); }, read:() => { giveItem("bottle", true); readOwen(); }},
        footprints:{n:["footprints", "footprint", "prints", "steps", "marks"], look:() => { setF("c2_steps"); return "Big boot prints – and next to them, square marks in the sand. Somebody put something heavy down here again and again … like a <b>metal case</b>!"; }, search:() => { setF("c2_steps"); return "The footprints go up to the lighthouse and come back again. They are only a few hours old!"; }},
        lighthouse:{n:["lighthouse", "tower", "rocks"], look:"A small white lighthouse on the rocks. Nobody lives there any more."},
      },
      exits:{lighthouse:{n:["lighthouse", "rocks", "tower", "footprints"], cond:() => F("c2_letter") || "First find out what's shining in the sand!", to:"lighthouse"},
        boat:{n:["boat", "sea", "back"], cond:() => "Bryn shouts: <i>\"Not yet! First do what you came for!\"</i>"}},
      hint:() => !has("bottle") ? ["Im Sand glänzt etwas Grünes.", "Nimm, was im Sand liegt: <b>take</b> …", "take bottle"]
        : !F("c2_letter") ? ["In der Flasche steckt ein Brief.", "Lies den Brief: <b>read</b> …", "read letter"]
        : !F("c2_steps") ? ["Schau dir die Spuren genau an.", "Untersuche die Fußspuren: <b>look at</b> …", "look at footprints"]
        : ["Die Spuren führen zum Leuchtturm.", "Folge ihnen: <b>go to</b> …", "go to lighthouse"],
    },
    lighthouse:{name:"The Lighthouse", img:"h06-llanddwyn",
      desc:() => `You are in front of the little white lighthouse. ${F("c2_door") ? "The door is open. Inside you can see an empty room with a broken chair." + (has("receipt") ? "" : " On the floor there is a small piece of white paper – a [[receipt]].") : "The door has a [[keypad]] with a red dragon on it."} Under the door there is a folded [[note]].`,
      objs:{
        keypad:{n:["keypad", "door", "lock", "code", "dragon"], look:"A keypad with a red dragon. Next to it: <i>Only clever agents can open this door. Complete my sentences!</i>",
          use:() => openKeypad(), push:() => openKeypad(), open:() => openKeypad()},
        note:{n:["note", "paper", "folded note", "message"], look:"A folded note. It has a red dragon on it.",
          read:() => { say(`<div class="note">🐉 <i>If you are reading this, you are clever. But if you were really clever, you would stop now and go home.</i><br>– R. D.</div>`); setF("c2_note");
            later(() => cadi("Spannend: Der erste Satz ist <b>Typ 1</b> (if you are reading → möglich, passiert gerade). Der zweite ist <b>Typ 2</b> (if you were … you would → nur vorgestellt)."), 900); }},
        receipt:{n:["receipt", "bill", "white paper", "small paper"], hidden:() => !F("c2_door") || has("receipt"), look:"A café receipt.", take:() => { say("You pick up the receipt."); giveItem("receipt"); later(() => cadi("Lies den Kassenzettel! (<b>read receipt</b>)"), 700); }, read:() => { giveItem("receipt", true); ITEMS.receipt.read(); }},
      },
      exits:{beach:{n:["beach", "back", "sand"], to:"beach"}},
      hint:() => !F("c2_door") ? ["Die Tür hat ein Tastenfeld.", "Benutze das Tastenfeld: <b>use</b> …", "use keypad"]
        : !has("receipt") ? ["Drinnen liegt etwas auf dem Boden.", "Nimm den Zettel: <b>take</b> …", "take receipt"]
        : ["Was steht auf dem Kassenzettel?", "Lies ihn: <b>read</b> …", "read receipt"],
    },
  },
});

function readOwen(){
  runTasks("📖 Reading · Owen's Letter", [Object.assign({kind:"reading"}, OWEN_LETTER)], () => {
    if(!F("c2_letter")){ setF("c2_letter"); addPts(5); }
    cadi("Wuff! Owen hat einen Mann mit einem Metallkoffer gesehen. Schau dir die Spuren im Sand an!");
  });
}
function openKeypad(){
  if(F("c2_door")){ say("The door is already open."); return; }
  runTasks("🔐 The Lighthouse Door", [{kind:"gaps", de:"Red Dragons Schloss: Entscheide den Typ und fülle beide Lücken. Achtung, viele Sätze sind <b>verneint</b> (doesn't, don't, won't)!", items:["g03", "g16", "g19", "g09"]}],
    () => { setF("c2_door"); sfx("item"); addPts(10); say("<b>Beep beep – click!</b> The door of the lighthouse opens."); });
}
function c2End(){
  npc("control", "<b>Conwy!</b> Red Dragon had tea in Conwy on Thursday. Good work, Agent P.! Our gadget expert, Mrs Jones, has a secret lab there. Tomorrow you'll visit her.");
  later(() => npc("control", "But first: Owen needs an answer – and I need your report!"), 1200);
  later(() => runTasks("📝 Einsatzbericht 2 · Anglesey", [
    {kind:"past", verbs:["hear", "write", "throw", "run", "hide", "think", "say", "leave"]},
    {kind:"write", id:"owen-reply", label:"Writing · A message", title:"Nachricht an Owen", wkind:"message", pts:15,
      prompt:"Write a short message to Owen (4–5 sentences). Tell him that you found his bottle, that you believe him, and what you will do next. Use <b>one if-sentence</b>.",
      de:"Eine kurze Nachricht: Anrede (Dear Owen,), was ist passiert, was du jetzt tust, ein <b>If-Satz</b>, Gruß.",
      checklist:["Anrede und Gruß", "4+ Sätze", "ein If-Satz"],
      fields:[{key:"text", label:"Your message", rows:6, start:"Dear Owen,\n", ph:"Dear Owen, I found your bottle …"}],
      analyze:{minSent:4, past:false, linking:false, ifNeed:1, keys:[{w:["dear owen", "hi owen", "hello owen"], label:"Anrede (Dear Owen)", sk:"W3", help:"Beginne mit „Dear Owen,“."}, {w:["bottle", "letter", "message"], label:"Flasche / Brief erwähnt"}, {w:["best wishes", "bye", "see you", "agent p", "paul", "yours", "love", "regards"], label:"Gruß am Ende", sk:"W3", help:"Beende die Nachricht mit einem Gruß, z. B. „Best wishes, Paul“."}]},
      words:["Dear Owen,", "I found your bottle", "on Llanddwyn Island", "I believe you", "If you see the man again,", "please call", "I will", "Don't worry", "Best wishes,"],
      model:"Dear Owen,\nI found your bottle on the beach of Llanddwyn Island today. I believe you, because I saw strange things too. I'm going to find out who the man with the metal case is. If you see him again, please don't follow him – stay safe! I will write to you soon.\nBest wishes,\nPaul"},
    REPORT_DEFS[2],
  ], () => endChapter(2), {closable:false}), 2600);
}
REPORT_DEFS[2] = {kind:"write", id:"report2", saveAs:"rep2", label:"Mission Report · Part 2", title:"Einsatzbericht 2: Menai Bridge und Anglesey", wkind:"report", pts:30,
  prompt:"Write the <b>second paragraph</b> of your mission report: What happened at the Menai Bridge and on Llanddwyn Island? Start with a <b>topic sentence</b>. Add <b>at least 3 details</b>. Use the <b>simple past</b> and linking words.",
  de:"Gleicher Aufbau wie gestern: Topic Sentence + Details, Simple Past. Neu: Versuch, mindestens <b>3 verschiedene Linking Words</b> zu benutzen.",
  checklist:["Topic Sentence", "3+ Details", "Simple Past", "3 Linking Words"],
  fields:[{key:"topic", label:"1. Topic Sentence", rows:2, ph:"On Tuesday I made an exciting discovery …"}, {key:"details", label:"2. Details (mindestens 3 Sätze)", rows:6, ph:"First …"}],
  topicFields:["topic"], joinWith:" ",
  analyze:{minSent:4, minLink:3, keys:[{w:["bridge", "menai", "anglesey", "llanddwyn", "island"], label:"Orte genannt (bridge, island …)"}, {w:["bottle", "letter", "owen", "lighthouse", "receipt", "sticker", "boat", "bryn"], label:"Wichtige Ereignisse (sticker, boat, bottle, lighthouse …)"}]},
  words:REPORT_WORDS.concat(["On Tuesday", "the Menai Bridge", "a red sticker", "Bryn took me", "by boat", "Llanddwyn Island", "a bottle", "a letter from Owen", "the lighthouse", "a receipt from Conwy"]),
  model:"On Tuesday I made an exciting discovery on the island of Anglesey. First, I found a red sticker on the chains of the Menai Bridge. The numbers on it showed Llanddwyn Island. Then Bryn, a fisherman, took me there by boat because the bus was too slow. On the beach I found a bottle with a letter from a boy called Owen. He saw a man with a metal case on Snowdon. After that, I opened the door of the lighthouse and found a receipt from a café in Conwy."};
