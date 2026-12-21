/* ================================================================
   Kapitel 1 · Caernarfon Castle  (Typ 1, erstes Reading, Bericht Absatz 1)
   ================================================================ */
const NIA_BLOG = {
  id:"nia-blog", label:"Reading · Nia's Blog", title:"Strange Things at the Castle",
  text:`<p>My mum works in the ticket office at Caernarfon Castle, so I spend a lot of time there after school. I know every tower and every staircase. Usually nothing exciting happens – just tourists, seagulls and the wind. But last Saturday something strange happened.</p>
<p>It was nearly six o'clock and the castle was closing. I was waiting for Mum on the bench in the courtyard when I saw a man on top of the Eagle Tower. That was odd, because the tower is always locked after five. He was wearing a long black coat, and there was something red on his face. At first I thought it was a scarf. Then he turned around, and I saw that it was a mask – a red mask with horns, like a dragon!</p>
<p>He put something between the stones of the battlements. Then he disappeared. I ran to Mr Pritchard, the guard, but he only laughed. "If you watch so many films, Nia, you'll see dragons everywhere," he said.</p>
<p>I didn't tell Mum. She worries too much, and she would only tell me to stay at home. But I can't stop thinking about the man. What did he hide up there? If I had the key, I would go up and look myself. But Mr Pritchard never lets anybody touch his keys. Maybe somebody braver than me will find out the truth.</p>`,
  qs:[
    {lv:1, q:"When did Nia see the man on the tower?", o:["On Saturday at about six o'clock.", "On Monday after school.", "On Saturday morning."], a:0, why:"Im Text: „last Saturday … It was nearly six o'clock“."},
    {lv:1, q:"Where was Nia waiting for her mum?", o:["In the ticket office.", "On the bench in the courtyard.", "On top of the tower."], a:1, why:"„I was waiting for Mum on the bench in the courtyard.“"},
    {lv:2, q:"Why was it strange that the man was on the tower?", o:["The tower is too high for people.", "The tower is always locked after five.", "Men are not allowed in the castle."], a:1, why:"„That was odd, because the tower is always locked after five.“ – odd = seltsam."},
    {lv:2, q:"Why didn't Nia tell her mum?", o:["Her mum was angry with her.", "Her mum worries a lot and would tell her to stay at home.", "Her mum was on holiday."], a:1, why:"„She worries too much, and she would only tell me to stay at home.“"},
    {lv:3, q:"Mr Pritchard says: \"If you watch so many films, you'll see dragons everywhere.\" What does he really mean?", o:["He thinks Nia's story isn't true.", "He wants to watch a film with Nia.", "He is afraid of dragons."], a:0, why:"Er lacht und meint: Du bildest dir das nur ein, weil du zu viele Filme schaust. Er glaubt ihr nicht."},
    {lv:3, q:"Nia writes: \"Maybe somebody braver than me will find out the truth.\" How does she feel?", o:["She is bored.", "She is a bit scared to go up herself.", "She is angry with the guard."], a:1, why:"„braver than me“ = mutiger als ich. Sie traut sich selbst nicht so richtig."},
  ],
  open:[{q:"Why does Nia think the man on the tower is important? Use your own words.", keys:[["hid", "hide", "put", "something", "stones"], ["mask", "dragon", "red"], ["locked", "closed", "not allowed", "after five"]], need:2,
    clue:"Was hat der Mann gemacht? Was trug er? Durfte er dort sein?", start:"Nia thinks the man is important because ",
    model:"Nia saw the man hide something between the stones of the tower. He was wearing a red dragon mask, and the tower was locked at that time, so he was not allowed to be there."}],
};

ITEMS.card.read = () => {
  say(`<div class="note">🐉 <i>Clever little agent! You found my first card. If you want to find me, follow the iron chains that cross the water. If I were you, I would hurry. Saturday is coming!</i><br>– R. D.</div>`);
  if(!F("c1_card")){ setF("c1_card"); askEnd(1200); }
};

function c1End(){
  npc("control", "Excellent work, Agent P.! <i>Iron chains that cross the water</i> – that sounds like the <b>Menai Suspension Bridge</b>. But first: your report. Every good agent writes a report!");
  later(() => runTasks("📝 Einsatzbericht 1 · Caernarfon", [
    {kind:"topic", who:"control", say:"A good report has paragraphs. Every paragraph starts with a <b>topic sentence</b>. Let's practise!", items:[TOPIC_LIST[2], TOPIC_LIST[0]]},
    {kind:"past", verbs:["go", "see", "find", "take", "climb", "meet", "tell", "open"]},
    REPORT_DEFS[1],
  ], () => endChapter(1), {closable:false}), 1400);
}

const REPORT_WORDS = ["On Monday", "On Tuesday", "our class", "First", "Then", "After that", "Later", "Finally", "In the end", "because", "but", "so", "we went to", "I talked to", "I found", "we saw", "it was", "I was", "I felt"];
const REPORT_DEFS = {
  1:{kind:"write", id:"report1", saveAs:"rep1", label:"Mission Report · Part 1", title:"Einsatzbericht 1: Caernarfon Castle", wkind:"report", pts:30,
    prompt:"Write the <b>first paragraph</b> of your mission report for Control: What happened at Caernarfon Castle? Start with a <b>topic sentence</b>. Then add <b>at least 3 details</b>. Use the <b>simple past</b>.",
    de:"Ein Absatz = <b>Topic Sentence</b> (die Hauptidee) + <b>Details</b>. Alles im <b>Simple Past</b> (went, saw, found …). Verbinde mit first, then, after that …",
    checklist:["Topic Sentence", "3+ Details", "Simple Past", "Linking Words", "Großschreibung und Punkt"],
    fields:[{key:"topic", label:"1. Topic Sentence (Hauptidee)", rows:2, ph:"On Monday our class …"}, {key:"details", label:"2. Details (mindestens 3 Sätze)", rows:6, ph:"First I … Then …"}],
    topicFields:["topic"], joinWith:" ",
    analyze:{minSent:4, keys:[{w:["castle", "caernarfon"], label:"Ort genannt (castle)", help:"Schreib, wo du warst: Caernarfon Castle."}, {w:["tower", "box", "card", "guard", "nia", "pritchard"], label:"Wichtige Ereignisse (tower, box, card …)", help:"Was ist passiert? Nia, der Wächter, der Turm, die Box, die Karte …"}]},
    words:REPORT_WORDS.concat(["visited", "Caernarfon Castle", "a girl called Nia", "the guard", "opened the door", "we climbed up", "the Eagle Tower", "a metal box", "a red card"]),
    model:"On Monday our class visited Caernarfon Castle, and my secret mission started. First, I met a girl called Nia. She told me about a man in a red dragon mask on the Eagle Tower. Then I talked to the guard, Mr Pritchard, because the tower was closed. After that, he opened the door and we climbed up the tower. Between two stones I found a metal box with a red card inside. It was a message from Red Dragon!"},
};

CH.push({
  id:1, endFlag:"c1_card", finish:() => c1End(), short:"1 · Caernarfon", title:"Chapter 1 · The Eagle Tower", place:"Caernarfon", img:"h02-hostel", start:"hostel",
  intro:[
    ["control", "Good morning, Agent P. Welcome to North Wales! Your class trip starts today – and so does your mission."],
    ["control", "Someone who calls himself <b>Red Dragon</b> is sending strange messages. He wants to close Snowdon, the highest mountain in Wales."],
    ["control", "Your class trip is the perfect cover. Nobody will suspect a twelve-year-old student. Read the full message on your tablet."],
    ["sys", "So spielst du: Du tippst Befehle auf Englisch, z. B. <b>look</b>, <b>read tablet</b>, <b>take backpack</b>, <b>talk to Cadi</b>, <b>go to bus</b>. Blaue Wörter kannst du antippen. Wenn du feststeckst: <b>help</b>."],
  ],
  rooms:{
    hostel:{name:"Youth Hostel, Llanberis", img:"h02-hostel",
      desc:() => `You are in a small bunk room in the youth hostel in <b>Llanberis</b>. ${has("backpack") ? "" : "Your [[backpack]] is lying on the bottom bed. "}Your [[tablet]] is ${F("c1_brief") ? "on the table" : "<b>blinking</b> on the table"}. In the corner, a small robot corgi is ${F("c1_cadi") ? "wagging her tail" : "charging"}: [[Cadi]]. Through the [[window]] you can see mountains and a lake. The door leads out to the car park, where the school [[bus]] is waiting.`,
      objs:{
        backpack:{n:["backpack", "bag", "rucksack"], hidden:() => has("backpack"), look:"Your blue backpack. Inside: a notebook, a pen and a water bottle.",
          take:() => { say("You put your backpack on your back. Ready!"); giveItem("backpack"); }, open:"Inside: a notebook, a pen and a water bottle. Better take it with you."},
        tablet:{n:["tablet", "screen", "message", "computer", "ipad"], look:"Your agent tablet. A new message is blinking: <b>TOP SECRET</b>.",
          read:() => readBriefing(), use:() => readBriefing(), open:() => readBriefing(), take:"The tablet is fixed to your wrist strap. It's always with you. Try <b>read tablet</b>."},
        cadi:{n:["cadi", "corgi", "dog", "robot", "robot dog", "robot corgi"], person:true, dname:"Cadi",
          look:() => F("c1_cadi") ? "Cadi looks at you with her big teal eyes and wags her metal tail." : "A small orange and white robot corgi with big teal eyes. A red dragon sticker is on her side. She is switched off.",
          use:() => wakeCadi(), talk:() => wakeCadi(), push:() => wakeCadi(), take:() => { wakeCadi(); }},
        window:{n:["window", "mountains", "lake", "view"], look:"Outside, the mountains of Snowdonia are dark and wet. The highest one is Snowdon. Somewhere up there, Red Dragon is waiting …", open:"It's cold and windy outside. You close the window again."},
      },
      exits:{bus:{n:["bus", "door", "car park", "outside", "school bus"], dir:"out",
        cond:() => !has("backpack") ? "Mrs Baker calls from outside: <i>\"Paul! Don't forget your backpack!\"</i>" : !F("c1_brief") ? "Wait! Your tablet is still blinking. Read the message first." : !F("c1_cadi") ? "Cadi is still switched off. Agents never go without their assistant!" : true,
        go:() => { say("You run to the bus. Cadi jumps into your backpack. Forty minutes later, the bus stops in Caernarfon."); addPts(5); enterRoom("gate"); }}},
      hint:() => !has("backpack") ? ["Schau dich im Zimmer um. Was brauchst du für einen Ausflug?", "Dein Rucksack liegt auf dem Bett. Nimm ihn: <b>take</b> …", "take backpack"]
        : !F("c1_brief") ? ["Dein Tablet blinkt. Da ist eine Nachricht.", "Lies die Nachricht auf dem Tablet: <b>read</b> …", "read tablet"]
        : !F("c1_cadi") ? ["In der Ecke steht ein Roboterhund.", "Weck Cadi auf: <b>wake up</b> … oder <b>talk to</b> …", "wake up Cadi"]
        : ["Du bist bereit. Der Bus wartet draußen.", "Geh zum Bus: <b>go to</b> …", "go to bus"],
    },
    gate:{name:"King's Gate, Caernarfon Castle", img:"h03-caernarfon-hof",
      desc:() => `You are in front of the King's Gate of [[Caernarfon Castle|castle]]. Huge grey walls rise above you, and red dragon [[flags]] are flying in the wind. [[Mrs Baker]], your English teacher, is standing at the gate ${has("ticket") ? "and talking to the class" : "with the tickets"}. Your classmates [[Leo]] and [[Jana]] are taking selfies.`,
      objs:{
        castle:{n:["castle", "walls", "caernarfon castle", "towers"], look:"Caernarfon Castle is more than 700 years old. It has many towers, and the biggest one is the Eagle Tower."},
        flags:{n:["flags", "flag", "dragon flag"], look:"The Welsh flag: a red dragon on green and white. Dragons are everywhere in Wales!"},
        baker:{n:["mrs baker", "baker", "teacher", "mrs", "woman"], person:true, dname:"Mrs Baker",
          look:"Mrs Baker has a red scarf and a clipboard. She is strict, but very kind.",
          talk:() => {
            if(has("ticket")){ npc("baker", "<i>\"Have fun, Paul! If you need me, I'll be in the café next to the gate.\"</i>"); return; }
            runTasks("💬 Mrs Baker", [{kind:"sentence", who:"baker", type:1,
              say:"<i>\"Here's the plan, everybody: we stay together! Paul, a little test first. <b>What will you do if you get lost in the castle?</b>\"</i>",
              de:"Antworte mit einem If-Satz <b>Typ 1</b> (es kann wirklich passieren): <b>If I get lost, I will …</b>",
              start:"If I get lost, I will ", need:[["lost"]], model:"If I get lost, I will call Mrs Baker.",
              words:["call you", "look for the group", "ask a guard", "go back to the gate", "stay where I am", "send you a message"]}],
              () => { npc("baker", "<i>\"Very good answer, Paul! Here's your ticket.\"</i>"); giveItem("ticket"); setF("c1_ticket"); });
          }},
        leo:{n:["leo"], person:true, look:"Leo is your best friend in class. He is always hungry.", talk:() => npc("leo", "<i>\"If it rains later, we'll go to the café. Mrs Baker says they have great Welsh cakes!\"</i>")},
        jana:{n:["jana"], person:true, look:"Jana is taking photos of everything.", talk:() => npc("jana", "<i>\"Look at all these towers! If I had a castle like this, I'd never clean it!\"</i>")},
      },
      exits:{courtyard:{n:["courtyard", "castle", "in", "inside", "gate", "king's gate"], dir:"in",
        cond:() => has("ticket") || "A guard at the gate stops you: <i>\"Ticket, please!\"</i>", to:"courtyard"}},
      hint:() => !has("ticket") ? ["Du brauchst ein Ticket für die Burg. Wer hat die Tickets?", "Sprich mit deiner Lehrerin: <b>talk to</b> …", "talk to Mrs Baker"] : ["Jetzt darfst du in die Burg.", "Geh in den Innenhof: <b>go to</b> …", "go to courtyard"],
    },
    courtyard:{name:"Courtyard, Caernarfon Castle", img:"h03-caernarfon-hof",
      desc:() => `You are in the huge courtyard of Caernarfon Castle. Green grass, grey stones and tourists everywhere. On the wall there is a [[notice board]] with a poster. An old [[guard]] with a big bunch of keys is standing next to a heavy wooden [[door]]. The door leads up to the [[Eagle Tower|tower]]. ${F("c1_nia") ? "[[Nia]] is sitting on a bench and smiling at you." : "A [[girl]] in a green jacket is sitting on a bench and writing in a notebook."}`,
      objs:{
        board:{n:["notice board", "poster", "board", "notice", "sign"], look:"A notice board with a big poster. Read it!",
          read:() => { say(`<div class="note"><b>EAGLE TOWER – CLOSED TODAY</b><br><i>Strong winds! If you want to go up, please speak to the guard.</i><br>– Castle Office</div>`); setF("c1_poster"); }},
        guard:{n:["guard", "mr pritchard", "pritchard", "old man", "man", "keys"], person:true, dname:"Mr Pritchard",
          look:"An old guard in a dark blue uniform with a grey moustache. A big bunch of old keys hangs from his belt.",
          talk:() => {
            if(F("c1_open")){ npc("pritchard", "<i>\"Go on, the door is open. But be careful up there – it's very windy!\"</i>"); return; }
            if(!F("c1_nia_read")){ npc("pritchard", "<i>\"Hello, young man. The Eagle Tower is closed today. Too windy! Off you go.\"</i>"); later(() => cadi("Wuff! Vielleicht weiß das Mädchen auf der Bank etwas über den Turm."), 900); return; }
            runTasks("💬 Mr Pritchard", [
              {kind:"sentence", who:"pritchard", type:1, say:"<i>\"The tower? Again? Why should I open it for a schoolboy? Give me one good reason!\"</i>",
                de:"Überzeuge ihn mit einem If-Satz <b>Typ 1</b>: <b>If you open the door, I will …</b>",
                start:"If you open the door, I will ", need:[["open", "door", "tower", "key"]], model:"If you open the door, I will find out what the man in the mask hid.",
                words:["find out", "what the man hid", "be very careful", "come back in ten minutes", "tell you everything", "find the secret"]},
              {kind:"gaps", who:"pritchard", say:"<i>\"Hmm. Clever answer! All right – I'll open it if you pass my little castle quiz.\"</i>", items:["g05", "g01", "g12", "h04"]},
            ], () => { npc("pritchard", "<i>\"Well done! Fine – here you go.\"</i> He unlocks the heavy door with a big old key. <b>Clack!</b>"); setF("c1_open"); addPts(10); });
          }},
        door:{n:["door", "wooden door", "tower door"], look:"A heavy wooden door with iron nails.",
          open:() => { if(F("c1_open")) enterRoom("tower"); else say("The door is locked. The guard has the keys."); }},
        nia:{n:["nia", "girl", "bench", "notebook"], person:true, dname:"Nia",
          look:() => F("c1_nia") ? "Nia has long red hair and a green jacket. She knows every corner of the castle." : "A girl with long red hair. She is writing in a notebook and looks up at the Eagle Tower again and again.",
          talk:() => {
            if(F("c1_nia_read")){ npc("nia", F("c1_open") ? "<i>\"The door is open! Go up – I'll wait here and keep watch.\"</i>" : "<i>\"Go and talk to Mr Pritchard! If anybody can convince him, it's you.\"</i>"); return; }
            setF("c1_nia");
            npc("nia", "<i>\"Hi! You're not from here, are you? I'm Nia. My mum works in the ticket office.\"</i>");
            later(() => { npc("nia", "<i>\"Can I tell you something strange? I wrote about it on my blog. Here, read it!\"</i>");
              later(() => runTasks("📖 Reading · Nia's Blog", [Object.assign({kind:"reading", who:"nia"}, NIA_BLOG)], () => {
                setF("c1_nia_read");
                npc("nia", "<i>\"So … do you believe me? If you can get the key from Mr Pritchard, we'll find out what the man hid!\"</i>");
                later(() => cadi("Wuff! Rede noch einmal mit dem Wächter – überzeuge ihn mit einem If-Satz!"), 900);
              }), 900); }, 800);
          }},
      },
      exits:{
        tower:{n:["tower", "eagle tower", "up", "stairs", "upstairs"], dir:"up", cond:() => F("c1_open") || "The door to the Eagle Tower is locked. Mr Pritchard has the keys.", to:"tower"},
        gate:{n:["gate", "outside", "out", "king's gate"], dir:"out", to:"gate"},
      },
      hint:() => !F("c1_nia_read") ? ["Wer könnte etwas über den Turm wissen?", "Das Mädchen auf der Bank schreibt etwas. Sprich mit ihr: <b>talk to</b> …", "talk to girl"]
        : !F("c1_open") ? ["Der Turm ist zu. Wer hat die Schlüssel?", "Überzeuge den Wächter: <b>talk to</b> …", "talk to guard"]
        : ["Die Tür ist offen!", "Geh hoch auf den Turm: <b>go to</b> …", "go to tower"],
    },
    tower:{name:"Top of the Eagle Tower", img:"h04-caernarfon-turm",
      desc:() => `You are at the top of the Eagle Tower. The wind is very strong! You can see the slate roofs of the town, the [[Menai Strait|strait]] and the mountains of Snowdonia. ${F("c1_box") ? "Between two stones there is a small gap." : "Between two old [[stones]] of the battlements, something is shining."}${F("c1_box") && !F("c1_boxopen") ? " The [[metal box]] is in your hands." : ""}`,
      objs:{
        strait:{n:["menai strait", "strait", "water", "view", "town", "roofs", "mountains"], look:"The Menai Strait is the water between Wales and the island of Anglesey. Far away you can see a long bridge with iron chains."},
        stones:{n:["stones", "stone", "battlements", "something", "shiny thing", "gap", "wall"], look:() => F("c1_box") ? "Just old stones now." : "Something metal is shining between two stones.",
          search:() => findBox(), take:() => findBox(), push:() => findBox()},
        box:{n:["metal box", "box", "lock", "code lock"], hidden:() => !F("c1_box") || F("c1_boxopen"),
          look:"A small metal box with a code lock. On the lid there is a red dragon and the words <i>MISSION POSSIBLE OR MISSION VERY UNLIKELY?</i> There are five little screens with sentences.",
          open:() => openBox(), use:() => openBox(), push:() => openBox(), read:() => openBox(), take:"It's already in your hands. Try <b>open box</b>."},
      },
      exits:{down:{n:["down", "courtyard", "stairs", "downstairs"], dir:"down", to:"courtyard"}},
      hint:() => !F("c1_box") ? ["Zwischen den Steinen glänzt etwas.", "Durchsuche die Steine: <b>search</b> …", "search stones"]
        : !F("c1_boxopen") ? ["Die Metallbox hat ein Code-Schloss.", "Öffne die Box: <b>open</b> …", "open box"]
        : ["In der Box war eine rote Karte.", "Lies die Karte: <b>read</b> …", "read card"],
    },
  },
});

function readBriefing(){
  runTasks("📱 Message from Control", [
    {kind:"note", label:"TOP SECRET", title:"For Agent P. only", text:`<p>Last week somebody sent strange messages to the Snowdonia Mountain Office. The sender calls himself <b>RED DRAGON</b>. His last message said: <i>"If the tourists don't leave my mountain, I will close it on Saturday – for ever!"</i></p><p>Your class trip is the perfect cover. Nobody will suspect a twelve-year-old student. Red Dragon was seen at <b>Caernarfon Castle</b> last weekend, and your class visits the castle today.</p><p>Find out what he is planning. After each mission, send me a report – in good English, please!</p><p>– Control</p><p><i>P.S. Cadi is in the corner. Wake her up. She will help you.</i></p>`},
    {kind:"mc", de:"Hast du alles verstanden?", items:[
      {q:"What will Red Dragon do if the tourists don't leave?", o:["He will close the mountain on Saturday.", "He will build a new castle.", "He will visit the hostel."], a:0, sk:"R1", why:"„If the tourists don't leave my mountain, I will close it on Saturday.“"},
      {q:"Why is the class trip \"the perfect cover\" for Paul?", o:["Because nobody thinks a student is a secret agent.", "Because the bus is very fast.", "Because Paul likes castles."], a:0, sk:"R2", why:"„Nobody will suspect a twelve-year-old student.“ – cover = Tarnung."},
    ]},
  ], () => { if(!F("c1_brief")){ setF("c1_brief"); addPts(5); good("✓ Briefing gelesen."); if(!F("c1_cadi")) later(() => sys("Und jetzt: Weck Cadi auf! (<b>wake up Cadi</b>)"), 600); } });
}
function wakeCadi(){
  if(F("c1_cadi")){ cadi("Woof! I'm ready, Agent P.!"); return; }
  setF("c1_cadi"); addPts(5);
  say("You press the button on Cadi's collar. Her eyes start to glow.");
  later(() => cadi("Woof! Systems online! Hello, Agent P. I'm Cadi, your robot assistant. If you get stuck, type <b>help</b> and I'll give you a tip."), 700);
}
function findBox(){
  if(F("c1_box")){ say("There's nothing else between the stones."); return; }
  setF("c1_box"); sfx("item"); addPts(5);
  say("You put your hand between the stones and pull out a small <b>metal box</b>! It has a strange code lock.");
}
function openBox(){
  runTasks("🔐 Red Dragon's Lock", [{kind:"type", code:true,
    de:"Das Schloss zeigt 5 Sätze. Bei jedem musst du entscheiden: <b>Typ 1</b> (kann wirklich passieren) oder <b>Typ 2</b> (nur ausgedacht)? Jede Antwort ist eine Ziffer des Codes.",
    items:["g11", "h01", "g07", "h06", "g14"]}],
    r => { setF("c1_boxopen"); sfx("item"); say("<b>Click!</b> The box opens. Inside there is a red card."); giveItem("card"); later(() => cadi("Lies die Karte! (<b>read card</b>)"), 700); });
}
