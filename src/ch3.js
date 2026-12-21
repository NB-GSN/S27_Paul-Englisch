/* ================================================================
   Kapitel 3 · Conwy (Typ 2, Zeitungsartikel, Tagebuch, Bericht Absatz 3)
   ================================================================ */
const NEWS = {
  id:"news", label:"Reading · Newspaper article", title:"Strange Lights on Snowdon – Visitors Worried",
  text:`<p><i>North Wales Daily · by Megan Hughes</i></p>
<p>For a week now, people in Llanberis and Beddgelert have seen strange red lights near the top of Snowdon at night. Some say they also hear a deep humming noise. "It sounds like a giant machine," says café owner Gwen Parry. "My customers are scared. If this goes on, tourists will stay away."</p>
<p>The Snowdonia Mountain Office says it doesn't know where the lights come from. "Nobody is allowed to build anything on the summit," a spokesperson explained. "If we find out who is doing this, we will call the police."</p>
<p>Dr Huw Evans, an archaeologist who is working near Beddgelert, has a different opinion. "Honestly, I'm not worried about the lights," he told our newspaper. "I'm worried about the people. Every year more than half a million visitors climb Snowdon. They leave rubbish everywhere, and they walk over old stones without seeing them. If people stayed away from the mountain for a while, the old places would be safe again."</p>
<p>Dr Evans is studying Dinas Emrys, a hill where, according to an old legend, two dragons once fought.</p>
<p>Mountain guides say the weather on Saturday will be good, and many school groups are planning to climb Snowdon this weekend. Have you seen the lights? Write to us!</p>`,
  qs:[
    {lv:1, q:"Where have people seen the red lights?", o:["Near the top of Snowdon.", "In Conwy harbour.", "At Caernarfon Castle."], a:0, why:"„strange red lights near the top of Snowdon at night“."},
    {lv:1, q:"Who is Gwen Parry?", o:["A café owner.", "A police officer.", "A mountain guide."], a:0, why:"„says café owner Gwen Parry“."},
    {lv:2, q:"Why is Gwen Parry worried?", o:["Tourists might stay away.", "Her café is too small.", "She lost her dog."], a:0, why:"„If this goes on, tourists will stay away.“ – dann hat ihr Café keine Gäste mehr."},
    {lv:2, q:"Why will the Mountain Office call the police?", o:["Nobody is allowed to build anything on the summit.", "The lights are too beautiful.", "The tourists are too loud."], a:0, why:"Auf dem Gipfel darf niemand etwas bauen. Wer das tut, bricht die Regeln."},
    {lv:3, q:"Dr Evans says: \"Honestly, I'm not worried about the lights.\" Why is this strange?", o:["Everybody else is worried – maybe he knows more about the lights.", "He thinks the lights are dangerous.", "He has never heard of the lights."], a:0, why:"Alle haben Angst, nur er nicht. Das ist verdächtig – vielleicht weiß er, woher die Lichter kommen."},
    {lv:3, q:"Which sentence shows what Dr Evans really wants?", o:["\"If people stayed away from the mountain, the old places would be safe again.\"", "\"Every year more than half a million visitors climb Snowdon.\"", "\"Dr Evans is studying Dinas Emrys.\""], a:0, why:"Er wünscht sich, dass die Leute wegbleiben – genau wie Red Dragon!"},
  ],
  open:[{q:"Why could Dr Evans be a suspect? Give two reasons.", keys:[["not worried", "isn't worried", "lights"], ["stay away", "people", "tourists", "visitors", "rubbish"], ["dinas emrys", "beddgelert", "stones", "old places", "near snowdon"]], need:2,
    clue:"Was sagt er über die Lichter? Was wünscht er sich? Wo arbeitet er?", start:"Dr Evans could be a suspect because ",
    model:"Dr Evans could be a suspect because he is not worried about the lights, but everybody else is. He also wants people to stay away from the mountain – just like Red Dragon. And he works near Beddgelert, close to Snowdon."}],
};

CH.push({
  id:3, endFlag:"c3_end", finish:() => c3End(), needs:["receipt"], short:"3 · Conwy", title:"Chapter 3 · The Secret Lab", place:"Conwy", img:"h07-conwy", start:"quay",
  intro:[
    ["control", "Good morning, Agent P. Today your class visits <b>Conwy</b>, a medieval town with a castle and old town walls."],
    ["control", "Red Dragon had tea at the Quay Café on Thursday. Find out what the people there know."],
    ["control", "And visit <b>Mrs Jones</b>. Her secret lab is behind the door of the smallest house in Great Britain. She builds gadgets – but only for agents with imagination!"],
    ["cadi", "Woof! Imagination? That sounds like <b>Typ 2</b>: <i>If I had …, I would …</i>"],
  ],
  rooms:{
    quay:{name:"The Quay, Conwy", img:"h07-conwy",
      desc:() => `You are on the quay in Conwy. Colourful boats are moving in the harbour, and behind the old town walls you can see the towers of Conwy Castle. Next to you is a tiny red [[house]] – the smallest house in Great Britain! On the other side is the [[Quay Café|café]]. Your class is visiting the castle with [[Mrs Baker]].`,
      objs:{
        house:{n:["house", "tiny house", "red house", "smallest house"], look:"The smallest house in Great Britain: only 3 metres high and 1.8 metres wide! Next to the door there is a small brass [[bell]] and a sign: <i>CLOSED</i>.", open:"The door is locked. Maybe you should ring the bell."},
        bell:{n:["bell", "brass bell", "doorbell"], look:"A small brass bell.", push:() => ringBell(), use:() => ringBell()},
        baker:{n:["mrs baker", "baker", "teacher"], person:true, dname:"Mrs Baker", talk:() => npc("baker", "<i>\"We're meeting at the castle gate at three o'clock. If you're late, you'll miss the bus!\"</i>")},
        boats:{n:["boats", "harbour", "boat", "castle", "walls", "town walls"], look:"Conwy Castle and the old town walls are more than 700 years old. You can walk on the walls all around the town."},
      },
      exits:{cafe:{n:["café", "cafe", "quay café", "quay cafe"], to:"cafe"}, lab:{n:["house", "lab", "door", "stairs"], hidden:() => !F("c3_in"), cond:() => F("c3_in") || "The door is locked.", to:"lab"}},
      hint:() => !F("c3_waiter") ? ["Red Dragon war im Café. Frag dort nach!", "Geh ins Café: <b>go to</b> …", "go to café"]
        : !F("c3_in") ? ["Das kleinste Haus Großbritanniens hat eine Klingel.", "Drück die Klingel: <b>ring</b> …", "ring bell"]
        : !F("c3_gadgets") ? ["Mrs Jones wartet in ihrem Labor.", "Geh ins Labor: <b>go to</b> …", "go to lab"]
        : ["Du hast schon viel herausgefunden. Lies die Zeitung im Café!", "Geh ins Café: <b>go to</b> …", "go to café"],
    },
    cafe:{name:"Quay Café", img:"h07-conwy",
      desc:() => `The Quay Café smells of tea and Welsh cakes. A [[waiter]] is cleaning the tables. On the wall there is a [[newspaper]] – the <i>North Wales Daily</i>.`,
      objs:{
        waiter:{n:["waiter", "man", "barista"], person:true, dname:"The waiter", look:"A young waiter with an apron.",
          talk:() => { if(F("c3_waiter")){ npc("waiter", "<i>\"Anything else? Our Welsh cakes are the best in Conwy!\"</i>"); return; }
            npc("waiter", "<i>\"Hello! Can I help you? Would you like some tea?\"</i>"); later(() => cadi("Zeig ihm den Kassenzettel aus dem Leuchtturm: <b>show receipt to waiter</b>"), 900); },
          with:{receipt:() => waiterTalk(), "*":() => npc("waiter", "<i>\"Hmm? Sorry, I don't understand.\"</i>")}},
        newspaper:{n:["newspaper", "paper", "north wales daily", "article"], look:"Today's <i>North Wales Daily</i>. The big headline: <b>STRANGE LIGHTS ON SNOWDON</b>.",
          read:() => runTasks("📖 Reading · Newspaper", [Object.assign({kind:"reading"}, NEWS)], () => { setF("c3_paper"); addPts(5); cadi("Wuff! Dr Evans … den Namen merken wir uns!"); c3Check(); }),
          take:"It belongs to the café. But you can read it here."},
      },
      exits:{quay:{n:["quay", "out", "outside", "harbour", "back"], to:"quay"}},
      hint:() => !F("c3_waiter") ? ["Der Kellner hat Red Dragon vielleicht gesehen.", "Zeig ihm den Kassenzettel: <b>show</b> … <b>to</b> …", "show receipt to waiter"]
        : !F("c3_paper") ? ["An der Wand hängt eine Zeitung.", "Lies sie: <b>read</b> …", "read newspaper"]
        : ["Jetzt zu Mrs Jones! Zurück zum Hafen.", "Geh zum Kai: <b>go to</b> …", "go to quay"],
    },
    lab:{name:"Mrs Jones' Secret Lab", img:"h08-labor",
      desc:() => `You are in Mrs Jones' secret lab deep under the town walls. Old stone arches, glowing screens and tools everywhere. ${F("c3_gadgets") ? "The workbench is empty now – the gadgets are in your backpack." : "On a workbench you can see a [[drone]], a [[rope launcher]] and a strange [[torch]]."} [[Mrs Jones]] is waving at you with a screwdriver.`,
      objs:{
        jones:{n:["mrs jones", "jones", "woman", "inventor", "scientist"], person:true, dname:"Mrs Jones", look:"Mrs Jones has wild grey hair and goggles on her forehead. Her lab coat is full of tools.",
          talk:() => joneTalk()},
        drone:{n:["drone", "mini drone"], hidden:() => F("c3_gadgets"), look:"A tiny camera drone.", take:() => joneTalk()},
        rope:{n:["rope launcher", "rope", "launcher"], hidden:() => F("c3_gadgets"), look:"A rope launcher with a hook.", take:() => joneTalk()},
        torch:{n:["torch", "night torch", "lamp", "flashlight"], hidden:() => F("c3_gadgets"), look:"A torch with a purple glass. <i>Night vision!</i>", take:() => joneTalk()},
        screens:{n:["screens", "screen", "computer", "tools"], look:"The screens show maps of Snowdon. Three red dots are blinking near the summit."},
      },
      exits:{quay:{n:["quay", "out", "up", "stairs", "outside"], dir:"up", to:"quay"}},
      hint:() => !F("c3_gadgets") ? ["Mrs Jones hat Gadgets für dich.", "Sprich mit ihr: <b>talk to</b> …", "talk to Mrs Jones"] : ["Hast du schon alles im Café erledigt?", "Geh zurück: <b>go to</b> …", "go to quay"],
    },
  },
});

function ringBell(){
  if(F("c3_in")){ say("The door is already open."); return; }
  say("<b>Ding-dong!</b> A crackly voice comes out of the bell …");
  runTasks("🔔 The Password", [{kind:"sentence", who:"jones", type:2,
    say:"<i>\"Password, please! Only agents with imagination may come in. Tell me: <b>What would you do if you were invisible?</b>\"</i>",
    de:"Das Passwort ist ein If-Satz <b>Typ 2</b> (nur vorgestellt): <b>If I were invisible, I would …</b>",
    start:"If I were invisible, I would ", need:[["invisible"]], model:"If I were invisible, I would follow Red Dragon everywhere.",
    words:["follow Red Dragon", "walk into his secret base", "listen to his plans", "steal his map", "play a joke on Leo"]}],
    () => { setF("c3_in"); addPts(10); say("<b>Click!</b> The back wall of the tiny house slides open. Old stairs lead down into the town wall …"); later(() => sys("Geh die Treppe hinunter: <b>go to lab</b>"), 700); });
}
function waiterTalk(){
  if(F("c3_waiter")){ npc("waiter", "<i>\"I've told you everything I know!\"</i>"); return; }
  npc("waiter", "<i>\"Ah, Thursday! Yes, I remember him. A man in a long black coat. He sat by the window for an hour and looked at a big map of Snowdon.\"</i>");
  later(() => npc("waiter", "<i>\"When he paid, he said: 'If I had more time, I would stay in Conwy. But I must go back to Beddgelert.' A strange man. He had glasses and very dusty boots.\"</i>"), 1200);
  later(() => { setF("c3_waiter"); addPts(5); cadi("Beddgelert! Und: <b>If I had … I would …</b> – das war Typ 2. Er bleibt also <b>nicht</b> in Conwy."); c3Check(); }, 2400);
}
function joneTalk(){
  if(F("c3_gadgets")){ npc("jones", "<i>\"If the drone breaks, bring it back – I'll fix it! Good luck, Agent P.!\"</i>"); return; }
  runTasks("🔧 Mrs Jones' Workshop", [
    {kind:"note", who:"jones", say:"<i>\"Welcome, welcome! Mind the cables! I build gadgets for agents with imagination. Here's my rule for Type 2 – learn it well!\"</i>", label:"Mrs Jones' rule", title:"Type 2 · Mission Very Unlikely",
      text:`<p><b>if + simple past, would + base form</b></p><p>If I <b>had</b> a jetpack, I <b>would fly</b> to school.<br>If Cadi <b>could</b> talk to sheep, she <b>would ask</b> them questions.<br>If I <b>were</b> you, I <b>would hurry</b>.</p><p>👉 With <b>I / he / she / it</b> you can use <b>was</b> or <b>were</b>. With <b>you / we / they</b> only <b>were</b>.<br>👉 Never <b>would</b> in the if-part!<br>👉 Instead of <b>would</b>, you can also use <b>could</b> or <b>might</b>.</p>`},
    {kind:"gaps", who:"jones", say:"<i>\"A little warm-up for your brain!\"</i>", items:["h03", "h07", "h12", "h19", "h23"]},
    {kind:"sentence", who:"jones", type:2, say:"<i>\"Gadget number one: a camera drone. <b>What would you do if you had a drone?</b>\"</i>", start:"If I had a drone, I would ", need:[["drone"]], model:"If I had a drone, I would fly it over the top of Snowdon.", words:["fly it over Snowdon", "film Red Dragon", "look for the red lights", "take photos of the summit"]},
    {kind:"sentence", who:"jones", type:2, say:"<i>\"Gadget number two: a rope launcher. <b>What would you do if you could climb like a spider?</b>\"</i>", start:"If I could climb like a spider, I would ", need:[["climb", "spider"]], model:"If I could climb like a spider, I would climb up the castle walls.", words:["climb up the castle walls", "climb the antenna", "escape from Red Dragon"]},
    {kind:"sentence", who:"jones", type:2, say:"<i>\"And number three: a night torch. <b>What would you do if you could see in the dark?</b>\"</i>", start:"If I could see in the dark, I would ", need:[["dark", "see"]], model:"If I could see in the dark, I would explore the old caves under the hills.", words:["explore old caves", "watch the summit at night", "find Red Dragon's base"]},
  ], () => {
    setF("c3_gadgets"); addPts(15);
    npc("jones", "<i>\"Brilliant! You have more imagination than my last ten agents. Take all three!\"</i>");
    giveItem("drone"); giveItem("rope"); giveItem("torch");
    later(() => npc("jones", "<i>\"Oh, and one more thing: Beddgelert? That's where Dr Evans works. He was here last month and asked me strange questions about storm machines …\"</i>"), 1300);
    later(c3Check, 2400);
  });
}
function c3Check(){
  if(F("c3_waiter") && F("c3_paper") && F("c3_gadgets") && !F("c3_end")){ setF("c3_end"); askEnd(900); return; }
  const miss = [!F("c3_waiter") && "im Café den Kellner befragen", !F("c3_paper") && "die Zeitung im Café lesen", !F("c3_gadgets") && "die Gadgets von Mrs Jones holen"].filter(Boolean);
  if(miss.length) later(() => cadi("Noch zu tun: " + miss.join(", ") + "."), 1500);
}
function c3End(){
  npc("control", "Excellent! A man in a black coat with glasses and dusty boots, who has to go back to <b>Beddgelert</b> … and Dr Evans works near Beddgelert. Tomorrow your class goes there. Be careful, Agent P.!");
  later(() => runTasks("📝 Abendbericht · Conwy", [
    {kind:"write", id:"diary3", label:"Writing · Diary entry", title:"Tagebucheintrag: Mein Tag in Conwy", wkind:"diary", pts:20,
      prompt:"Write Agent P.'s secret diary entry for tonight (5–6 sentences). <b>How did you feel</b> in the morning, and how did you feel in the lab? What are you worried about now?",
      de:"Ein Tagebucheintrag erzählt im <b>Simple Past</b>, was passiert ist, und vor allem, <b>wie du dich gefühlt hast</b> (excited, nervous, surprised, proud, worried …).",
      checklist:["Dear Diary", "5+ Sätze", "Gefühle", "Simple Past"],
      fields:[{key:"text", label:"Dear Diary …", rows:7, start:"Dear Diary,\n", ph:"Dear Diary, today …"}],
      analyze:{minSent:5, feel:true, minLink:2},
      words:["Dear Diary,", "today was", "In the morning I was", "nervous", "excited", "surprised", "proud", "worried", "I felt", "when", "because", "but now", "If I were Control, I would"],
      model:"Dear Diary,\ntoday was a crazy day! In the morning I was nervous because I didn't know what to expect in Conwy. Then a waiter told me about a man in a black coat, and I felt excited. When the wall of the tiny house opened, I was really surprised. Mrs Jones was so funny, and I felt proud when she gave me three gadgets. But now I'm a little worried about Dr Evans. If I were Control, I would watch him very carefully!"},
    REPORT_DEFS[3],
  ], () => endChapter(3), {closable:false}), 1800);
}
REPORT_DEFS[3] = {kind:"write", id:"report3", saveAs:"rep3", label:"Mission Report · Part 3", title:"Einsatzbericht 3: Conwy", wkind:"report", pts:30,
  prompt:"Write the <b>third paragraph</b> of your mission report: What did you find out in Conwy? Start with a <b>topic sentence</b>, add <b>at least 4 details</b>, use the <b>simple past</b> and <b>3 linking words</b>.",
  de:"Heute ohne Bausteine-Hilfe zum Satzanfang probieren! Topic Sentence → Café → Zeitung → Labor.",
  checklist:["Topic Sentence", "4+ Details", "Simple Past", "3 Linking Words"],
  fields:[{key:"topic", label:"1. Topic Sentence", rows:2, ph:"On Wednesday I found out a lot in Conwy."}, {key:"details", label:"2. Details (mindestens 4 Sätze)", rows:7, ph:"First …"}],
  topicFields:["topic"], joinWith:" ",
  analyze:{minSent:5, minLink:3, keys:[{w:["conwy"], label:"Ort genannt (Conwy)"}, {w:["café", "cafe", "waiter", "newspaper", "evans", "mrs jones", "lab", "gadget", "drone", "torch"], label:"Wichtige Ereignisse (café, newspaper, lab …)"}]},
  words:REPORT_WORDS.concat(["On Wednesday", "in Conwy", "the waiter remembered", "a man in a black coat", "I read a newspaper article", "Dr Evans", "the smallest house", "a secret lab", "Mrs Jones gave me", "three gadgets"]),
  model:"On Wednesday I found out a lot in the old town of Conwy. First, I showed the receipt to a waiter in the Quay Café. He remembered a man in a black coat who had to go back to Beddgelert. Then I read an article about strange red lights on Snowdon. In the article, Dr Evans said that he wasn't worried about the lights, which was very strange. After that, I found Mrs Jones' secret lab behind the smallest house in Great Britain. She gave me a drone, a rope launcher and a night torch."};
