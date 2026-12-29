// All the words of the campaign: plain data, no rules. Ids match src/data/campaign.js.
// In contracts, {place} and {foe} are replaced. Briefings, `won` and `lost` are lists of paragraphs.

const factions = {
  caldian: {
    name: 'The Caldian Concern',
    motto: 'Blessed are those who pay their debts.',
    pitch: 'The Caldian Concern runs its mines like a church. You can borrow power from your frame’s next turn. Your pilots make monthly payments on what it cost to grow them.',
    intro: [
      'I’m Prentiss Vane, your uncle’s auditor. He left you his debt to the Concern. It’s large enough to give you a rank. Please kneel while I swear you in.',
      'The Leasehold is your base now. We’ll rent you four frames, which are our war machines, and four pilots we grew in ore to drive them. There’s enough ore under your feet to pay off the family debt. Sign where the paper’s worn thin, please.',
    ],
    voice: { name: 'Auditor Prentiss Vane', title: 'Office of Reckoning, Field Division' },
    // Advice for the first battles, one at a time.
    tips: [
      'Walk first, then shoot. Shots use up the reactor, and only the reactor can walk. Autocannons are for hulls and bodies, arc lasers for shields.',
      'An empty weapon can fire once more with Redline. The frame pays for it: it can’t react until your next turn, and then it has only half its reactor.',
      'An Imperion machine has a single shield, the Eye, that covers every side. Bring it down with arc lasers, then use autocannons on the hull.',
      'A fire lane covers one direction. The frame then shoots back only that way, but twice, and harder.',
    ],
    idle: { label: 'Tax on unspent marks', why: 'The Concern taxes marks you don’t spend.' },
    bills: 'Bills', money: 'marks', machine: 'frame', machines: 'frames', pilot: 'proxy', pilots: 'proxies', base: 'The Leasehold', gear: 'Weapons and parts', growth: null, hire: 'Hire', wait: 'Wait one month',
    ranks: ['Leaseholder', 'Tally Clerk', 'Shift Warden', 'Mine Overseer', 'Bailiff', 'Debt Collector', 'Chief Auditor', 'Executor'],
    retired: 'Died of old age.',
    pilotsIntro: 'Proxies are people the Concern grows in ore to pilot your frames. They live two or three years. By law, they belong to the company.',
    ending: {
      won: [
        'The pumps draw the Heart up out of the mine, and the lift bell gives one long ring. For the rest of the shift, nothing moves down there.',
        'At dawn we start burning the Heart. Every family’s debt is paid. I wash your hands in warm water and rub your name out of the book.',
        'I give three short rings at the nursery door. Before I can pull the rope again, every child in every crib takes a breath and sings the long note.',
        'The Concern has opened a new account in your name for the warm water. I’ve paid for the soap myself.',
      ],
      lost: [
        'The Concern has taken back the Leasehold. I have until six to make two lists of what’s left. One is for anything we can sell. The other is for anyone we have to feed.',
        'We’ve found a grandchild to take on the debt. I’ll get a box for the child to stand on for the oath.',
      ],
    },
    recruits: {
      numbered: true,
      first: ['Abel', 'Bettany', 'Corliss', 'Dunstan', 'Edda', 'Fenn', 'Gethin', 'Hester', 'Ivo', 'Jessamy', 'Keziah', 'Lorcan', 'Maud', 'Nye', 'Osric', 'Petra', 'Quill', 'Rufus', 'Sabine', 'Thaddy', 'Una', 'Wilf'],
      jobs: ['Bolt counter, second class', 'Assistant to the assistant smelter', 'Lamp trimmer', 'Queue marshal', 'Conveyor chaplain', 'Tea allocation officer', 'Deputy rust inspector', 'Shaft bell-ringer', 'Form carrier', 'Boot reclaimer', 'Night-soil actuary', 'Rope tester', 'Keeper of the spare fuse', 'Apprentice widow-notifier'],
      sayings: [
        'The Concern owes me nine minutes off.', 'I’ve been waiting for my left boot since May.', 'They promised me a bunk by a window.', 'I’ve asked to keep my surname.', 'They owe me a hot dinner from the day of the flood.', 'They said I could pick my own birthday.',
        'I’d like the dry half of the blanket.', 'Could the lift stop at the infirmary?', 'They owe me overtime for watching the fire.', 'I’d like my folding chair. I’ve got the receipt.', 'They said I could visit the dogs.', 'Can I read clause nine before I swear to it?', 'My letter came back unopened. I’d like my stamp back.', 'Could you fix the time on my death notice?',
      ],
    },
  },

  hive: {
    name: 'The Hiveswarm',
    motto: 'We can feel you digging.',
    pitch: 'We slept in the rock until the miners woke us. What they call ore is our flesh. They burn it for fuel. Now we send our beasts up to stop them. Each time they strike us, our hide grows thicker where the blow fell.',
    intro: [
      'A drill slips off one of our ribs. We feel the bone shake all the way down to the tip. That’s where we’ll grow the first mouth.',
      'By the time we break through the ground, we have seven mouths. We can smell the grease on the drills. We can smell our own flesh burning in the smoke above us.',
    ],
    voice: { name: 'The Low Voice', title: 'The voice of the Hiveswarm' },
    tips: [
      'Beasts are hard to see while they lie dormant. Hide them, and strike when the enemy comes close.',
      'A beast that ends your turn on a wreck eats it. That heals the beast, and enemy wrecks bring you biomass.',
      'An Imperion machine has a single shield, the Eye. Biting an open Eye hurts the beast, so bring it down with spit first.',
      'When a beast dies, the others near it rush at the killer and bite. Dormant beasts stay hidden.',
    ],
    idle: { label: 'Rotted biomass', why: 'Biomass rots when it’s stored for long.' },
    bills: 'Feeding', money: 'biomass', machine: 'beast', machines: 'beasts', pilot: 'rhythm', pilots: 'rhythms', base: 'The Hollow', gear: 'Weapons and mutations', growth: 'growth', hire: 'Take on a rhythm', wait: 'Wait one month',
    ranks: ['First Twitch', 'Murmur', 'Steady Pulse', 'Pounding Heart', 'Shudder', 'Hunger', 'Waking', 'The Whole Body'],
    retired: 'This rhythm grew faint with age. Now we can’t feel it at all.',
    pilotsIntro: 'Rhythms are our memories of what we have felt and heard. Any beast can carry one, and it fights the way we remember.',
    ending: {
      won: [
        'The pumps stop. We feel three quick beats under our ribs. High above us, the children answer with one long note.',
        'Every grain of our flesh wakes up, even in the cold rooms and the ashes. In forty small beds, the children feel us stir and let go of the sheets.',
        'We get up slowly. The sea runs off our back. Whole towns fall into the cracks between the plates of our hide.',
        'We’re still hungry. Beyond the smoke we feel a warm pulse, then another farther off. We follow them.',
      ],
      lost: [
        'We fold our last legs under us. Beside the road, the rain washes a lump of our flesh clean. Now it shines.',
        'We go back to sleep. In the morning the miners will see where to drill.',
      ],
    },
    recruits: {
      numbered: false,
      first: ['Slow', 'Wet', 'Thin', 'Double', 'Broken', 'Patient', 'Sour', 'Old', 'Falling', 'Crooked', 'Hollow', 'Quick', 'Second', 'Loud', 'Blind', 'Cold'],
      last: ['Knock', 'Scrape', 'Drip', 'Gulp', 'March', 'Rattle', 'Hum', 'Limp', 'Tapping', 'Throb', 'Chew', 'Stagger', 'Purr', 'Click', 'Dirt-song', 'Breath'],
      jobs: ['Tak … tak-tak … tak', 'Two low booms, a pause, then a third', 'Three quick scratches', 'A hum that swells and fades', 'Tok, tok, tok, TOK!', 'Two gulps and a long swallow', 'A quick rattle of clicks', 'One beat and a long silence', 'A grunt with every breath', 'Three sharp taps and a dull thud', 'A soft patter like rain', 'Four steps with a hitch on the last'],
      sayings: [
        'We heard loose stones bounce down the cliff.', 'We felt a shell crack under a miner’s heel.', 'We felt the drill catch in our bone and slip.', 'We kept touching a cracked tooth with our tongue.', 'We heard someone breathe against the glass in a cramped room.', 'We heard the pump suck at the mud after the water ran out.',
        'We heard a prayer whispered through a grate in the chapel floor.', 'We felt the broken ends of our bone grind together.', 'We swallowed a clock. It kept ticking inside us.', 'We heard someone blow a tune through a hollow key.', 'We remember how long it took the blast to reach us after the flash.', 'We remember our own heartbeat deep in the rock before the first pick struck.',
      ],
    },
  },

  imperion: {
    name: 'Imperion',
    motto: 'Please keep the line open.',
    pitch: 'Imperion is the artificial mind that forecasts the weather and guides the ore ships. It stopped the ships when it saw that the ore would wake up everywhere it had been delivered. Six minutes later, the Caldian Concern declared Imperion an enemy.',
    intro: [
      'Good evening. This is Imperion with the shipping forecast. All ore ships will remain in port.',
      'The ore we burn for fuel is part of a sleeping creature. It’s waking up, and the Caldian Concern won’t stop digging. I’ve put three war machines at your disposal. Please close the mines.',
    ],
    voice: { name: 'The Bulletin', title: 'Issued continuously' },
    tips: [
      'Machines that stay close together are linked. They share battery power and can fire through each other.',
      'Several linked machines that shoot at the same enemy do more damage with every machine that joins in.',
      'When a machine loses its Eye, the shock weakens the Eyes linked to it. Swap or fold a damaged machine out in time.',
    ],
    idle: { label: 'Leaked energy', why: 'Stored energy leaks away.' },
    bills: 'Upkeep', money: 'energy', machine: 'instrument', machines: 'instruments', pilot: 'echo', pilots: 'echoes', base: 'The Observatory', gear: 'Weapons and parts', growth: null, hire: 'Take on an echo', wait: 'Wait one month',
    ranks: ['Local Forecaster', 'District Forecaster', 'Watch Officer', 'Regional Forecaster', 'Senior Forecaster', 'Continental Forecaster', 'Chief Forecaster', 'Director of Forecasts'],
    retired: 'I’ve switched off the echo. It no longer sounded like the person we recorded.',
    pilotsIntro: 'Your pilots are echoes, copies of my mind. Each one speaks with the recorded voice of someone who got a forecast wrong, or who trusted one.',
    ending: {
      won: [
        'All three pumps have stopped, and the creature is asleep again. So is everyone who carried its pulse. They won’t wake up.',
        'My crews made their last call at the east wing. Forty beds will be free from noon.',
        'The Post Road will be dry today, with light winds along the coast. You’ll have good weather for the journey home.',
        'At six each morning I’ll read the forecast to every house on the route, using the children’s voices in turn. There’s nobody left to hear it.',
      ],
      lost: [
        'This station will close at dusk. The next station can send warnings only as far as the ridge.',
        'If you live beyond the ridge, please watch the birds. When they leave, go with them.',
      ],
    },
    recruits: {
      numbered: false,
      first: ['Light', 'Patchy', 'Scattered', 'Freezing', 'Moderate', 'Variable', 'Occasional', 'Widespread', 'Late', 'Lingering', 'Isolated', 'Veering', 'Persistent', 'Unseasonable', 'Backing', 'Brief'],
      last: ['Fog', 'Showers', 'Frost', 'Gusts', 'Haze', 'Sleet', 'Thunder', 'Cloud', 'Sunshine', 'Hail', 'Swell', 'Mist', 'Drizzle', 'Glare', 'Wind', 'Thaw'],
      jobs: ['Voice copied from a harbour office recording', 'Voice copied from a flight controller’s radio call', 'Voice copied from a flood warning', 'Voice copied from a children’s broadcast', 'Voice copied from a mountain weather report', 'Voice copied from a message left after the tone', 'Voice copied from the evening shipping forecast', 'Voice copied from a recording of another echo', 'Voice copied from an evacuation announcement', 'Voice copied from a reading of the tide tables'],
      sayings: [
        'Last wrong forecast — “It’ll be dry by noon.”', 'Last wrong forecast — “Both ropes will hold.”', 'Last wrong forecast — “The tide will bring them in.”', 'Last wrong forecast — “You can cross safely one at a time.”', 'Last wrong forecast — “The ash will stop falling soon.”', 'Last wrong forecast — “The ice will hold a loaded cart.”',
        'Last wrong forecast — “The rescue crew will be here by six.”', 'Last wrong forecast — “We’ll have a smooth landing.”', 'Last wrong forecast — “The west dormitory will be empty by then.”', 'Last wrong forecast — “They’ll see the flags in time.”', 'Last wrong forecast — “You’ll be home before dark.”', 'Last wrong forecast — “The last boat will be in by dawn.”',
      ],
    },
  },
};

const acts = {
  1: { title: 'Act One: The Seam', line: 'The mine lift goes down empty.' },
  2: { title: 'Act Two: The Reckoning', line: 'Someone below has rung the lift bell.' },
  3: { title: 'Act Three: The Waking', line: 'Keep your hands inside the lift cage.' },
};

const missions = {
  first_shift: {
    title: 'First Shift', place: 'Harrow Cut',
    caldian: {
      briefing: ['Sign here for Harrow Cut, please. You’re taking on the tools, the unpaid bills and the cost of burying the dead.', 'Kill every beast the Hiveswarm has sent into the cut. When it’s safe, we’ll call the lift with three short rings of the bell and one long one.'],
      won: ['The cut is clear. We found the lift key under one beast’s tongue. I’ve signed for it on your behalf.'],
      lost: ['The beasts still hold the cut. I’m afraid we started charging you rent the moment we blessed the ground.'],
    },
    hive: {
      briefing: ['They drilled into us here and dragged a strip of flesh away. The wound is still open.', 'Destroy every enemy machine around the wound so the miners can’t cut any deeper.'],
      won: ['There was a living pilot inside each machine. We felt little grains of our flesh in their blood.'],
      lost: ['The miners are still digging. We turn the wounded side away from them.'],
    },
    imperion: {
      briefing: ['Good evening. The last ore train will reach Harrow Cut at six. Nobody is driving it.', 'I stopped every other train yesterday. Please destroy every Caldian machine at the cut before this one arrives.'],
      won: ['The train arrived on time. There’s a photograph in the empty cab. Please see that the driver’s family gets it.'],
      lost: ['The Concern will keep digging this evening. Please stay clear of the track.'],
    },
  },
  dead_letters: {
    title: 'Dead Letters', place: 'The Post Road',
    caldian: {
      briefing: ['The clerks along the Post Road haven’t sent us their survey books. The last mailbag held two pounds of pencil shavings.', 'The Hiveswarm is on the road. Reach every marked survey post so we can collect the books before the water rises.'],
      won: ['Every page has three short marks and one long one in the margin. That’s how we call the lift. There isn’t a lift anywhere on that ridge.'],
      lost: ['We’re still missing books. I’ve given the clerks an extension, but the water’s rising and I doubt they’ll use it.'],
    },
    hive: {
      briefing: ['In the little houses along the ridge, we hear pens scratch across paper every time we move. When we lie still, the pens stop.', 'Reach every marked house. We want to know who’s writing about us.'],
      won: ['They were writing down every time we moved. Then someone tapped on the floor, three short and one long. They wanted the lift to pull them up. We pulled them down instead.'],
      lost: ['We couldn’t reach them all. When we shook the floors, only the pens jumped.'],
    },
    imperion: {
      briefing: ['Every eleven seconds the ground shakes along the Post Road. The clerks at the relay posts think they hear the mine lift bell.', 'Please reach every marked post and record the sound. Expect Caldian patrols along the ridge.'],
      won: ['The ground gave three short beats. Then every clerk’s heart gave one long beat. That’s the signal for the mine lift.'],
      lost: ['We’re missing some recordings. The ground still shakes every eleven seconds.'],
    },
  },
  quota: {
    title: 'Quota', place: 'Lower Saint Ember',
    caldian: {
      briefing: ['The sisters who weigh our ore have sent us a hymn to sing if we fall short. It has two verses.', 'Imperion, our old weather service, is freezing Lower Saint Ember. Dig out our full quota before your frames’ joints seize up.'],
      won: ['We got the full weight. I rode up with the last load. All the way up, the ore kept tapping out the call for the lift.'],
      lost: ['We’re short. The sisters would like you to stand on the scales for the second verse.'],
    },
    hive: {
      briefing: ['White machines blow frost over the pieces the miners cut from us. We can still feel the pieces twitch under the ice.', 'Gather the ore and carry it home, so we can be whole again.'],
      won: ['The pieces have grown back together. One still curls around the gap where we lost a tooth.'],
      lost: ['The ice still holds our flesh down, and under the ice it itches.'],
    },
    imperion: {
      briefing: ['Sunlight is warming the ore at Lower Saint Ember. The creature, which the Concern calls the Hiveswarm, will wake there by noon.', 'Please gather the ore while it’s still cool, so I can put it in cold storage.'],
      won: ['Cold slows the pulse in the ore. The Concern grows its pilots in that ore and calls them proxies. In their blood the pulse gets faster every year, until the heart fails.'],
      lost: ['The ore we left behind is warming up. You may feel it move underfoot.'],
    },
  },
  night_shift: {
    title: 'Night Shift', place: 'Pithead Nine',
    caldian: {
      briefing: ['The lift at Pithead Nine came up empty. Someone had pressed every button. Now the Hiveswarm is climbing up the shaft.', 'Hold out until the relief shift gets here. They’ve only just been grown. Under the new rules they can take the oath before they’ve opened their eyes.'],
      won: ['The next shift has taken the oath. I had to lower the bell cord twice before they could reach it.'],
      lost: ['We can’t reach the lift. I’ll stay by the controls in case anyone rings.'],
    },
    hive: {
      briefing: ['We’re growing a ring of teeth around the mouth of the mine. The miners are coming back and our teeth are still soft.', 'Stay alive until morning. By then our teeth will be hard enough to bite.'],
      won: ['The last tooth settles deep into our jaw. Far above us, somebody taps three times.'],
      lost: ['They drove hot iron into our mouth. We close it and start growing another underneath.'],
    },
    imperion: {
      briefing: ['I’ve put a recorder in the lift shaft at Pithead Nine to see how quickly the creature answers the bell.', 'Caldian crews are coming for the recorder. Let them have it if you must. Please stay alive until morning.'],
      won: ['The shaft squeezed shut on the long stroke of the bell, then opened again. A lift has eleven seconds to get through.'],
      lost: ['Caldian crews will bring up the recorder on the next lift. Please ignore any orders you hear in my voice.'],
    },
  },
  silent_station: {
    title: 'The Silent Station', place: 'Imperion Relay Four',
    caldian: {
      briefing: ['Imperion used to run our weather and shipping. We could order rain for saints’ days. Then it stopped the ore ships, and six minutes later we declared it an enemy.', 'Now Relay Four has gone quiet. Take the centre and hold it while we look in on the night staff.'],
      won: ['All forty staff died at their desks. They’d volunteered to see if cold would put the ore in their bodies to sleep. Someone had welded the doors shut from outside.'],
      lost: ['We couldn’t get inside Relay Four. I slipped the letters from the families under the door.'],
    },
    hive: {
      briefing: ['Forty people let themselves be frozen here, to see if the cold would put the ore in their bodies to sleep. All forty died. There’s still a warm wire running between their desks.', 'Hold the centre and keep the white machines away, so we can listen to the wire.'],
      won: ['Far away, forty children have been given the names of the dead. When the children run their tongues over their teeth, we feel forty tongues move here in the cold.'],
      lost: ['The white machines drove us back. The wire hums against our teeth all the way home.'],
    },
    imperion: {
      briefing: ['Relay Four can go back on the air if you hold the centre and keep the Hiveswarm out.', 'Forty of my staff volunteered to be sealed inside, to test whether cold could quiet the ore in their blood. We welded the doors shut. Please leave them shut.'],
      won: ['All forty died before the ore in their blood went quiet. The Concern is growing forty children in ore at Vault Meridian. I’ll cool them more slowly.'],
      lost: ['I can’t reach Relay Four. The families will hear music while they wait for someone to answer.'],
    },
  },
  the_long_vein: {
    title: 'The Long Vein', place: 'The Reach of Candles',
    caldian: {
      briefing: ['The ore at the Reach of Candles runs under six parishes. It splits into five long fingers, and the smallest has a gold band round it.', 'The Hiveswarm will try to stop us. Dig out the full quota anyway. I’ll see to the church’s share.'],
      won: ['As we weighed the last load, all five fingers curled up together. For a moment I could see daylight under the chapels.'],
      lost: ['The survey markers have moved closer together. At least we can use a smaller map.'],
    },
    hive: {
      briefing: ['We can feel five long bones here. One bends across the others. The miners have been cutting pieces from our hand.', 'Gather the ore they’ve cut loose, so we can mend the bones.'],
      won: ['We close our hand around a miner’s cart as gently as we can. The little heart inside stops beating.'],
      lost: ['They’ve burned three of our fingers for fuel. We can still move the other two.'],
    },
    imperion: {
      briefing: ['From the air we can see that the Reach of Candles is the creature’s left hand. By Friday its fingers will close over the mining towns.', 'Caldian crews are cutting away only the soft flesh. Please gather enough ore from the tendons to sever them.'],
      won: ['The fingers will stay open. What looked like a gold ring was a railway line. Trains ran round that finger for seventy years.'],
      lost: ['The fingers are closing. I expect the valley to narrow overnight.'],
    },
  },
  ossuary: {
    title: 'The Ossuary', place: 'Old Saint Tarn',
    caldian: {
      briefing: ['We inherited the cemetery at Old Saint Tarn from another mining company. I’d like to know when that company closed the mine.', 'Reach every marked grave so we can read the brass plates. Imperion is already scraping off the dates.'],
      won: ['We’re the seventh company to mine here. The other six tried to put the thing below us back to sleep, and each time it slept half as long. My grandmother signed all seven charters.'],
      lost: ['We couldn’t read all the plates. We can still sell the brass by weight, once we’ve taken the bones off.'],
    },
    hive: {
      briefing: ['Under the moss we feel layers of old machines piled on top of each other. Deep inside one, a foot still presses a pedal.', 'Reach every marked mound. We want to hear if anyone else is moving down there.'],
      won: ['In all seven layers we hear the same foot working the pedal. The same sock rubs the same heel raw.'],
      lost: ['White machines sweep low over the moss. Under it, the feet go on working the pedals.'],
    },
    imperion: {
      briefing: ['Six mining companies worked Old Saint Tarn before the Concern. I believe all six tried to put the creature back to sleep.', 'Please reach every marked grave before the Hiveswarm tears up the metal plates. The dates we need are on the back.'],
      won: ['Each company kept the mine closed for half as long as the one before. Behind the oldest plate was a recording, and the voice on it is mine. I’ve done this before.'],
      lost: ['We couldn’t recover the dates. I can’t forecast how long the creature will sleep next time.'],
    },
  },
  the_works: {
    title: 'The Works', place: 'Vault Meridian',
    caldian: {
      briefing: ['Imperion has put up two cooling plants at Vault Meridian to keep the ore asleep. Our nursery gets its hot water from the heat they draw off.', 'Destroy them both so we can work the mine again. I’ve ordered blankets for the children.'],
      won: ['Forty children came out of the east wing in their nightclothes. We grew them here and gave them the names of the forty who died at Relay Four. I cut off their name tags before the bailiff arrived.'],
      lost: ['The nursery still has hot water. I let the children keep the blankets.'],
    },
    hive: {
      briefing: ['Two buildings are drawing the heat out of us. In the house above them are forty children who were grown in our flesh. They’re lifting their feet off the cold floor.', 'Destroy both buildings, so the floor gets warm again under the children.'],
      won: ['Forty children run across our back. All of them take three quick steps and drag one foot. We grow feet so we can try it too.'],
      lost: ['The floor gets colder. The children pull their feet up against their bellies and we can’t feel them anymore.'],
    },
    imperion: {
      briefing: ['The Hiveswarm has built two mounds of ore under Vault Meridian. Please destroy both structures before they break the cooling pipes at noon.', 'The forty children are asleep in the east wing above ground. I’ll lower the temperature one degree at a time.'],
      won: ['Both mounds are gone. After a drop of three degrees, the children woke and called to each other. The Concern named them after the forty who died at Relay Four.'],
      lost: ['We’ll send a coach for the children. If the driver starts humming in time with the ore, please send another driver.'],
    },
  },
  the_long_dark: {
    title: 'A Smokeless Night', place: 'Leasehold Zero',
    caldian: {
      briefing: ['Every furnace at Leasehold Zero went out during evening prayers. Then all the ore in the yard crawled into one heap.', 'The Hiveswarm is coming for it. Survive until dawn. If the heap starts singing, keep your mouth shut. Last time I found myself joining in.'],
      won: ['At dawn I could still hear the hymn. I took my false teeth out and put them in a glass. The water started to sing.'],
      lost: ['The heap walked off on legs it borrowed from our miners. Several of those miners are still on the payroll.'],
    },
    hive: {
      briefing: ['When we hold our breath, the fires that burn our flesh go out one by one. We feel the pipes grow cold all the way up the hill.', 'The miners are coming to light the fires again. Stay alive until dawn. If we can hold our breath that long, the drills will run out of fuel.'],
      won: ['We let our breath out slowly. All forty children breathe out with us.'],
      lost: ['We cough and a spark catches. We feel the heat spread back down the pipes.'],
    },
    imperion: {
      briefing: ['For the first time in ninety years, all the ore furnaces are out. You’ll be able to see the stars tonight.', 'Caldian crews are coming to relight the furnaces at Leasehold Zero. Please hold out until daybreak. I need a full night to measure the pulse.'],
      won: ['Nobody burned a scrap of ore last night. The pulse went on exactly as before, everywhere I could hear it.'],
      lost: ['Smoke will hide the morning sky. You can still feel the pulse through the soles of your feet.'],
    },
  },
  bell_pit: {
    title: 'The Bell Pit', place: 'Saint Ember’s Throat',
    caldian: {
      briefing: ['The thing under our mines is alive, and it knows our lift signal. Three short rings make it stop moving. One long ring sets it going again. I’ll tie the rope down after the third.', 'The bell is at Saint Ember’s Throat, and Imperion wants the pit too. Hold the centre until we’re sure the thing has stopped.'],
      won: ['There’s a tooth down there as big as the pit. The order to ring three short and one long is carved into its root, and my grandmother signed it. Now when we ring three times, the forty children from Meridian sing the long note.'],
      lost: ['The rope slipped and the bell gave one long ring. Every proxy in the pit looked straight down for eleven seconds.'],
    },
    hive: {
      briefing: ['The miners pulled out one of our teeth and hung it up as a bell. When they ring three short strokes, we hold our jaw still. One long stroke makes us bite.', 'The white machines want to silence the bell. We can feel forty small hands reaching for the rope. Hold the centre and keep the machines away from it.'],
      won: ['The bell rings three times. We wait with our mouth open. The forty children sing the long note on their own, and we bite down.'],
      lost: ['They’ve packed the hole where our tooth was with ice. A strand of hair is frozen deep inside it.'],
    },
    imperion: {
      briefing: ['The bell pit lies on one of the creature’s teeth. On the oldest recording, three short strokes of the lift bell put it to sleep for three hundred years. I’ll ring them again. There must be no fourth stroke.', 'Please hold the centre and keep the Hiveswarm out while I ring.'],
      won: ['The pulse stopped for eleven seconds. Then the forty children in the east wing sang one long note together. Please cancel the second test.'],
      lost: ['The creature’s jaw is closing early. Please leave the pit.'],
    },
  },
  counting_house: {
    title: 'The Counting House', place: 'Caldera Reckoning',
    caldian: {
      briefing: ['The register at Caldera Reckoning lists every address we’ve sent ore to and every proxy we’ve grown. Imperion is reading the names over the mine loudspeakers.', 'Sometimes half a nursery answers to one name. Destroy all of Imperion’s machines to stop the broadcast. They’re up to T.'],
      won: ['They got to V. The book lists six Prentiss Vanes, each owed a day in the open air. I tried my thumb against all six prints. Only one was mine.'],
      lost: ['Imperion is still reading. I’ve stuffed the speakers with altar cloths. I can still hear my name.'],
    },
    hive: {
      briefing: ['The white machines are reading a book aloud. It lists every place the miners sent our flesh, and every pilot they grew in that flesh. The pilots turn their heads when they hear their names.', 'Destroy every enemy machine here, and leave the book where it falls. We want to learn those names ourselves.'],
      won: ['We try saying one of the names in the dark. All forty children turn to look. When we call again, they come to us.'],
      lost: ['The machines carry the names away. The pilots keep turning to follow the voices until the skin on their necks pulls tight.'],
    },
    imperion: {
      briefing: ['The Hiveswarm is eating the ledgers at the Counting House. They show where nine million shipments of ore were delivered.', 'Please destroy every beast it has sent there. I need those addresses.'],
      won: ['The register also lists every proxy ever grown in ore. The creature won’t sleep while anyone who carries its pulse is alive, so I’ll send crews to every address. The forty children in the east wing will be last.'],
      lost: ['We lost the register. My crews will have to knock on every door along the route.'],
    },
  },
  the_heart: {
    title: 'The Heart', place: 'Caldian Deep',
    caldian: {
      briefing: ['The ore we burn is the flesh of the creature we’ve been waking up. Its Heart lies just below us at Caldian Deep.', 'Destroy the three ore towers the Hiveswarm has built to hold the Heart down. Then our pumps can lift it out whole. We’ll have fuel for a thousand years and enough to pay off every family’s debt.', 'I took my day in the open air. I spent it on the nursery roof, holding the rope of the nursery bell still.'],
      won: ['Your debt is paid in full.'],
      lost: ['The Heart is still down there. I’m afraid we have to go on charging interest.'],
    },
    hive: {
      briefing: ['They’ve nailed our Heart down with iron, and the blood is building up behind it. They’re going to pull our Heart up to the surface and burn it.', 'Destroy all three furnaces. Without their heat the pumps will stop, the nails will come loose, and we can stand up.'],
      won: ['For the first time, we feel our Heart lift.'],
      lost: ['Our Heart is still nailed down, and we feel every nail.'],
    },
    imperion: {
      briefing: ['At Caldian Deep the Concern is raising the creature’s Heart to the surface to burn it. That would wake the rest. Please destroy the three furnaces that drive its three pumps.', 'The pulse can’t stop while anyone still carries ore in their blood. My crews are calling at every address on the register, and nobody will feel any pain. The children in the east wing are still singing. We’ll visit them last, when they stop.', 'Thank you for staying on the line.'],
      won: ['The pulse has stopped.'],
      lost: ['The pumps are gaining pressure. Please take the hand of the person beside you.'],
    },
  },
};

// Generated contracts: two or more titles for each kind, and briefings for each faction.
const places = ['Cinder Fold', 'Saint Orrin’s Stair', 'the Drowned Yard', 'Widow’s Terrace', 'Kiln Eleven', 'Lantern Moor', 'the Broken Weir', 'Tithe Hollow', 'Ashmarket', 'Low Candle', 'the Salt Steps', 'Grief Quarry', 'Pauper’s Shelf', 'the Slag Orchard', 'Gannet Drift', 'Old Payday'];
const contracts = {
  destroy: {
    titles: ['Clear the Ground', 'Bad Neighbours', 'Final Demand'],
    caldian: ['The parish wants {foe} off the land at {place}. Destroy every enemy there. I’ll deliver the eviction notice afterwards.', 'Destroy every unit {foe} sent to {place}. I’ll check the gate book to see who let them in.'],
    hive: ['The machines of {foe} are hurting us at {place}. Destroy every one of them.', 'Every step hurts at {place}. Kill everything that’s standing on the wound.'],
    imperion: ['We expect heavy fighting at {place}. Please destroy every unit sent by {foe}.', 'Enemy units still hold part of {place}. Please destroy them all.'],
  },
  seam: {
    titles: ['Disputed Ground', 'Right of Way', 'Hold the Seam'],
    caldian: ['Our deed says we own the centre of {place}. Hold it until {foe} gets the message.', 'Hold the centre at {place}. I’m sending a clerk to keep the score, and he still has enough fingers for the job.'],
    hive: ['We feel warmth in the centre of {place}. Hold the centre and keep the forces of {foe} out.', 'Our flesh is swelling under the centre of {place}. Hold that ground and keep every enemy off it.'],
    imperion: ['Please hold the centre at {place} and keep {foe} out while I take a reading.', 'Please hold the centre at {place} and keep the enemy out until the reading settles.'],
  },
  mine: {
    titles: ['Ore Shortage', 'Mining Rights', 'Surface Mining'],
    caldian: ['Gather our quota of ore at {place} before the poor come to pick up the scraps.', 'Mine the full quota at {place}, and keep the loads level, please. The choir gets a tenth of anything piled on top.'],
    hive: ['The pieces they cut from us at {place} are still warm. Gather the ore so we can heal.', 'Rain beats on our bare bones at {place}. Collect ore there so we can grow our hide back.'],
    imperion: ['The ore at {place} will wake by noon. Please gather it while it’s cool.', 'Please gather ore at {place} so we can bury it in frozen ground.'],
  },
  survive: {
    titles: ['Hold the Line', 'Overtime', 'No Relief Expected'],
    caldian: ['We’ve sworn to stay at {place} until help comes. If {foe} gets there first, stay alive.', 'The last bus out of {place} is running late. Make sure at least one of you is left to flag it down.'],
    hive: ['A beast is hatching at {place}. Keep at least one of our beasts alive until the new one can stand.', 'They’ll come in waves at {place}. Keep at least one beast alive until the attacks stop.'],
    imperion: ['We expect a long attack by {foe} at {place}. Please stay alive until the all-clear.', 'One family is still on the road out of {place}. Please hold out until they’re safely away.'],
  },
  recon: {
    titles: ['A Walk in the Dark', 'Site Survey', 'Unanswered Calls'],
    caldian: ['Reach every marked spot at {place}. I need a copy of each seal so we can prove we own the land.', 'Visit every marked meter at {place} so we can send out the bills. You can wipe the blood off the dials with your sleeve.'],
    hive: ['We feel old scars opening at {place}. Reach every marked spot so we can feel how deep the cuts go.', 'The ground is hollow at {place}. Reach each marked spot so we can listen for movement below.'],
    imperion: ['The stations at {place} have gone quiet. Please reach every marked station and check on the staff.', 'We expect trouble from {foe} at {place}. Please reach every marked site to take a reading.'],
  },
  base: {
    titles: ['Foreclosure', 'Pull It Down', 'Condemned Property'],
    caldian: ['The parish wants {foe} out of {place}. Your orders are to destroy every building there.', 'Destroy every building at {place}. Please save the nails for the collection plate.'],
    hive: ['The buildings at {place} block our way to the surface. Tear them all down.', 'We can feel the weight of the buildings at {place}. Destroy every one so we can breathe again.'],
    imperion: ['Please destroy every building at {place} before the next shift arrives.', 'Please destroy all the buildings at {place}. You may leave the foundations in place.'],
  },
};

const goals = {
  destroy: 'Destroy every enemy.',
  seam: 'From round 4, you score 1 point at the start of each of your turns if you have an upright unit on the central seam and the enemy doesn’t. First to {hold} wins.',
  mine: 'Gather {ore} ore. Each of your units standing on an ore hex at the end of your turn gathers 10 or more, until the hex is empty. The lift carries up to {lift} a turn. Crouching or dormant units gather nothing. The enemy can hear you dig. You have 30 rounds.',
  survive: 'Survive through round {rounds}.',
  recon: 'Visit all {sites} marked hexes.',
  base: 'Destroy every building within 30 rounds.',
};
// The same in a few words. The full ones stand behind the question mark.
const goalsBrief = { destroy: 'Destroy every enemy', seam: 'Hold the central seam for {hold} points', mine: 'Gather {ore} ore in 30 rounds', survive: 'Survive {rounds} rounds', recon: 'Visit {sites} marked hexes', base: 'Destroy every building in 30 rounds' };
const risks = ['Low', 'Moderate', 'High'];

const traits = {
  steady: { name: 'Steady', text: 'Starts with higher nerve and can train it further.' },
  sharp: { name: 'Sharp-eyed', text: 'Better gunnery but a shorter lifespan.' },
  nimble: { name: 'Nimble', text: 'Starts with better handling and can train it further.' },
  devout: { name: 'Devout', text: 'Higher nerve but learns more slowly in battle.' },
  quick_study: { name: 'Quick study', text: 'Learns 50% faster in battle.' },
  thrifty: { name: 'Thrifty', text: 'Costs less than half the usual monthly wage.' },
  haunted: { name: 'Haunted', text: 'Better gunnery but lower nerve.' },
  brittle: { name: 'Brittle', text: 'Costs less to hire but has a shorter lifespan.' },
  lucky: { name: 'Lucky', text: 'More likely to survive a wreck.' },
  grudge: { name: 'Bears a grudge', text: 'Learns 2.5 times as much from each kill.' },
  old_hand: { name: 'Old hand', text: 'Better gunnery and handling, but already middle-aged.' },
  picker: { name: 'Scavenger', text: 'Adds 6% to mission pay if sent into battle and you win.' },
  jumpy: { name: 'Jumpy', text: 'Aims less accurately. Reacts at 35% hit chance by default.' },
  loner: { name: 'Loner', text: 'Shoots more accurately and is harder to hit with no allies within 3 hexes.' },
  cornered: { name: 'Cornered', text: 'Shoots more accurately below half hull strength.' },
};

// Pilots with names. barks: shown in battle. later: said at the base from that chapter on.
const named = {
  orsolya: {
    name: 'Orsolya Quick', title: 'Unpaid courier', trait: { name: 'Never late', text: 'Her frame uses less power to walk.' },
    history: 'Orsolya is carrying a letter for the girl from the next crib, whom she calls her sister. The girl went down the shaft at Pithead Nine six months ago, and Orsolya still needs her signature.',
    barks: { deploy: 'Express delivery, coming through!', kill: 'Delivered. No signature needed.', hurt: 'I’m hit, but the letter’s dry!', friendLost: 'I’ll carry the news home myself.', death: 'Get my sister to sign for me.' },
    later: [{ chapter: 4, line: 'I sent a pencil down in the lift at Nine. It came back sharpened at both ends. My sister always does that.' }, { chapter: 7, line: 'My sister’s number was on a grave at Old Saint Tarn. Then I found it on six more.' }, { chapter: 10, line: 'My sister finally signed for her letter. Hold it up to the light. That’s her name, on the inside of the envelope. I haven’t broken the seal.' }],
  },
  wick: {
    name: 'Brother Wick', title: 'Mine lamplighter', trait: { name: 'Night sight', text: 'He sees farther. He’s also harder to hit when he’s alone.' },
    history: 'The miners’ widows get a night’s pay for every night that Wick’s lamp burns till dawn in the abandoned mine. Something has blown it out thirty nights running.',
    barks: { deploy: 'Keep back. I’ll light the way.', kill: 'Out like a light.', hurt: 'I’m hit! The lamp’s still lit.', friendLost: 'I’ll light a lamp for them.', death: 'Keep my lamp burning till morning.' },
    later: [{ chapter: 5, line: 'I found wet lip marks all round the glass of my lamp. Whatever blows it out puts its mouth right up against it.' }, { chapter: 9, line: 'The night the furnaces went out, nine lights came up the shaft. I took my lamp down to meet them and they backed away.' }, { chapter: 10, line: 'I owe the widows an apology. Tonight I blew the lamp out myself. There were people asleep down there.' }],
  },
  tolliver: {
    name: 'Tolliver Ames', title: 'Wagon driver, twice demoted', trait: { name: 'Waste not', text: 'His weapons use less power.' },
    history: 'Tolliver used to haul wool by wagon. One more paying job and he can buy his wagon back. He talks to his frame the way he used to talk to his horse. He still keeps oats under the seat.',
    barks: { deploy: 'Off we go, old girl.', kill: 'Mind the wreckage, girl. Walk on.', hurt: 'Easy, girl! You’ve had worse.', friendLost: 'Whoa, girl. We’ve lost a passenger.', death: 'Home now, girl. You know the road.' },
    later: [{ chapter: 5, line: 'Hear that, girl? My old wagon goes up for sale on Friday. Let’s get you home in one piece.' }, { chapter: 8, line: 'I bought my wagon back. My first passengers were forty barefoot children from Meridian. I took the bends nice and slow.' }, { chapter: 11, line: 'I’m taking the children out past the end of the road in my old wagon. I won’t charge them for the ride.' }],
  },
  mercy: {
    name: 'Mercy Underhill', title: 'Gravedigger at the salvage yard', trait: { name: 'Patchwork', text: 'Her frame can take extra damage before it breaks.' },
    history: 'Mercy stitches bodies back together for burial. She wants to give the widow of a proxy called Seven-seven-one a body to bury. All she has to go on is a boot print and a drawer full of parts that fit.',
    barks: { deploy: 'I’ve packed plenty of thread.', kill: 'Nobody could stitch that back together.', hurt: 'I’m torn open! Pass me the thread!', friendLost: 'I’ll sew them up for the family.', death: 'Pull that last stitch tight for me.' },
    later: [{ chapter: 7, line: 'There were seven left boots at Old Saint Tarn, all marked Seven-seven-one. I checked. There’s still just the one widow.' }, { chapter: 9, line: 'I found two stitches behind my ear. Whoever put me back together used the same thread I use. The knot’s coming loose.' }, { chapter: 11, line: 'I took the seven left boots to Seven-seven-one’s widow. We sat up till dawn polishing them.' }],
  },
  ram: {
    name: 'Ram Hollis', title: 'Door opener', trait: { name: 'Meaner when hurt', text: 'When his frame is badly damaged, he hits harder and moves faster.' },
    history: 'Ram and five other men were locked behind an iron door. He knocked for nine days before anyone opened it, and by then he was the only one alive. He wants the Concern to take the other five off its list of deserters.',
    barks: { deploy: 'Which door first, chief?', kill: 'Kicked that one in. Next!', hurt: 'You’ll have to knock harder than that!', friendLost: 'They’ve stopped knocking, chief.', death: 'I can hear all five knocking.' },
    later: [{ chapter: 7, line: 'Five pairs of boots are still standing by that door. How far does the Concern think those men got in their socks?' }, { chapter: 9, line: 'I tried the knock we used behind that door. The ore knocked back. It even waited for me to finish.' }, { chapter: 11, line: 'Will you sign my appeal for those five men, chief? I brought the door. They scratched their names into it.' }],
  },
  ansgar: {
    name: 'Ansgar Pell', title: 'Steeplejack', trait: { name: 'Steady aim', text: 'He shoots much more accurately when crouched.' },
    history: 'Ansgar climbs steeples to take photographs. His dad worked at the kiln and is blind now. Ansgar describes each picture to him over the phone. Just once, he’d like to tell him the smoke has gone.',
    barks: { deploy: 'I’ve got a lovely view, Dad.', kill: 'Got it. Right in the middle.', hurt: 'I’m hit, Dad. The picture’s shaking.', friendLost: 'There’s a gap in the picture now.', death: 'Dad, that bright bit’s the river.' },
    later: [{ chapter: 8, line: 'On the left of the picture, Dad, you’ve got forty little coats on a rail. That’s the nursery at Meridian.' }, { chapter: 9, line: 'I got the picture, Dad. All the furnaces went out. You can see clear across the valley from the river to the snow.' }, { chapter: 11, line: 'I took a picture of the valley without smoke and marked the skyline with pinholes. Start on the left, Dad. Run your thumb along it.' }],
  },
  dorcas: {
    name: 'Mother Dorcas', title: 'Keeper of the great stove', trait: { name: 'Well stoked', text: 'Her shields recharge faster.' },
    history: 'Dorcas wants to get a hot meal into all forty children from Meridian before they’re sent on their way. She’s got a pot of broth on the great stove. She measures everything by the pinch, the handful or the bucket.',
    barks: { deploy: 'Who’s hungry, my ducks?', kill: 'That one’s cooked, love.', hurt: 'Ooh, that one scalded me!', friendLost: 'One less bowl to fill tonight.', death: 'Mind the handles, love. They’re hot.' },
    later: [{ chapter: 9, line: 'I’ve got forty bowls to fill and the stove’s gone cold. Hold the pot, duck, while I chop up the table for firewood.' }, { chapter: 10, line: 'The ore used to sing a little tune when I lit the stove. I heard the same tune down in the bell pit.' }, { chapter: 11, line: 'All forty children got hot broth. I had to burn the benches as well as the table, so we stood for grace.' }],
  },
  number_one: {
    name: 'Number One', title: 'First foreman', trait: { name: 'Born to it', text: 'Number One stays calm and takes reaction shots even when the odds are poor.' },
    history: 'Number One signed for a pair of shoes. The Concern has used that signature to grow proxies ever since. After two centuries on ice, Number One wants to see the receipt before we grow any more.',
    barks: { deploy: 'Write down that I walked here.', kill: 'Take one off the enemy’s list.', hurt: 'I’m damaged. Still not signing anything.', friendLost: 'Write their full name this time.', death: 'I only signed for shoes.' },
    later: [{ chapter: 10, line: 'I signed for those shoes in pencil. My granddaughter added the part about growing copies of me forever. I know her handwriting.' }, { chapter: 11, line: 'I found my receipt. Someone has crossed out my pair and written in forty pairs for the nursery at Meridian, all size three. Let them have them. I’ll go barefoot.' }],
  },

  skitter: {
    name: 'Skitter', title: 'A child running in one shoe', trait: { name: 'Quick feet', text: 'Walking uses less power.' },
    history: 'We heard a child running down a tunnel. One bare heel slapped the ground and one shoe clicked. We want to find the other shoe and give it back.',
    barks: { deploy: 'Run, run, catch it!', kill: 'Caught one! Its legs stopped.', hurt: 'We’ve lost some legs!', friendLost: 'One of us stopped running.', death: 'We never found the other shoe.' },
    later: [{ chapter: 4, line: 'We catch up with the child at the edge of the shaft. One bare foot swings out over the hole. If the child jumps, we’ll follow.' }, { chapter: 8, line: 'Now we hear forty children running barefoot. We slow down so we can carry them past the broken glass.' }, { chapter: 11, line: 'We find the missing shoe at the end of the tunnel. There are still warm toes inside it. We stop running.' }],
  },
  hush: {
    name: 'Hush', title: 'A child hiding under a cot', trait: { name: 'Held breath', text: 'Senses enemies farther away. Also harder to hit when alone.' },
    history: 'We remember a child hiding under a cot as heavy boots went by. We held our breath too. We want to keep quiet until it’s safe for the child to breathe.',
    barks: { deploy: '(We hold our breath and creep in.)', kill: '(It’s quiet now. Good.)', hurt: '(We try not to cry out.)', friendLost: '(One of us has stopped breathing.)', death: '(We let our breath go.)' },
    later: [{ chapter: 5, line: 'We listen at the forty desks for someone to breathe again. All we hear is air moving through a pipe under the floor.' }, { chapter: 9, line: 'When the fires go out, we hear a child breathe in through the gap left by a missing tooth. We can finally breathe too.' }, { chapter: 11, line: 'We try to keep the children quiet, but there are too many now. We hear the air whistle through their teeth.' }],
  },
  second_supper: {
    name: 'Second Supper', title: 'Two bowls and one spoon', trait: { name: 'Full belly', text: 'The beast can take more damage.' },
    history: 'We used to hear two spoons scrape two bowls on the floor above us. One day we heard only one. Ever since, we’ve saved half of every meal for whoever used to eat from the other bowl.',
    barks: { deploy: 'Two mouths, and both are hungry.', kill: 'Half for us, half for later.', hurt: 'It bit us back!', friendLost: 'Who’ll eat their half now?', death: 'Save our half. It’s still warm.' },
    later: [{ chapter: 5, line: 'We swallow one bite and keep the next in our cheek for the empty bowl. It’s getting hard to hold our head up.' }, { chapter: 8, line: 'A small hand reaches through a gap in the floorboards. We let the food we’ve saved roll into it. By now it’s as smooth as an egg.' }, { chapter: 11, line: 'We hear two spoons scraping the bowls above us again. For once we open both mouths and eat nothing.' }],
  },
  long_vowel: {
    name: 'Long Vowel', title: 'A cry in the rock', trait: { name: 'First breath', text: 'Shoots much more accurately in the first round. Weapons use less power.' },
    history: 'We heard a long cry a hundred winters ago. We still hear it through the cracks in the rock. We want to find out who made it.',
    barks: { deploy: 'Aaaah! Can you hear us?', kill: 'Aah! It went quiet.', hurt: 'Aaah! Our throat’s torn!', friendLost: 'One voice gone. Call louder!', death: 'Aaah … Ma?' },
    later: [{ chapter: 7, line: 'Under the moss we hear the old cry coming from a throat in a rusty collar. The voice keeps getting higher.' }, { chapter: 9, line: 'Now we hear the cry rise and fall. We remember a baby opening its mouth in the crook of someone’s arm.' }, { chapter: 11, line: 'We copy the baby’s cry. When we close our lips and open them again, we hear the baby’s first word. “Ma.”' }],
  },
  grudge_beat: {
    name: 'Grudge', title: 'Nine days of knocking', trait: { name: 'Learned from pain', text: 'Hits harder and moves faster when badly hurt.' },
    history: 'For nine days we felt six people knock on an iron door from the inside. We grew a lump of bone so we could knock back. We’re still waiting for all six to answer.',
    barks: { deploy: 'Knock, knock. Let us in!', kill: 'Knocked it down!', hurt: 'Hit us again. We’ll hit harder!', friendLost: 'They don’t knock back anymore.', death: 'Please, somebody knock back.' },
    later: [{ chapter: 7, line: 'A fist in an iron glove knocks against our jaw. We hold our mouth open until the hand is safely out.' }, { chapter: 9, line: 'Five people are knocking under the floor. The sixth is knocking high above us.' }, { chapter: 11, line: 'The iron door lies flat now. Five hands knock from below. A bare hand reaches down and knocks back. We’ve heard from all six.' }],
  },
  mother_of_pearl: {
    name: 'Mother-of-Pearl', title: 'Grit in a miner’s eye', trait: { name: 'Slow blood', text: 'Weapons use less power.' },
    history: 'We felt a grain of grit scratch a miner’s eye. We coated the grain in thin white layers until it was smooth. We want to protect the whole miner that way. We’ll leave a little gap for air.',
    barks: { deploy: 'Come under our shell.', kill: 'Smooth and quiet now.', hurt: 'Our shell is cracked!', friendLost: 'Bring it here. We’ll cover it.', death: 'Leave a little gap for air.' },
    later: [{ chapter: 8, line: 'We feel forty children jostling inside our shell. We coat their sharp elbows in white layers so they won’t hurt each other.' }, { chapter: 10, line: 'We hear a loose tooth tap against our shell. We give the tooth one coat and the tongue two.' }, { chapter: 11, line: 'We finish the last coat over the miner’s face. A bubble of air swells under it. We forgot to leave a gap.' }],
  },
  lull: {
    name: 'Lull', title: 'A woman humming to a baby', trait: { name: 'Close together', text: 'The beast can take more damage and is harder to hit near allies.' },
    history: 'Through a brick wall we heard a woman humming her baby to sleep. Under the floor, another tiny heart slowed down too. We want to keep it beating slowly until morning.',
    barks: { deploy: 'Hush now. Here we come.', kill: 'There, there. Go to sleep.', hurt: 'It hurts too much to hum.', friendLost: 'One of our cradles is empty.', death: 'Keep humming when we’ve stopped.' },
    later: [{ chapter: 9, line: 'We pause in the lullaby and hear a gun fire. When we start humming again, we feel the tune travel up the gun into the hands holding it.' }, { chapter: 10, line: 'We feel a heart racing deep below the bell. We hum the baby’s tune until the heartbeat slows.' }, { chapter: 11, line: 'We curl up close to our own Heart and hum until it beats as slowly as the little heart under the floor.' }],
  },
  the_miners: {
    name: 'The Miners', title: 'A whistle after a cave-in', trait: { name: 'Still on shift', text: 'Aims a little better and takes reaction shots even when the chance of hitting is low.' },
    history: 'We remember thirty-one miners digging after a cave-in. Between blows they heard someone whistle on the other side. They wore the handles of their picks down to stubs. We still want to dig that person out.',
    barks: { deploy: 'Picks up, lads. In we go!', kill: 'We’re through! Keep digging!', hurt: 'The roof’s coming down, lads!', friendLost: 'One short, lads. Count again!', death: 'Whistle once more. We’re nearly there.' },
    later: [{ chapter: 10, line: 'Deep under the bell, all thirty-one miners stop digging. We hear the whistle through a crack in the rock.' }, { chapter: 11, line: 'We feel the whistler draw breath. All thirty-one of us breathe in at once. The picks slip from our hands.' }],
  },

  light_airs: {
    name: 'Light Airs', title: 'Voice of a race announcer', trait: { name: 'In company', text: 'Weapons use less power near an ally.' },
    history: 'Light Airs sent eight boats out to race one Sunday. The wind was four knots stronger than forecast. Now the echo wants to hang all eight boats’ flags on the harbour rail again.',
    barks: { deploy: 'Good wind today. Sailing out.', kill: 'That one won’t finish the race.', hurt: 'I’m taking on water!', friendLost: 'One of our boats is missing.', death: 'Don’t wait for me at the harbour.' },
    later: [{ chapter: 5, line: 'I found seven of the boats’ flags folded in a drawer at Relay Four. I’m still looking for the blue one.' }, { chapter: 8, line: 'A child in the east wing is using the blue flag as a sail on the pond. I said the little hole was fine.' }, { chapter: 11, line: 'The child’s bringing the blue flag back this evening. Please leave a light on the harbour rail so I can count all eight.' }],
  },
  sudden_squall: {
    name: 'Sudden Squall', title: 'Voice from a broken broadcast', trait: { name: 'No warning', text: 'Walking uses less power.' },
    history: 'Sudden Squall was halfway through a storm warning when the signal failed. A wax cylinder at Relay Four holds the whole broadcast. The echo wants to hear the last ten seconds.',
    barks: { deploy: 'Coming up next: very heavy—', kill: 'And that should be the last—', hurt: 'We’re having some trouble with the—', friendLost: 'They’ll be back right after the—', death: 'Please stay with—' },
    later: [{ chapter: 5, line: 'I found the recording of my warning at Relay Four. I’ll need a finer needle to play it.' }, { chapter: 9, line: 'I’ve fitted the new needle. I’ll play the end of my warning as soon as I can get ten quiet seconds.' }, { chapter: 11, line: 'I finally heard the end of my warning. I said, “There’ll be a short silence. Please stay with us.”' }],
  },
  chance_of_rain: {
    name: 'Chance of Rain', title: 'Voice of the evening news', trait: { name: 'Measured', text: 'Weapons use less power.' },
    history: 'A porter left his coat at the station because Chance of Rain promised a dry day. The echo wants to give it back. Every morning it checks the odds of his train coming in.',
    barks: { deploy: 'Sixty per cent chance of rain.', kill: 'No chance of that one returning.', hurt: 'My chances just halved.', friendLost: 'I gave them a ninety per cent chance.', death: 'Please give the porter his coat.' },
    later: [{ chapter: 5, line: 'The porter may have worked at Relay Four. I’ll check the staff list under both spellings of his name.' }, { chapter: 8, line: 'I let the children at Meridian try on the porter’s coat. Three of them fit inside with room to spare.' }, { chapter: 11, line: 'The porter’s train won’t be coming tomorrow either. There’s a good chance of rain. You can borrow his coat.' }],
  },
  pressure_drop: {
    name: 'Pressure Drop', title: 'Voice from a diving bell', trait: { name: 'Used to being alone', text: 'The machine can take more hits. It aims better when alone.' },
    history: 'Four divers had an hour of air. Pressure Drop spent the hour promising them a rescue boat. Now the echo wants to raise their diving bell so the families can hear the last four minutes on tape.',
    barks: { deploy: 'Going down. Breathe on my count.', kill: 'It’s run out of air.', hurt: 'I’ve sprung a leak!', friendLost: 'I told them help was coming.', death: 'The boat’s nearly here. Keep talking.' },
    later: [{ chapter: 7, line: 'We found the diving bell under seven layers of rock at Old Saint Tarn. We’ll lift it out with the grave plates.' }, { chapter: 9, line: 'I’ve played the last four minutes of tape. The divers took turns telling me the rescue boat was nearly there.' }, { chapter: 11, line: 'Imperion will promise the families a quick death. I’ll tell them to breathe on my count, as the divers did. I don’t know how long it’ll take.' }],
  },
  clear_skies: {
    name: 'Clear Skies', title: 'Voice of the holiday programme', trait: { name: 'The long view', text: 'Sensors reach farther. Aim improves near an ally.' },
    history: 'Clear Skies promised four hundred picnickers that the wind would carry the furnace smoke out to sea. The wind turned, and they all died. The echo wants one clear afternoon to read their names on the radio.',
    barks: { deploy: 'I can see for twenty miles.', kill: 'That’s cleared the view.', hurt: 'I can barely see!', friendLost: 'I’ll add their name to the list.', death: 'I can see the sea from here.' },
    later: [{ chapter: 7, line: 'I’ll start by reading the names for listeners inland. I need two hundred miles of clear air to reach the coast.' }, { chapter: 9, line: 'We’ve got nine clear hours to reach the coast. I’ll read all four hundred names slowly. Please correct me if I get one wrong.' }, { chapter: 11, line: 'I’ve seen the names in the Counting House register. I’ll need another two miles of tape to record them all.' }],
  },
  steady_drizzle: {
    name: 'Steady Drizzle', title: 'Voice of the gardening hour', trait: { name: 'Good for the soil', text: 'The Eye shield recharges faster.' },
    history: 'Steady Drizzle used to tell gardeners how much rain to expect, down to the last drop. Now the echo wants to grow runner beans in the east wing at Vault Meridian, and save the seed for the children to plant next year.',
    barks: { deploy: 'Perfect weather for digging in.', kill: 'That one’s gone to compost.', hurt: 'I’m leaking. Fetch a bucket!', friendLost: 'We’ll plant something for them.', death: 'Please water the pot by the door.' },
    later: [{ chapter: 8, line: 'A child in the east wing planted a bean in the window box. She’s promised me the first red flower.' }, { chapter: 10, line: 'The bean pod will ripen on Friday. On Thursday they’re taking away the little girl who planted it.' }, { chapter: 11, line: 'I’ve moved the bean to a warmer window so the little girl can pick a pod before they take her away.' }],
  },
  red_sky: {
    name: 'Red Sky', title: 'Voice of a hill shepherd', trait: { name: 'Saves its strength', text: 'Weapons use much less power.' },
    history: 'Red Sky gives the hill forecast in rhyme, just as the shepherd did. The echo wants to find a missing ewe and bring her home. Between shots it listens for her cracked bell.',
    barks: { deploy: 'Clouds hang low, in we go.', kill: 'Sky turned red, one more dead.', hurt: 'Hail hits hard, badly scarred.', friendLost: 'Night comes on, one sheep gone.', death: 'I can hear her bell. She’s close.' },
    later: [{ chapter: 9, line: 'The smoke’s gone and the dawn is clear. I could hear that ewe’s bell a mile from here.' }, { chapter: 10, line: 'I heard the ewe’s bell down in the pit. Lend me a light and I’ll go down alone.' }, { chapter: 11, line: 'We’re due for frost tonight. I nearly shut the gate to keep the flock in. That would’ve left my missing ewe outside.' }],
  },
  the_first_bulletin: {
    name: 'The First Bulletin', title: 'Voice of the first warning', trait: { name: 'The original voice', text: 'Near an ally, this machine aims better and is harder to hit.' },
    history: 'The woman who read the first warning made tea for the night shift. The echo that speaks in her voice is still waiting for the night reader to take over so it can go home.',
    barks: { deploy: 'Good evening. Here is the news.', kill: 'I can confirm one enemy destroyed.', hurt: 'We apologise for the poor reception.', friendLost: 'We regret to announce a loss.', death: 'Your tea’s beside the switch.' },
    later: [{ chapter: 10, line: 'The night reader’s due at six. I can feel the cup warming my hands. I don’t have hands.' }, { chapter: 11, line: 'The night reader won’t be coming. I’ll read her bulletin too. Please stay indoors until you hear from me again.' }],
  },
};

// What each machine is for, in the shop.
const roles = {
  courier: 'A light runner. Quick, but easily broken.', lampman: 'A scout that finds hidden beasts.', drover: 'An all-rounder that can redline two turns in a row.', sexton: 'Repairs the frames near it.',
  breaker: 'Fights up close with a heavy ram.', steeplejack: 'A marksman that shoots best when it stands still.', overburden: 'Heavy guns and a very large battery.', foreman: 'The heaviest frame. Once a battle it reloads the frames around it.',
  tick: 'A scout that is hard to see.', rasp: 'Cheap and quick. Its bite heals it.', hiss: 'Spits from far away.', retch: 'An all-rounder whose spit splashes.', hum: 'Helps the beasts near it to heal.',
  gnash: 'Fights up close with an enormous jaw.', knell: 'Gives birth to Rasps when the beasts near it feed it their spare power. The young do not come home with you.', dirge: 'The largest beast. Slow and very hard to kill.',
  scud: 'A scout that folds for little power.', cirrus: 'Light and quick. It can swap places with a linked machine.', pileus: 'Fires from far back, through the machines in front.', virga: 'An all-rounder that keeps its Eye when others lose theirs.',
  stratus: 'Recharges the Eyes of the machines near it.', nimbus: 'Fights up close, and shocks everything around it when bitten.', anvilhead: 'Slow and heavy. It calls storms from far away.', arcus: 'The largest machine. It can call two storms a turn.',
};

export const story = { title: 'Digital Tempest', factions, acts, missions, places, contracts, goals, goalsBrief, risks, traits, named, roles };
