/* ================================================================
   Kapitel 4 · Beddgelert und Dinas Emrys (gemischt, Legende, ganzer Bericht)
   ================================================================ */
const LEGEND = {
  id:"legend", label:"Reading · A Welsh legend", title:"The Legend of Dinas Emrys",
  text:`<p>Long ago, a king called Vortigern wanted to build a strong castle on a hill near Beddgelert. Every day his workers built the walls, and every night the walls fell down again. Nobody knew why.</p>
<p>The king's wise men said, "If you find a very special boy and bring him here, the walls will stand." So the king's soldiers looked everywhere, and at last they found a boy called Emrys. But Emrys was not afraid. "Your wise men are wrong," he said. "If you dig under the hill, you will find a pool. And in the pool two dragons are sleeping – a red one and a white one. When they wake up, they fight, and the hill shakes."</p>
<p>The king's workers dug under the hill, and they found the pool – just as the boy said. The two dragons woke up and started to fight. The white dragon was strong, but the red dragon never gave up. At last the red dragon won, and the white dragon flew away.</p>
<p>Emrys explained: "The red dragon is the people of Wales. The white dragon is their enemy. One day the red dragon will win."</p>
<p>The king let the boy go, and later Emrys became a famous wizard. Some people say his real name was Merlin. And since that day, the red dragon has been the symbol of Wales – you can see it on the Welsh flag today.</p>`,
  qs:[
    {lv:1, q:"What happened to the walls every night?", o:["They fell down.", "They turned red.", "They grew taller."], a:0, why:"„every night the walls fell down again“."},
    {lv:1, q:"What was under the hill?", o:["A pool with two dragons.", "A box of gold.", "A secret road."], a:0, why:"„you will find a pool. And in the pool two dragons are sleeping“."},
    {lv:2, q:"Why did the hill shake?", o:["The dragons fought when they woke up.", "The workers were too loud.", "There was a big storm."], a:0, why:"„When they wake up, they fight, and the hill shakes.“"},
    {lv:2, q:"Why is there a red dragon on the Welsh flag?", o:["It has been the symbol of Wales since the legend.", "Red was the king's favourite colour.", "Real dragons live in Wales."], a:0, why:"„since that day, the red dragon has been the symbol of Wales“."},
    {lv:3, q:"\"But Emrys was not afraid.\" What does this tell us about him?", o:["He was brave and sure that he was right.", "He didn't understand the danger.", "He liked the soldiers."], a:0, why:"Er widerspricht sogar den weisen Männern des Königs – er ist mutig und sich seiner Sache sicher."},
    {lv:3, q:"What does the fight of the two dragons mean in the legend?", o:["Wales will win against its enemy one day.", "Dragons are dangerous animals.", "Kings should not build castles."], a:0, why:"Emrys erklärt es: Der rote Drache steht für Wales, der weiße für den Feind. „One day the red dragon will win.“"},
  ],
  open:[{q:"Why do you think the villain calls himself \"Red Dragon\"?", keys:[["symbol", "wales", "flag", "welsh"], ["win", "fight", "enemy", "strong", "never gave up"], ["mountain", "snowdon", "tourists", "visitors", "protect"]], need:2,
    clue:"Wofür steht der rote Drache? Gegen wen kämpft er? Wer ist für den Schurken der „Feind“?", start:"I think he calls himself Red Dragon because ",
    model:"I think he calls himself Red Dragon because the red dragon is the symbol of Wales and it wins against the enemy in the legend. He thinks the tourists are the enemy of the mountain. So he wants to fight them like the red dragon."}],
};
const NOTEBOOK = {label:"Dr Evans' notebook", title:"A page from a notebook",
  text:`<p><b>Mon:</b> Light test OK. Three lamps. People in Llanberis are worried – good!</p><p><b>Wed:</b> Met a boy with a dog on the Watkin Path. Did he hear me on the phone? If he tells anybody, I will have a problem.</p><p><b>Thu:</b> Tea in Conwy. Asked J. about storm machines – too many questions? Careful!</p><p><b>Fri:</b> Carry the case to the summit. <b>Saturday, 6 am: switch on.</b> If the storm is loud enough, they will close the mountain for months. Then Dinas Emrys will be mine – no tourists, no rubbish. Only the dragons and me.</p>`};

CH.push({
  id:4, endFlag:"c4_plan", finish:() => c4End(), needs:["torch", "drone", "rope"], short:"4 · Beddgelert", title:"Chapter 4 · The Dragons' Cave", place:"Beddgelert", img:"h09-beddgelert", start:"village",
  intro:[
    ["control", "Agent P., today is Friday. Your class visits the village of <b>Beddgelert</b> and the hill of <b>Dinas Emrys</b>."],
    ["control", "Dr Huw Evans works there. Talk to him – but don't tell him who you are. If he is Red Dragon, he must not know that we are watching him."],
    ["cadi", "Woof! Und vergiss die Nachtlampe von Mrs Jones nicht. Höhlen sind dunkel!"],
  ],
  rooms:{
    village:{name:"Beddgelert", img:"h09-beddgelert",
      desc:() => `You are in the village of Beddgelert. Grey stone houses stand next to a clear river, and an old stone [[bridge]] crosses the water. Your class is having hot chocolate in the [[café]]. A wooden [[sign]] points to a path into the woods.`,
      objs:{
        bridge:{n:["bridge", "river", "water", "houses"], look:"The old stone bridge has two arches. The river is so clear that you can see the stones at the bottom."},
        sign:{n:["sign", "wooden sign", "signpost"], read:() => say(`<div class="note">➜ <b>Dinas Emrys</b> · 2 km<br><i>Please stay on the path. If you climb on the old walls, you will damage them.</i></div>`)},
      },
      exits:{cafe:{n:["café", "cafe", "coffee shop"], to:"cafe"}, path:{n:["path", "woods", "dinas emrys", "hill", "forest"], cond:() => F("c4_notebook") || "Mrs Baker calls: <i>\"Paul! We're all in the café. Come in first!\"</i>", to:"path"}},
      hint:() => !F("c4_notebook") ? ["Die Klasse ist im Café – und vielleicht auch Dr Evans.", "Geh ins Café: <b>go to</b> …", "go to café"] : ["Das Notizbuch nannte Dinas Emrys. Folge dem Weg!", "Geh auf den Weg: <b>go to</b> …", "go to path"],
    },
    cafe:{name:"Café in Beddgelert", img:"h09-beddgelert",
      desc:() => `The little café is warm and cosy. ${F("c4_away") ? "Dr Evans' chair is empty – but his dusty [[notebook]] is still on the table!" : "At a table by the window sits a man with glasses, dusty boots and a big map: [[Dr Evans]]."} [[Mrs Baker]] and the class are drinking hot chocolate.`,
      objs:{
        evans:{n:["dr evans", "evans", "man", "archaeologist", "doctor"], person:true, dname:"Dr Evans", hidden:() => F("c4_away"),
          look:"A man with glasses, short black hair and very dusty boots. He looks tired and a little nervous.",
          talk:() => {
            if(F("c4_legend")) return;
            npc("evans", "<i>\"Oh! Hello. A school class, how … nice. You're interested in Dinas Emrys? Then sit down. I'll tell you the old story.\"</i>");
            later(() => runTasks("📖 Reading · The Legend", [Object.assign({kind:"reading", who:"evans", say:"<i>\"Read this – I wrote it for the visitors' centre.\"</i>"}, LEGEND)], () => {
              setF("c4_legend"); addPts(5);
              npc("evans", "<i>\"Beautiful, isn't it? If people respected these old places, I would be a happy man …\"</i>");
              later(() => { say("Suddenly Dr Evans' phone rings. He looks at it, turns pale and says: <i>\"Excuse me. I have to take this.\"</i> He hurries outside – and leaves his <b>notebook</b> on the table!"); setF("c4_away"); }, 1400);
              later(() => cadi("Wuff! Jetzt oder nie: Lies das Notizbuch! (<b>read notebook</b>)"), 2600);
            }), 1100);
          }},
        notebook:{n:["notebook", "dusty notebook", "book", "notes"], hidden:() => !F("c4_away"), look:"A dusty notebook with dates and notes.",
          read:() => runTasks("🕵️ The Notebook", [
            Object.assign({kind:"note", de:"Lies schnell, bevor Dr Evans zurückkommt! Zwischen den Zeilen steckt viel."}, NOTEBOOK),
            {kind:"mc", de:"Was steht zwischen den Zeilen?", items:[
              {q:"Who is <i>the boy with a dog</i> on the Watkin Path?", o:["Owen, the boy who wrote the letter.", "Leo from Paul's class.", "Bryn's grandson."], a:0, sk:"R3", why:"Owen ging mit seinem Hund Mot am Watkin Path spazieren und hörte den Mann telefonieren."},
              {q:"<i>\"People in Llanberis are worried – good!\"</i> What does this show?", o:["He wants people to be scared.", "He feels sorry for the people.", "He wants to help the people."], a:0, sk:"R3", why:"„good!“ – er freut sich, dass die Leute Angst haben. Genau das will er."},
              {q:"Who is <i>J.</i> in Thursday's note?", o:["Mrs Jones in Conwy.", "Jana from Paul's class.", "A waiter."], a:0, sk:"R3", why:"Mrs Jones erzählte, dass Dr Evans sie nach Sturmmaschinen gefragt hat."},
              {q:"What will happen <b>if</b> the storm is loud enough?", o:["They will close the mountain for months.", "Dr Evans will go home.", "The tourists will come back."], a:0, sk:"R1", why:"„If the storm is loud enough, they will close the mountain for months.“"},
            ]},
          ], () => { if(!F("c4_notebook")){ setF("c4_notebook"); addPts(10); giveItem("photo", true);
              say("Cadi's eyes flash: <b>click!</b> She has taken a photo of the page. Just in time – Dr Evans is coming back!");
              later(() => npc("evans", "<i>\"Sorry about that. Well, I must go to work now. Enjoy your trip.\"</i> He takes his notebook and leaves quickly."), 1400);
              later(() => cadi("Wuff! Er will morgen um 6 Uhr die Maschine anschalten. Schnell nach Dinas Emrys!"), 2700); } }),
          take:"Better not – he will notice. Just read it!"},
        baker:{n:["mrs baker", "baker", "teacher", "class"], person:true, dname:"Mrs Baker", talk:() => npc("baker", "<i>\"After the break we'll walk up to Dinas Emrys. If you are faster than us, wait at the old walls!\"</i>")},
      },
      exits:{village:{n:["village", "out", "outside", "bridge", "back"], to:"village"}},
      hint:() => !F("c4_legend") ? ["Am Fenster sitzt Dr Evans.", "Sprich mit ihm: <b>talk to</b> …", "talk to Dr Evans"]
        : !F("c4_notebook") ? ["Dr Evans hat sein Notizbuch liegen lassen!", "Lies es: <b>read</b> …", "read notebook"]
        : ["Jetzt schnell nach Dinas Emrys!", "Geh raus ins Dorf: <b>go to</b> …", "go to village"],
    },
    path:{name:"The Path to Dinas Emrys", img:"h10-dinas-emrys",
      desc:() => `A narrow path leads up through the woods to the hill of Dinas Emrys. Behind old trees there is a dark [[cave]] entrance. ${F("c4_light") ? "Your night torch shines into the cave." : "It's completely dark inside."}`,
      objs:{
        cave:{n:["cave", "entrance", "dark cave", "hole"], look:() => F("c4_light") ? "With the night torch you can see a tunnel going down into the hill." : "It's pitch black. You can't see anything. You need light.",
          with:{torch:() => lightUp()}},
      },
      exits:{cave:{n:["cave", "in", "inside", "tunnel", "down"], dir:"in", cond:() => F("c4_light") || "It's too dark! You need some light.", to:"cave"},
        village:{n:["village", "back", "beddgelert"], to:"village"}},
      hint:() => !F("c4_light") ? ["In der Höhle ist es stockdunkel. Was hat dir Mrs Jones gegeben?", "Benutze die Nachtlampe: <b>use</b> …", "use torch"] : ["Jetzt siehst du etwas!", "Geh in die Höhle: <b>go to</b> …", "go to cave"],
    },
    cave:{name:"The Dragons' Cave", img:"h10-dinas-emrys",
      desc:() => `You are in a hidden cave under Dinas Emrys. A dark [[pool]] reflects your light. On the wall there are two big [[carvings]]: a red dragon and a white dragon. Between them, a metal [[panel]] with a red light is blinking.${F("c4_panel") && !has("plan") ? " The panel is open. Inside there is a rolled-up [[blueprint]]." : ""}`,
      objs:{
        pool:{n:["pool", "water", "lake"], look:"The water is black and very still. Two dragons sleeping in there? You don't really believe it … but you step back anyway."},
        carvings:{n:["carvings", "dragons", "carving", "red dragon", "white dragon", "wall"], look:"Two dragons, carved into the stone a long time ago. Under them, someone has scratched new words: <i>If the red dragon wakes up, the mountain will shake.</i>",
          read:() => say("<i>If the red dragon wakes up, the mountain will shake.</i> – a Type 1 sentence. Red Dragon really thinks it will happen!")},
        panel:{n:["panel", "metal panel", "red light", "light", "keypad"], look:"A modern metal panel with a screen – in a 1,500-year-old cave! The screen says: <i>Prove that you know both types.</i>",
          use:() => openPanel(), open:() => openPanel(), push:() => openPanel(), read:() => openPanel()},
        blueprint:{n:["blueprint", "plan", "paper", "drawing"], hidden:() => !F("c4_panel") || has("plan"), look:"A rolled-up blueprint.",
          take:() => { say("You take the blueprint."); giveItem("plan"); later(() => cadi("Lies den Bauplan! (<b>read blueprint</b>)"), 700); }, read:() => { giveItem("plan", true); ITEMS.plan.read(); }},
      },
      exits:{out:{n:["out", "outside", "path", "back", "up"], dir:"out", to:"path"}},
      hint:() => !F("c4_panel") ? ["Zwischen den Drachen blinkt ein Metallkasten.", "Benutze das Panel: <b>use</b> …", "use panel"]
        : !has("plan") ? ["Im Panel liegt ein Bauplan.", "Nimm ihn: <b>take</b> …", "take blueprint"]
        : ["Was steht auf dem Bauplan?", "Lies ihn: <b>read</b> …", "read blueprint"],
    },
  },
});
ITEMS.torch.use = () => { if(G.ch && G.ch.id === 4 && G.room === "path") lightUp(); else say("You switch on the night torch. Everything looks purple. Cool – but not useful here."); };
ITEMS.plan.read = () => {
  say(`<div class="note">📐 <b>STORM MACHINE "Y DDRAIG"</b><br>Antenna – 12 metres · 3 red lamps · siren · fog machine<br>Start: <b>Saturday 6:00</b> · Summit of Snowdon<br>⚠️ <i>If this red cable is cut, the machine will stop.</i></div>`);
  if(!F("c4_plan")){ setF("c4_plan"); askEnd(1300); }
};
ITEMS.photo.read = () => say(`<div class="note">${NOTEBOOK.text}</div>`);
function lightUp(){ if(F("c4_light")){ say("The torch is already on."); return; } setF("c4_light"); sfx("beep"); addPts(5); say("You switch on Mrs Jones' night torch. Suddenly you can see everything in purple light – a tunnel goes down into the hill!"); }
function openPanel(){
  if(F("c4_panel")){ say("The panel is already open."); return; }
  runTasks("🐉 The Dragons' Panel", [
    {kind:"gaps", de:"Wie auf dem Mixed-Blatt deiner Lehrerin: <b>Erst den Hinweis lesen</b>, Typ wählen, dann beide Verbformen schreiben.", items:["g13", "h22", "g15", "h21", "g23", "h09"]},
    {kind:"order", de:"Das Panel will noch zwei Fragen hören. Bring die Wörter in die richtige Reihenfolge.", items:[ORDER_LIST[1], ORDER_LIST[7]]},
  ], () => { setF("c4_panel"); sfx("item"); addPts(10); say("<b>Hisss …</b> The panel slides open. Inside there is a rolled-up <b>blueprint</b>!"); });
}
function c4End(){
  npc("control", "A storm machine on the summit of Snowdon – tomorrow at six in the morning! Agent P., your class climbs Snowdon tomorrow. That's our chance.");
  later(() => npc("control", "Tonight, put your whole report together. If I show it to the police tomorrow, they will believe us. It must be perfect!"), 1400);
  later(() => runTasks("📝 Der ganze Einsatzbericht", [
    REPORT_DEFS[4],
    fullReportDef(),
  ], () => endChapter(4), {closable:false}), 2800);
}
REPORT_DEFS[4] = {kind:"write", id:"report4", saveAs:"rep4", label:"Mission Report · Part 4", title:"Einsatzbericht 4: Beddgelert", wkind:"report", pts:30,
  prompt:"Write the <b>fourth paragraph</b>: What happened in Beddgelert and in the cave? Topic sentence, <b>at least 4 details</b>, simple past, linking words.",
  de:"Diesmal schreibst du ganz allein. Denk an: Topic Sentence → Café → Legende → Notizbuch → Höhle → Bauplan.",
  checklist:["Topic Sentence", "4+ Details", "Simple Past", "3 Linking Words"],
  fields:[{key:"topic", label:"1. Topic Sentence", rows:2, ph:"On Friday I finally found Red Dragon's plan."}, {key:"details", label:"2. Details (mindestens 4 Sätze)", rows:7}],
  topicFields:["topic"], joinWith:" ",
  analyze:{minSent:5, minLink:3, keys:[{w:["beddgelert", "dinas emrys", "cave"], label:"Orte genannt"}, {w:["evans", "notebook", "legend", "blueprint", "plan", "machine", "panel"], label:"Wichtige Ereignisse (notebook, cave, blueprint …)"}]},
  words:REPORT_WORDS.concat(["On Friday", "in Beddgelert", "Dr Evans told us", "an old legend", "his notebook", "a storm machine", "a hidden cave", "a blueprint"]),
  model:"On Friday I finally found out what Red Dragon is planning. In a café in Beddgelert, Dr Evans told our class the legend of Dinas Emrys. Suddenly his phone rang and he left his notebook on the table. I read it quickly and Cadi took a photo. After that, I walked up to Dinas Emrys and found a hidden cave. Inside, I opened a metal panel and found the blueprint of a storm machine. Red Dragon wants to switch it on at six o'clock on Saturday morning!"};
function fullReportDef(){
  const p = k => (S.flags[k] || []).filter(Boolean).join(" ");
  return {kind:"write", id:"report-full", label:"Blog report · Final version", title:"Der ganze Bericht (Klassenblog-Format)", wkind:"fullreport", pts:40,
    prompt:"Here is your whole mission report – four paragraphs from four days. Now make it perfect: give it a <b>title</b>, check every <b>topic sentence</b>, change every verb into the <b>simple past</b> and add <b>linking words</b> where it sounds too short.",
    de:"Genau so ein Bericht kommt in der Klassenarbeit: <b>Titel, mindestens 4 Absätze, jeder mit Topic Sentence, Simple Past, gute Details.</b> Überarbeite deine Absätze – sie sind schon eingetragen.",
    checklist:["Titel", "4 Absätze", "Topic Sentences", "Simple Past", "Linking Words"],
    fields:[{key:"title", label:"Title", rows:1, value:"", ph:"My secret week in North Wales"},
      {key:"p1", label:"Paragraph 1 · Caernarfon", rows:5, value:p("rep1")}, {key:"p2", label:"Paragraph 2 · Anglesey", rows:5, value:p("rep2")},
      {key:"p3", label:"Paragraph 3 · Conwy", rows:5, value:p("rep3")}, {key:"p4", label:"Paragraph 4 · Beddgelert", rows:5, value:p("rep4")}],
    joinWith:"\n\n", paragraphs:4, topicEach:true,
    analyze:{minSent:12, minLink:5},
    model:"<b>My Secret Week in North Wales</b>\n\nOn Monday our class visited Caernarfon Castle, and my secret mission started. …\n\nOn Tuesday I made an exciting discovery on the island of Anglesey. …\n\nOn Wednesday I found out a lot in the old town of Conwy. …\n\nOn Friday I finally found out what Red Dragon is planning. …\n\n<i>(Vergleiche mit den Mustertexten der einzelnen Tage im Elternbereich.)</i>"};
}
