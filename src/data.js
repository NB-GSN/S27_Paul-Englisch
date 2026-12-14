/* ================================================================
   Figuren, Gegenstände, Aufgabenbank (If-Sätze, Fragen, Topic Sentences)
   ================================================================ */
const CAST = {
  paul:{name:"Agent P.", col:"#7fd4ff", img:"p01-agent-p-neutral"},
  paulwin:{name:"Agent P.", col:"#7fd4ff", img:"p01-agent-p-siegesfroh"},
  control:{name:"Control", col:"#b9c7ff", img:"p02-control"},
  cadi:{name:"Cadi", col:"#ffb45e", img:"p03-cadi"},
  nia:{name:"Nia", col:"#8fe08f", img:"p04-nia"},
  pritchard:{name:"Mr Pritchard", col:"#9fb8ff", img:"p05-pritchard"},
  bryn:{name:"Bryn", col:"#ffd75e", img:"p06-bryn"},
  jones:{name:"Mrs Jones", col:"#e0b3ff", img:"p07-jones"},
  evans:{name:"Dr Evans", col:"#d9c38f", img:"p08-evans"},
  baker:{name:"Mrs Baker", col:"#ff9a8a", img:"p09-baker"},
  rd:{name:"Red Dragon", col:"#ff5a5a", img:"p10-red-dragon"},
  leo:{name:"Leo", col:"#a5f0e0"},
  jana:{name:"Jana", col:"#ffc0e0"},
  waiter:{name:"Waiter", col:"#cfcfcf"},
  sys:{name:"Hinweis", col:"#ffd36b"},
};

// Gegenstände im Rucksack
const ITEMS_DEF = {
  backpack:{name:"backpack", n:["backpack", "rucksack", "bag"], ico:"bag", look:"Your blue backpack. Inside: a notebook, a pen and a water bottle."},
  ticket:{name:"ticket", n:["ticket", "tickets"], ico:"ticket", look:"A ticket for Caernarfon Castle. <i>Adult £14 · Child £9</i>."},
  card:{name:"red card", n:["red card", "card", "riddle"], ico:"card", look:"Red Dragon's card. It says: <i>\"If you want to find me, follow the iron chains that cross the water.\"</i>"},
  sticker:{name:"sticker", n:["sticker", "red sticker"], ico:"card", look:"A small red dragon sticker with numbers on it: <b>53.13 N, 4.41 W</b>."},
  bottle:{name:"bottle", n:["bottle", "message", "letter"], ico:"bottle", look:"An old green glass bottle with a letter inside."},
  receipt:{name:"receipt", n:["receipt", "bill"], ico:"card", look:"A café receipt: <i>Quay Café, Conwy · 1 tea, 1 Welsh cake · Thursday 4:15 pm</i>."},
  torch:{name:"night torch", n:["night torch", "torch", "flashlight", "lamp"], ico:"torch", look:"Mrs Jones' night torch. It can see in the dark."},
  drone:{name:"drone", n:["drone", "mini drone"], ico:"drone", look:"A tiny camera drone from Mrs Jones. It fits in your hand."},
  rope:{name:"rope launcher", n:["rope launcher", "rope", "launcher", "grappling hook"], ico:"rope", look:"A rope launcher. It shoots a rope with a hook up to 30 metres."},
  plan:{name:"blueprint", n:["blueprint", "plan", "drawing"], ico:"card", look:"Red Dragon's blueprint of a storm machine. A red cable is marked: <i>\"If this cable is cut, the machine will stop.\"</i>"},
  tablet:{name:"agent tablet", n:["tablet", "agent tablet", "screen", "ipad", "computer"], ico:"tablet", look:"Your agent tablet. It has a map, a camera and a direct line to Control.",
    use:() => G.ch && G.ch.tablet ? G.ch.tablet() : openMapSheet(), read:() => G.ch && G.ch.tablet ? G.ch.tablet() : openMapSheet(), open:() => G.ch && G.ch.tablet ? G.ch.tablet() : openMapSheet()},
  photo:{name:"notebook photo", n:["photo", "notebook photo", "picture"], ico:"card", look:"Your photo of Dr Evans' notebook page."},
};
Object.assign(ITEMS, ITEMS_DEF);

/* ---------- If-Sätze: Typ 1 (g) und Typ 2 (h) ---------- */
// c = Hinweis (Situation), s = Satz mit Lücken {if:verb/person} {main:verb}, Person: 1s, 2, 3s, pl (Standard)
const GRAM_LIST = [
  {id:"g01", t:1, c:"Tomorrow the class visits Caernarfon Castle. Nia plans to take her camera.", s:"If Nia {if:bring/3s} her camera, she {main:take} lots of photos."},
  {id:"g02", t:1, c:"The weather report says it might rain on Saturday.", s:"If it {if:rain/3s} on Saturday, we {main:stay} in the hostel."},
  {id:"g03", t:1, c:"Cadi's battery is low. Paul might forget to charge it tonight.", s:"If Paul {if:not charge/3s} Cadi tonight, she {main:not work} tomorrow."},
  {id:"g04", t:1, c:"Mrs Baker is checking the bus times. The class might be late.", s:"If we {if:miss} the bus, we {main:not get} to the castle on time."},
  {id:"g05", t:1, c:"Mr Pritchard has the key. Maybe he opens the tower today.", s:"If the guard {if:open/3s} the door, we {main:climb} the Eagle Tower."},
  {id:"g06", t:1, c:"The class is going to the beach tomorrow. They might find something exciting.", s:"If we {if:find} a message in a bottle, we {main:read} it."},
  {id:"g07", t:1, c:"Bryn checks the sea every morning. The wind may be too strong today.", s:"If the wind {if:be/3s} too strong, Bryn {main:not take} us to the island."},
  {id:"g08", t:1, c:"Jana is packing for tomorrow's hike. Rain is possible.", s:"If Jana {if:not pack/3s} a raincoat, she {main:get} wet."},
  {id:"g09", t:1, c:"Leo wants to catch the early bus tomorrow morning.", s:"If he {if:not get/3s} up early, he {main:miss} the bus."},
  {id:"g10", t:1, c:"Control is waiting for your report tonight.", s:"If you {if:send/2} the report tonight, Control {main:read} it at once."},
  {id:"g11", t:1, c:"The sky might be clear when we reach the summit.", s:"If the sky {if:be/3s} clear, we {main:see} the sea from the top."},
  {id:"g12", t:1, c:"Nia knows the town very well. You might get lost.", s:"If you {if:get/2} lost, Nia {main:help} you."},
  {id:"g13", t:1, c:"Mrs Jones is working on a new drone. It may be ready today.", s:"If the drone {if:work/3s}, Paul {main:use} it on Snowdon."},
  {id:"g14", t:1, c:"Red Dragon is planning something for Saturday. We can still stop him.", s:"If we {if:not stop} Red Dragon, he {main:close} the mountain."},
  {id:"g15", t:1, c:"Paul is going to the café. He might see Dr Evans there.", s:"If Paul {if:see/3s} Dr Evans, he {main:ask} him about the cave."},
  {id:"g16", t:1, c:"The class is making sandwiches for tomorrow. They may forget the food.", s:"If they {if:forget} their sandwiches, they {main:not have} anything for lunch."},
  {id:"g17", t:1, c:"Cadi needs electricity. There might be a socket in the café.", s:"If I {if:find/1s} a socket, I {main:charge} Cadi."},
  {id:"g18", t:1, c:"The lighthouse door has a code lock. Paul has found the code.", s:"If Paul {if:type/3s} the right code, the door {main:open}."},
  {id:"g19", t:1, c:"It's getting dark, and the class is still walking.", s:"If we {if:not hurry}, it {main:be} dark before we get back."},
  {id:"g20", t:1, c:"Mrs Baker wants everybody to walk with a partner today.", s:"If you {if:walk/2} with a partner, you {main:not get} lost."},
  {id:"g21", t:1, c:"Paul and Nia may find the key today.", s:"If Paul and Nia {if:find} the key, they {main:open} the box."},
  {id:"g22", t:1, c:"Bryn says a boat trip is possible today.", s:"If the sea {if:be/3s} calm, we {main:go} by boat."},
  {id:"g23", t:1, c:"Dr Evans might come to the café this afternoon.", s:"If he {if:come/3s} to the café, I {main:talk} to him."},
  {id:"g24", t:1, c:"Mrs Baker is planning a quiz for tonight.", s:"If I {if:not learn/1s} the words, I {main:not win} the quiz."},
  {id:"h01", t:2, c:"Paul cannot fly. Imagine he had wings!", s:"If Paul {if:have/3s} wings, he {main:fly} to the top of Snowdon."},
  {id:"h02", t:2, c:"You don't speak Welsh. Imagine you could speak it perfectly.", s:"If you {if:speak/2} Welsh, you {main:understand} the old songs."},
  {id:"h03", t:2, c:"Cadi is a robot dog. She can't really talk to sheep.", s:"If Cadi {if:understand/3s} sheep, she {main:ask} them about Red Dragon."},
  {id:"h04", t:2, c:"Paul isn't a millionaire. Imagine he had millions of pounds.", s:"If Paul {if:be/3s} a millionaire, he {main:buy} a castle in Wales."},
  {id:"h05", t:2, c:"Mrs Jones doesn't have a time machine.", s:"If Mrs Jones {if:have/3s} a time machine, she {main:visit} the Middle Ages."},
  {id:"h06", t:2, c:"You are not invisible. Imagine you had that superpower!", s:"If you {if:be/2} invisible, Red Dragon {main:not see} you."},
  {id:"h07", t:2, c:"The bottle is made of glass, not magic. Imagine it could speak.", s:"If the bottle {if:can/3s} talk, it {main:tell} us its story."},
  {id:"h08", t:2, c:"Leo is not a famous singer. Imagine he were a superstar.", s:"If Leo {if:be/3s} a famous singer, he {main:give} a concert on Snowdon."},
  {id:"h09", t:2, c:"We don't have a submarine. It's only a dream.", s:"If we {if:own} a submarine, we {main:look} for treasure under the sea."},
  {id:"h10", t:2, c:"Paul's backpack is light. Imagine it weighed 100 kilos!", s:"If his backpack {if:weigh/3s} 100 kilos, he {main:not carry} it."},
  {id:"h11", t:2, c:"We can't stop time. Imagine we had that power.", s:"If we {if:not have} to worry about time, we {main:stay} on the beach all day."},
  {id:"h12", t:2, c:"Nia doesn't live in a castle. Imagine she lived there.", s:"If Nia {if:live/3s} in a castle, she {main:have} a party in the great hall."},
  {id:"h13", t:2, c:"Paul always goes to bed late, so he is always tired. Imagine he didn't.", s:"If you {if:not go/2} to bed so late, you {main:not feel} so tired."},
  {id:"h14", t:2, c:"It rains a lot in Wales. Imagine it never rained.", s:"If it {if:not rain/3s}, the plants {main:not grow}."},
  {id:"h15", t:2, c:"Leo eats too many sweets and is never hungry at dinner. Imagine he didn't.", s:"If Leo {if:not eat/3s} so many sweets, he {main:be} hungry at dinner."},
  {id:"h16", t:2, c:"I am a student, not a police officer. Imagine!", s:"If I {if:be/1s} a police officer, I {main:catch} lots of thieves."},
  {id:"h17", t:2, c:"You are not the head teacher. Imagine you were!", s:"If you {if:be/2} the head teacher, you {main:buy} more tablets."},
  {id:"h18", t:2, c:"Cadi is a small robot, not a dragon.", s:"If Cadi {if:be/3s} a dragon, she {main:fly} over the castle."},
  {id:"h19", t:2, c:"Leo can't swim very well.", s:"If Leo {if:can/3s} swim well, he {main:swim} to the island."},
  {id:"h20", t:2, c:"I don't have a jetpack. It's only a dream.", s:"If I {if:have/1s} a jetpack, I {main:fly} to school every day."},
  {id:"h21", t:2, c:"Red Dragon doesn't know about Agent P. Imagine he knew!", s:"If Red Dragon {if:know/3s} about Agent P., he {main:be} very worried."},
  {id:"h22", t:2, c:"Dr Evans is not honest with us. Imagine he were.", s:"If Dr Evans {if:tell/3s} the truth, we {main:trust} him."},
  {id:"h23", t:2, c:"Paul is not a vet. Imagine he became one.", s:"If Paul {if:become/3s} a vet, he {main:help/could} sick animals."},
  {id:"h24", t:2, c:"Jana doesn't have a horse. Imagine she had one.", s:"If Jana {if:have/3s} a horse, she {main:ride} along the beach."},
];
const GRAM = {}; GRAM_LIST.forEach(x => GRAM[x.id] = x);

/* ---------- Fragen bauen ---------- */
const ORDER_LIST = [
  {w:"what / will / do / we / if / rains / it / ?", a:["What will we do if it rains?", "If it rains, what will we do?"]},
  {w:"would / what / do / you / if / met / a dragon / you / ?", a:["What would you do if you met a dragon?", "If you met a dragon, what would you do?"]},
  {w:"where / will / go / Bryn / if / the wind / is / strong / ?", a:["Where will Bryn go if the wind is strong?", "If the wind is strong, where will Bryn go?"]},
  {w:"how / will / we / get / to the island / if / the boat / doesn't / come / ?", a:["How will we get to the island if the boat doesn't come?", "If the boat doesn't come, how will we get to the island?"]},
  {w:"what / would / buy / you / if / you / were / rich / ?", a:["What would you buy if you were rich?", "If you were rich, what would you buy?"]},
  {w:"will / the guard / open / the door / if / we / ask / him / ?", a:["Will the guard open the door if we ask him?", "If we ask him, will the guard open the door?"]},
  {w:"would / you / help / me / if / I / lost / my map / ?", a:["Would you help me if I lost my map?", "If I lost my map, would you help me?"]},
  {w:"who / will / help / us / if / Cadi / stops / working / ?", a:["Who will help us if Cadi stops working?", "If Cadi stops working, who will help us?"]},
  {w:"where / would / you / live / if / you / could / choose / ?", a:["Where would you live if you could choose?", "If you could choose, where would you live?"]},
  {w:"what / will / Mrs Baker / say / if / we / are / late / ?", a:["What will Mrs Baker say if we are late?", "If we are late, what will Mrs Baker say?"]},
];

/* ---------- Topic Sentences ---------- */
const TOPIC_LIST = [
  {para:"We walked for two hours through a forest and stopped at some waterfalls for lunch. The path was easy and the sun was shining.", o:["The first part of our walk was easy and fun.", "We ate sandwiches.", "Snowdon is 1,085 metres high."], a:0, why:"Der Satz fasst zusammen, worum es im ganzen Absatz geht: der leichte erste Teil der Wanderung."},
  {para:"The path was rocky and steep. Sometimes we had to use our hands like real climbers. Jana was very tired.", o:["Jana likes climbing.", "The second part of the walk was really hard.", "We had lunch at the waterfalls."], a:1, why:"Alle Details (steinig, steil, Hände benutzen, müde) zeigen: Der zweite Teil war schwer."},
  {para:"First we looked at the old towers. Then a guard told us about the history of the castle. At the end we climbed up the Eagle Tower.", o:["The guard had a big bunch of keys.", "Castles are old.", "On Monday our class visited Caernarfon Castle."], a:2, why:"Die Topic Sentence nennt das Thema: der Besuch in Caernarfon Castle. Die anderen Sätze sind zu klein oder zu allgemein."},
  {para:"We found a bottle with a letter in the sand. The letter was from a boy called Owen. He wrote about strange lights on Snowdon.", o:["On Tuesday we made an exciting discovery on the beach.", "Bottles are made of glass.", "Owen is a nice name."], a:0, why:"Der Satz kündigt das Hauptereignis an (die Entdeckung am Strand), die Details erklären es."},
  {para:"We ran down some parts of the path. Our class ate 59 chocolate bars on the way down. We reached the hostel at 6 pm.", o:["Chocolate is good for you.", "The walk back was fun because it was all downhill.", "The hostel was in Llanberis."], a:1, why:"Alle Details gehören zum Rückweg. Die Topic Sentence sagt das in einem Satz."},
  {para:"Mrs Jones showed us a drone, a rope launcher and a torch that can see in the dark. She explained how they work and let us test them.", o:["In the secret lab we got three amazing gadgets.", "Mrs Jones has grey hair.", "Drones can fly."], a:0, why:"Die Topic Sentence sagt die Hauptidee: die drei Gadgets im Labor."},
];
