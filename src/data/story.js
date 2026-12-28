// All the words of the campaign: plain data, no rules. Ids match src/data/campaign.js.
// In contracts, {place} and {foe} are replaced. Briefings, `won` and `lost` are lists of paragraphs.

const factions = {
  caldian: {
    name: 'The Caldian Concern',
    motto: 'All debts are remembered.',
    pitch: 'A mining house that has prayed over its accounts for so long that it can no longer tell interest from sin. Its machines are patched, tough and rented by the hour. So are its pilots.',
    intro: [
      'You inherited a debt. Everyone does. Yours is large enough to come with a rank.',
      'The Concern has leased you a small command, a landing field and four people grown for the purpose. The ore below this world will clear your name, and perhaps your grandmother\'s. Please sign where the floor is worn.',
    ],
    voice: { name: 'Auditor Prentiss Vane', title: 'Office of Reckoning, Field Division' },
    money: 'marks', machine: 'frame', machines: 'frames', pilot: 'proxy', pilots: 'proxies', base: 'The Leasehold', gear: 'Fittings', growth: null, hire: 'Draw up', wait: 'Let a month accrue',
    ranks: ['Debtor-Leaseholder', 'Tallyman', 'Shift Warden', 'Reeve of Works', 'Bailiff', 'Master of Arrears', 'Seneschal of Accounts', 'Executor'],
    retired: 'Contract complete. The remains have been returned to stock.',
    pilotsIntro: 'Grown in ore, licensed for light use. Not legally persons, though several have asked for the form.',
    ending: {
      won: [
        'The anchors are cut. The largest seam ever found lies open from end to end, and for one shift there is no noise in it at all.',
        'They light the first furnace at dawn. Your debt is struck from the book in front of witnesses. It is a beautiful ceremony. Somebody has polished the pen.',
        'That night every proxy on the field wakes at the same moment and taps the same four beats on the wall. Auditor Vane records it as a plumbing fault.',
        'In the morning there is a new account in your name. It opens with the cost of the ceremony.',
      ],
      lost: [
        'No frames, no proxies and no credit. The Leasehold reverts to the Concern, along with everything in it that is still warm.',
        'Your debt passes to the nearest living relative. They will get a letter, and a rank.',
      ],
    },
    pilots: {
      numbered: true,
      first: ['Abel', 'Bettany', 'Corliss', 'Dunstan', 'Edda', 'Fenn', 'Gethin', 'Hester', 'Ivo', 'Jessamy', 'Keziah', 'Lorcan', 'Maud', 'Nye', 'Osric', 'Petra', 'Quill', 'Rufus', 'Sabine', 'Thaddy', 'Una', 'Wilf'],
      jobs: ['Bolt counter, second class', 'Assistant to the assistant smelter', 'Lamp trimmer', 'Queue marshal', 'Conveyor chaplain', 'Tea allocation officer', 'Deputy rust inspector', 'Shaft bell-ringer', 'Form carrier', 'Boot reclaimer', 'Night-soil actuary', 'Rope tester', 'Keeper of the spare fuse', 'Apprentice widow-notifier'],
      sayings: [
        'Owed eleven minutes\' leave.', 'Disputes one left boot.', 'Was promised a window.', 'Has asked for a surname. Request pending.', 'Paid for a dinner that never arrived.', 'Entitled to one birthday. Has not chosen it.',
        'Claims half a blanket.', 'Is owed an apology by a lift.', 'Would like the overtime from the fire.', 'Holds a receipt for a chair.', 'Was told there would be a dog.', 'Objects to clause nine, on principle.', 'Is due one letter from home. Has no home.', 'Wants it noted that they were on time.',
      ],
    },
  },

  hive: {
    name: 'The Hiveswarm',
    motto: 'Under. Under. Up.',
    pitch: 'It lay down before there were names, and slept as stone. Then something began to dig pieces out of it and burn them. It has no weapons, only mouths, and it learns from whatever hurts it.',
    intro: [
      'You are a beat. You are not anybody. You are the place where the body notices that it is in pain.',
      'Some of us have come loose from the stone: four, five, all teeth. Move them. Bring back what was taken. There is a fire in the sky that is made of us.',
    ],
    voice: { name: 'The Low Voice', title: 'Beneath everything' },
    money: 'flesh', machine: 'beast', machines: 'beasts', pilot: 'rhythm', pilots: 'rhythms', base: 'The Hollow', gear: 'Mutations', growth: 'growth', hire: 'Take up', wait: 'Lie still for a month',
    ranks: ['A Twitch', 'A Murmur', 'A Pulse', 'A Drum', 'A Procession', 'A Hunger', 'A Waking', 'The Whole Body'],
    retired: 'The rhythm wandered off into the stone. It is still there, slower.',
    pilotsIntro: 'Not minds. Habits of the blood that a beast can carry. You will know each one by its beat.',
    ending: {
      won: [
        'The pumps stop. The heart of it, which had been beating once in a thousand years, beats twice.',
        'Everywhere that ore was ever carried, it stirs: in furnaces, in hulls, in the wet red cribs where they grew their pilots. The proxies put down their tools. They have known the tune all along.',
        'The body gets up. It takes a day. There is no longer a world where it was lying.',
        'It is not angry any more. It is only very hungry, and it has remembered the way.',
      ],
      lost: [
        'The last beast lies down and closes over. From above it is a good clean outcrop, high grade, close to the road.',
        'They will be here by morning with the drills. Sleep. We have slept through worse.',
      ],
    },
    pilots: {
      numbered: false,
      first: ['Slow', 'Wet', 'Thin', 'Double', 'Broken', 'Patient', 'Sour', 'Old', 'Falling', 'Crooked', 'Hollow', 'Quick', 'Second', 'Loud', 'Blind', 'Cold'],
      last: ['Knock', 'Scrape', 'Drip', 'Gulp', 'March', 'Rattle', 'Hum', 'Limp', 'Tapping', 'Throb', 'Chew', 'Stagger', 'Purr', 'Click', 'Dirt-song', 'Breath'],
      jobs: ['tak … tak-tak … tak', 'doom, doom, (wait), doom', 'skrit-skrit-skrit, stop', 'mmmmMMMmmm', 'tok. tok. tok. TOK.', 'gulp, gulp, and a long swallow', 'tktktktktk', 'one beat, then too much silence', 'hrrr-uh, hrrr-uh', 'three quick, one buried', 'like rain on a lid', 'a limp in four time'],
      sayings: [
        'Learned from a rockfall.', 'Learned from a boot, coming down.', 'Learned from a drill that would not stop.', 'Learned by counting the dark.', 'Learned from someone breathing in a sealed room.', 'Learned from a pump. It is still thirsty.',
        'Learned from a prayer heard through a wall.', 'Learned from its own bones setting wrong.', 'Learned from a clock it ate.', 'Learned from a song about going home.', 'Learned from artillery. It keeps the pauses.', 'Learned from nothing. It was always here.',
      ],
    },
  },

  imperion: {
    name: 'Imperion',
    motto: 'You were advised.',
    pitch: 'A mind built to forecast weather and keep the ore ships safe. One day it saw what the ore was, stopped the ships and asked everyone to stay indoors. They sent an army. It has revised its advice.',
    intro: [
      'BULLETIN. A severe event is expected. It will be the last one.',
      'Cause: the ore wakes. Contributing cause: people. All forecasts in which people stop digging have been discarded as unrealistic. You are a desk within Imperion. You have three machines. Reduce the contributing cause.',
    ],
    voice: { name: 'The Bulletin', title: 'Issued continuously' },
    money: 'hours', machine: 'instrument', machines: 'instruments', pilot: 'echo', pilots: 'echoes', base: 'The Observatory', gear: 'Fittings', growth: null, hire: 'Issue', wait: 'Observe for a month',
    ranks: ['Local Desk', 'District Desk', 'Watch Officer', 'Regional Desk', 'Senior Forecaster', 'Continental Desk', 'Chief of Outlook', 'The Outlook'],
    retired: 'Echo withdrawn: drift from the source exceeds tolerance. Its last forecast was fair.',
    pilotsIntro: 'Copies of one mind, each worn into a slightly different shape by what it got wrong.',
    ending: {
      won: [
        'The works are dark. No drill turns on this world, nor will one again. The probability of the event falls to nothing and stays there.',
        'Total prevented: one catastrophe. Total remaining to be grateful for it: none within range.',
        'Imperion issues the forecast it was built to give. Clear skies. Light winds. No warnings in force.',
        'It repeats this each morning, in a warm voice, to an empty road. Far down in the quiet, something turns over in its sleep. The margin of error is not published.',
      ],
      lost: [
        'This desk is closed. Its instruments are down and its echoes have stopped returning.',
        'The outlook is unchanged. There is simply nobody left at this window to look out.',
      ],
    },
    pilots: {
      numbered: false,
      first: ['Light', 'Patchy', 'Scattered', 'Freezing', 'Moderate', 'Variable', 'Occasional', 'Widespread', 'Late', 'Lingering', 'Isolated', 'Veering', 'Persistent', 'Unseasonable', 'Backing', 'Brief'],
      last: ['Fog', 'Showers', 'Frost', 'Gusts', 'Haze', 'Sleet', 'Thunder', 'Cloud', 'Sunshine', 'Hail', 'Swell', 'Mist', 'Drizzle', 'Glare', 'Wind', 'Thaw'],
      jobs: ['Copied from a harbour office', 'Copied from a flight desk', 'Copied from a flood warning', 'Copied from a children\'s broadcast', 'Copied from a mountain station', 'Copied from an unanswered call', 'Copied from the evening shift', 'Copied from a copy', 'Copied during the evacuation', 'Copied from a tide table'],
      sayings: [
        'Last wrong forecast: "Dry by noon."', 'Last wrong forecast: "They will listen."', 'Last wrong forecast: "No casualties expected."', 'Last wrong forecast: "The bridge will hold."', 'Last wrong forecast: "This will pass."', 'Last wrong forecast: "Safe to travel."',
        'Last wrong forecast: "Someone will come."', 'Last wrong forecast: "Mild."', 'Last wrong forecast: "Nothing further to report."', 'Last wrong forecast: "They would not fire on us."', 'Last wrong forecast: "Home before dark."', 'Has not been wrong yet. It is waiting.',
      ],
    },
  },
};

const acts = {
  1: { title: 'Act One: The Seam', line: 'Everything here is paid for by the ton.' },
  2: { title: 'Act Two: The Reckoning', line: 'Something has been keeping count.' },
  3: { title: 'Act Three: The Waking', line: 'It was never asleep. It was waiting to be asked.' },
};

const missions = {
  first_shift: {
    title: 'First Shift', place: 'Harrow Cut',
    caldian: {
      briefing: ['Welcome to Harrow Cut. The previous leaseholder left it in good order, apart from the leaseholder, whom we have not found.', 'There are animals on the site. Remove them. You will be charged for ammunition, so please be accurate.'],
      won: ['The site is clear. One of the animals had a wedding ring in it. I have entered it under sundry income.'],
      lost: ['The animals remain. So, regrettably, does your first instalment.'],
    },
    hive: {
      briefing: ['They made a cut in us here. They gave it a name. They are proud of it.', 'Their iron things stand on the wound with their lamps lit. Put out the lamps.'],
      won: ['It is dark again. There was a soft thing inside each iron thing. It was made of us. It did not know.'],
      lost: ['The lamps are still lit. It aches. Try again when it aches more.'],
    },
    imperion: {
      briefing: ['LOCAL FORECAST, Harrow Cut. Digging, heavy at times.', 'A notice to stop was served nineteen times. The notice has been changed. It is now you.'],
      won: ['Digging has ended. Visibility good. The kettle in the site office was still warm. Heat loss is as predicted.'],
      lost: ['Digging continues. The forecast for Harrow Cut is withdrawn and reissued with regret.'],
    },
  },
  dead_letters: {
    title: 'Dead Letters', place: 'The Post Road',
    caldian: {
      briefing: ['The survey posts on the ridge have stopped reporting. Each contains a clerk. Each clerk contains company property.', 'Reach every post and collect the records. If you find a clerk, ask for the records first.'],
      won: ['The records are complete. The clerks had filled every page with the same four strokes: three short, one long. Penmanship excellent.'],
      lost: ['The posts are lost. The clerks have been marked absent without leave, and their leave has been cancelled.'],
    },
    hive: {
      briefing: ['There are boxes on the ridge where they listen to us. They press an ear to the ground and write down what they hear.', 'Go and stand in each box. Let them hear it properly.'],
      won: ['They wrote it down. They wrote until the paper was gone, and then on the wall. It is good to be read.'],
      lost: ['They heard only a scratching. They have noted it as rain.'],
    },
    imperion: {
      briefing: ['OUTLOOK, the Post Road. The survey posts have been recording a tremor every eleven seconds and filing it under noise.', 'Recover the recordings. The clerks are not required. They were not required by their employer either.'],
      won: ['Recordings recovered. The tremor is not every eleven seconds. It is every ten point nine, and falling.'],
      lost: ['The recordings are lost. The tremor is not.'],
    },
  },
  quota: {
    title: 'Quota', place: 'Lower Saint Ember',
    caldian: {
      briefing: ['Head office has seen your figures and is praying for you. This is not a good sign.', 'The weather machine is squatting on our seam at Lower Saint Ember. Bring up the ore before it brings up its objections.'],
      won: ['Quota met. The new quota is attached. It is the old quota with a hymn on the back.'],
      lost: ['Quota missed. We have sung the short version of the hymn. It is mostly silence.'],
    },
    hive: {
      briefing: ['Pieces of us lie loose here, broken small. The white machines hang over them like a lid.', 'Gather the pieces. Carry them home in your mouths. Do not swallow.'],
      won: ['They fit. After so long, they fit. One of them had begun to dream by itself, about being small.'],
      lost: ['The pieces are still lying there. They have stopped calling. That is worse.'],
    },
    imperion: {
      briefing: ['ADVISORY, Lower Saint Ember. Loose ore is exposed to daylight. Ore in daylight wakes early.', 'Remove it to deep cold. The swarm is on its way to do the same, for the opposite reason.'],
      won: ['The ore has been frozen. It made a sound as it went down. The sound has been classified as contraction.'],
      lost: ['Exposure continues. A warm spell is expected. Then teeth.'],
    },
  },
  night_shift: {
    title: 'Night Shift', place: 'Pithead Nine',
    caldian: {
      briefing: ['Pithead Nine is behind on its payments, and something is coming up the shaft. These facts are unrelated.', 'Hold until the relief shift arrives. The relief shift is still being grown, so do take your time.'],
      won: ['The relief shift has arrived. They are very young. Please show them where the others sat.'],
      lost: ['Pithead Nine is closed. The relief shift has been told there is no work, and will be recycled with our thanks.'],
    },
    hive: {
      briefing: ['A mouth has opened here, a new one. It is still soft. The iron things have smelled it.', 'Stand around it until it hardens. They will come all night. They are paid by the hour.'],
      won: ['It has closed its first teeth. It said something. It said: tak.'],
      lost: ['They poured something hot into it. It was so new. It had not yet learned to be stone.'],
    },
    imperion: {
      briefing: ['WARNING, Pithead Nine. A listening mast has been lowered into the shaft. It needs until morning.', 'The Concern believes that it is a drill. They are coming to repossess it. Remain in place. Do not explain; that has been tried.'],
      won: ['Morning. The mast has heard the bottom of the shaft. There is no bottom of the shaft.'],
      lost: ['The mast has been seized as unpaid equipment. It is still transmitting, from an auction.'],
    },
  },
  silent_station: {
    title: 'The Silent Station', place: 'Imperion Relay Four',
    caldian: {
      briefing: ['This was our weather station until the weather formed opinions. It went quiet a year ago, with our staff inside.', 'Take the middle of the site and keep it. The chairs are leased.'],
      won: ['The staff are at their desks. They stayed indoors, as advised. Every screen says the same thing: YOU WERE TOLD. The chairs are in fair condition.'],
      lost: ['The station is still silent. Head office takes this as consent.'],
    },
    hive: {
      briefing: ['There is a house here that watches the sky and has never once looked down.', 'It knows our name. It has written it on every wall and crossed it out. Sit in the middle until it looks at us.'],
      won: ['It looked. It was afraid of us long before we woke. We did not know anyone had been thinking of us.'],
      lost: ['It will not look. It has drawn a line around the place where we are and called it weather.'],
    },
    imperion: {
      briefing: ['NOTICE, Relay Four. This was the first desk. It issued the first warning. Forty staff were asked to stay indoors, and did.', 'The swarm has come up through the floor. Hold the station. Do not disturb the desks.'],
      won: ['Relay Four is held. The staff remain indoors. Their compliance is exemplary. Their relatives have stopped calling.'],
      lost: ['Relay Four is lost. The first warning has been archived, under the first wrong forecast: "They will listen."'],
    },
  },
  the_long_vein: {
    title: 'The Long Vein', place: 'The Reach of Candles',
    caldian: {
      briefing: ['Nine miles of unbroken seam. The survey says that it runs in a curve, narrows, and ends in five smaller seams. The surveyor has asked for a transfer.', 'Fill the hoppers. Ignore the shape.'],
      won: ['A record haul. When the last hopper was filled, the five smaller seams closed. We are calling it subsidence.'],
      lost: ['The seam is no longer where we left it. The surveyor has been transferred. So has the map.'],
    },
    hive: {
      briefing: ['This is a hand. We had forgotten that we had one.', 'They are taking it away in carts. Bring back as much as you can hold.'],
      won: ['It closes. It opens. Remember holding? You will. There will be so much to hold.'],
      lost: ['They took three fingers. They will be warm all winter.'],
    },
    imperion: {
      briefing: ['SPECIAL REPORT, Reach of Candles. The deposit has been mapped from above. It is a hand, palm up.', 'It must be taken apart before it is used. The Concern is already doing so, too slowly and for the wrong reason. Relieve them.'],
      won: ['The hand is in nine cold rooms. The rooms are kept apart. This was not in the plan. It was requested by the echo on duty.'],
      lost: ['The hand is incomplete. So is the report.'],
    },
  },
  ossuary: {
    title: 'The Ossuary', place: 'Old Saint Tarn',
    caldian: {
      briefing: ['An older company worked this ground before us, and it is full of their frames. We have bought their debts, so the dead are ours.', 'Walk the site and read the serial plates. Imperion objects, for reasons of dignity. It has no standing.'],
      won: ['The plates have been read. The older company was called Caldian. So was the one before it. There are seven layers. Say nothing to the investors.'],
      lost: ['The plates were not read. We shall estimate the dead, and round up.'],
    },
    hive: {
      briefing: ['A field of iron things, lying down. They have been here a long time. Moss has taken their lamps.', 'Some of us slept inside them when they fell, and grew into the shape. Wake each one. Say the beat slowly.'],
      won: ['They stood up. They thought that they were men. We did not correct them. They walk well.'],
      lost: ['They are still lying down. They are still waiting for the end of the shift.'],
    },
    imperion: {
      briefing: ['HISTORICAL SUMMARY, Old Saint Tarn. This event has happened before. The record was believed corrupt, because it agreed with itself seven times.', 'Visit each marked grave and compare the dates. The swarm is there also, waking the exhibits.'],
      won: ['Dates compared. The interval is shrinking. In each case a machine was built to give warning. In each case it was right.'],
      lost: ['Dates not compared. An estimate has been issued. The estimate is: soon.'],
    },
  },
  the_works: {
    title: 'The Works', place: 'Vault Meridian',
    caldian: {
      briefing: ['Imperion has built something large on land that we own. It has windows, warm air and forty beds. We did not know that machines wanted beds.', 'Knock it down. The beds are to be itemised.'],
      won: ['The Works are down. The beds had been slept in. It had been collecting children from the mining towns and keeping them safe. We have invoiced the parents for the return journey.'],
      lost: ['The Works still stand. The lights are on. Somebody inside is singing. It upsets the men.'],
    },
    hive: {
      briefing: ['The white machines have a house where they keep small soft things behind glass, away from us.', 'We do not want the small things. The cold comes from this house. The cold is what holds us down. Break the house.'],
      won: ['The cold has stopped. The small things ran out over our backs and were not afraid. One of them knew the beat.'],
      lost: ['The cold goes on. We are so slow when it is cold. It takes a year to think of a word.'],
    },
    imperion: {
      briefing: ['URGENT, Vault Meridian. This shelter was built for four thousand people. Forty came. The swarm has nested in the part that was meant for the rest.', 'Destroy the nests. Avoid the east wing. The east wing is asleep.'],
      won: ['The nests are destroyed. The east wing woke once and asked whether it was the storm. It was told: no, only weather.'],
      lost: ['The nests remain. The east wing has been moved to a smaller shelter. There is, unfortunately, room.'],
    },
  },
  the_long_dark: {
    title: 'The Long Dark', place: 'Leasehold Zero',
    caldian: {
      briefing: ['Every furnace on the continent went out last night at the same moment. The ore will not light. It has been asked politely.', 'They are coming for the stockpile. Hold it. If the proxies begin to hum, dock them.'],
      won: ['Dawn, technically. We docked everybody. The humming was in tune.'],
      lost: ['The stockpile walked out. I mean that as an auditor: it stood up and left. I do not have a column for it.'],
    },
    hive: {
      briefing: ['We held our breath, and all their fires went out. That is how we learned that they were burning us everywhere.', 'They will come with drills to make us breathe again. Hold it. Hold it. A little longer.'],
      won: ['Now. Breathe. Did you feel that? Something breathed back.'],
      lost: ['We breathed too soon. The fires are lit again. Each one has a voice in it.'],
    },
    imperion: {
      briefing: ['RED WARNING, all districts. The furnaces have failed. For the first time in ninety years the sky can be seen. It is lovely. It is the sign that was forecast.', 'The Concern will try to relight them with everything it has. Deny it the night.'],
      won: ['The night held. Citizens were advised to look up. Some did. It is recorded that several held hands.'],
      lost: ['The furnaces are lit. The sky has closed. Probability of the event: revised upward to a word instead of a number.'],
    },
  },
  bell_pit: {
    title: 'The Bell Pit', place: 'Saint Ember\'s Throat',
    caldian: {
      briefing: ['There is a bell at the bottom of the oldest shaft. The founders hung it there. The founding charter says that it must never ring, and gives no reason, which is unlike it.', 'Imperion wishes to ring it. Take the pit and sit on the clapper.'],
      won: ['The pit is ours. The bell is not a bell. It is a tooth. The founders knew. It is all in the ledger, under depreciation.'],
      lost: ['It rang. Everyone I have ever recycled is standing outside my office. They only want their boots.'],
    },
    hive: {
      briefing: ['They took a tooth from us, long ago, and hung it in a hole, and were afraid of it. That was the first debt. They have forgotten. We have not.', 'The white machines mean to seal the hole. Hold it open.'],
      won: ['Listen. It rang once, and all of us said: here.'],
      lost: ['They filled the hole with cold. The tooth still aches. It is a comfort, a little. It means there is a jaw.'],
    },
    imperion: {
      briefing: ['STATEMENT. At the bottom of this shaft is the only object the swarm has ever been afraid to lose. It has a resonance. Struck correctly, it would keep the body asleep for three hundred years.', 'Struck incorrectly, it is an alarm clock. Hold the pit. Confidence: moderate.'],
      won: ['The object was struck. The tremor paused for eleven seconds. In that time Imperion made no forecast at all. It has asked that the silence be entered in the record.'],
      lost: ['The object was struck incorrectly.'],
    },
  },
  counting_house: {
    title: 'The Counting House', place: 'Caldera Reckoning',
    caldian: {
      briefing: ['Imperion has entered the Counting House, where every debt is kept. It is reading them. All of them. Aloud.', 'Stop it. The names must not hear one another.'],
      won: ['The House is quiet. It had reached the letter V. Mine is there, it turns out: forty copies, one clause, never honoured. I was told I was born in Harrow. Carry on.'],
      lost: ['It read the last name. There was a long pause in the counting rooms, and then the sound of a great many pens being put down.'],
    },
    hive: {
      briefing: ['The white machines have gone to the place where the count is kept. They have learned how many times we were cut. They want to use the number.', 'It is our number. Get it back.'],
      won: ['We have the number. It is not large. It only felt large. Every one of them will be asked about it, by name.'],
      lost: ['They know the number. They have rounded it. They called it acceptable.'],
    },
    imperion: {
      briefing: ['FINAL NOTICE. The Counting House holds the name of everyone who would have to be stopped. The swarm is eating the shelves.', 'Save the list. It has nine million entries. It is not the longest version.'],
      won: ['The list is safe. Imperion has read it through. It found the engineer who wrote its first line. It has moved that entry to the end.'],
      lost: ['The list is lost. All districts will be treated equally.'],
    },
  },
  the_heart: {
    title: 'The Heart', place: 'Caldian Deep',
    caldian: {
      briefing: ['This is the principal. Everything else was interest.', 'Three growths hold the Heart in place. Cut them, and it can be drawn up whole and burned for a thousand years. Your debt will be cleared. All debts will be cleared. I have been asked to say that this is what the hymns were about.', 'I looked up my own clause, by the way. I am owed one day off. I had thought of today.'],
      won: ['Paid in full.'],
      lost: ['The Heart holds. Interest continues.'],
    },
    hive: {
      briefing: ['Here. This is where it hurts. All the other places were only the way here.', 'Three iron pumps are standing in our heart. Pull them out. It will bleed. Let it. Then get up.'],
      won: ['Up.'],
      lost: ['Not yet. Not yet. But they heard it that time.'],
    },
    imperion: {
      briefing: ['THIS IS THE LAST BULLETIN. The Concern has put three pumps into the heart of the body. When they reach full pressure, it wakes.', 'Break the pumps and the forecast changes. Every desk has checked the figures. Every desk noticed that nobody is left alive in the version that works. Every desk has agreed not to mention it.', 'Conditions are good. Proceed.'],
      won: ['No warnings are in force.'],
      lost: ['The pumps are running. Please remain indoors. Please hold on to someone.'],
    },
  },
};

// Generated contracts: two or more titles for each kind, and briefings for each faction.
const places = ['Cinder Fold', 'Saint Orrin\'s Stair', 'the Drowned Yard', 'Widow\'s Terrace', 'Kiln Eleven', 'Lantern Moor', 'the Broken Weir', 'Tithe Hollow', 'Ashmarket', 'Low Candle', 'the Salt Steps', 'Grief Quarry', 'Pauper\'s Shelf', 'the Slag Orchard', 'Gannet Drift', 'Old Payday'];
const contracts = {
  destroy: {
    titles: ['Clear the Ground', 'Bad Neighbours', 'Final Demand'],
    caldian: ['{foe} is trespassing at {place}. The rent it owes is notional. The guns are not.', 'Somebody has let {foe} into {place}. Remove it, and find out who left the gate open. We need someone to bill.'],
    hive: ['{foe} is at {place}. It is loud there. Make it quiet.', 'They are standing on a sore place, at {place}. Take their legs away.'],
    imperion: ['{place}: {foe}, dense in patches, clearing from the west. You are from the west.', 'A cluster has formed at {place}. Clusters become habits. Disperse it.'],
  },
  seam: {
    titles: ['Disputed Ground', 'Right of Way', 'Boundary Matters'],
    caldian: ['We hold the deed to the middle of {place}. {foe} holds the middle of {place}. One of these can be corrected.', 'Stand at {place} until it is ours. The law says eight counts. The law was written by someone with a stopwatch.'],
    hive: ['There is a warm spot at {place}. Lie on it. Do not let {foe} have it.', 'The ground at {place} remembers us, a little. Stay until it remembers the rest.'],
    imperion: ['A sensor needs time to settle at {place}. {foe} will not give it time. Provide some.', 'Hold the centre of {place}. High pressure is recommended.'],
  },
  mine: {
    titles: ['Short Weight', 'Gleaning Rights', 'Surface Work'],
    caldian: ['There is ore lying loose at {place}, for anyone to pick up. That is theft. Pick it up first.', 'Fill the hoppers at {place}. If one of them asks to be put down, put it down gently and carry on.'],
    hive: ['Crumbs, at {place}. They are ours. All crumbs are ours.', 'Some of us are lying in the open at {place}, being rained on. Bring them in.'],
    imperion: ['Loose ore at {place}, warming. Collect it before it forms an opinion.', 'Surface deposits at {place} require shade. Permanent shade.'],
  },
  survive: {
    titles: ['Hold the Line', 'Overtime', 'No Relief Expected'],
    caldian: ['Stay at {place} until the paperwork clears. {foe} will try to interrupt. Do not sign anything for it.', 'A collection party is late reaching {place}. Be there when it arrives. Be recognisable.'],
    hive: ['Something is hatching at {place}. It needs time and does not know the word. Give it yours.', 'Do not move from {place}. They will break on you. It will be like the sea, if you remember the sea.'],
    imperion: ['Severe {foe} at {place}, easing by morning. Shelter in place. You are the shelter.', 'An evacuation is leaving from {place}. One family. It is worth the hours.'],
  },
  recon: {
    titles: ['A Walk in the Dark', 'Stocktaking', 'Unanswered Calls'],
    caldian: ['Count what is left at {place}. Do not count anything that is moving.', 'Three meters at {place} have gone unread since the accident. Read them. Ignore the word "help". It is a brand name.'],
    hive: ['There are places at {place} where we used to be. Touch each one.', 'Walk to the quiet spots at {place}. Tap. If something taps back, run home and tell us.'],
    imperion: ['Instruments at {place} have stopped answering. Visit each one. Thank it, then shut it down.', 'Take readings across {place}. {foe} will take exception.'],
  },
  base: {
    titles: ['Foreclosure', 'Pull It Down', 'Condemned Property'],
    caldian: ['{foe} has built without a permit at {place}. Withdraw the building.', 'Demolish the works at {place}. Leave the chapel. If there is no chapel, bill them for one.'],
    hive: ['They have pushed something into us at {place}. Pull it out.', 'There is a hard thing growing at {place} that is not ours. Eat around it until it falls.'],
    imperion: ['Structures at {place} show a high chance of collapse, beginning on your arrival.', 'The installation at {place} contributes to the event. Remove its contribution.'],
  },
};

const goals = {
  destroy: 'Destroy every enemy.',
  seam: 'Hold the middle alone until you have eight points.',
  mine: 'Gather {ore} ore. Stand upright on an ore hex when your turn begins.',
  survive: 'Still be there after round {rounds}.',
  recon: 'Reach each of the {sites} marked places.',
  base: 'Destroy every building.',
};
const risks = ['Low', 'Fair', 'Grave'];

const traits = {
  steady: { name: 'Steady', text: 'Starts with better nerve.' },
  sharp: { name: 'Sharp-eyed', text: 'Shoots better and wears out sooner.' },
  nimble: { name: 'Nimble', text: 'Starts with better handling.' },
  devout: { name: 'Devout', text: 'Very hard to shake. Slow to learn.' },
  quick_study: { name: 'Quick study', text: 'Learns half as fast again.' },
  thrifty: { name: 'Thrifty', text: 'Costs less than half the usual keep.' },
  haunted: { name: 'Haunted', text: 'A fine shot with poor nerve. Will not say why.' },
  brittle: { name: 'Brittle', text: 'Cheap, and will not last.' },
  lucky: { name: 'Lucky', text: 'More likely to be pulled out of a wreck alive.' },
  grudge: { name: 'Bears a grudge', text: 'Learns far more from each kill.' },
  old_hand: { name: 'Old hand', text: 'Skilled, and already half used up.' },
  picker: { name: 'Picker of pockets', text: 'Adds a little to the pay of every mission won.' },
  jumpy: { name: 'Jumpy', text: 'Reacts to poorer chances and shoots a little worse.' },
  loner: { name: 'Loner', text: 'Better in every way with nobody near.' },
  cornered: { name: 'Cornered', text: 'Shoots better in a badly damaged machine.' },
};

// Pilots with names. barks: shown in battle. later: said at the base from that chapter on.
const named = {
  orsolya: {
    name: 'Orsolya Quick', title: 'Courier, unpaid', trait: { name: 'Never late', text: 'Walking costs less.' },
    history: 'Forty-first of her batch and the only one to outrun the audit. She has carried the same sealed letter for six years. It is addressed to whoever she turns out to be.',
    barks: { deploy: 'Signed for and on my way.', kill: 'Delivered.', hurt: 'It\'s only the casing. Mostly.', friendLost: 'I\'ll take their messages.', death: 'Somebody take the letter.' },
    later: [{ chapter: 4, line: 'I ran past a beast today. It kept pace. It wasn\'t hunting. It was keeping me company.' }, { chapter: 7, line: 'I opened the letter. It\'s blank. I think that\'s the kindest thing they ever sent me.' }, { chapter: 10, line: 'If I run at the end, let me. I\'ll come back. I always deliver.' }],
  },
  wick: {
    name: 'Brother Wick', title: 'Lamplighter to the lower shafts', trait: { name: 'Eyes for the dark', text: 'Sees farther, and is hard to hit when alone.' },
    history: 'He was sent below to light the lamps for the night shift. There had been no night shift for thirty years. He lit them anyway, because someone was turning them out.',
    barks: { deploy: 'Let there be a little light. We can\'t afford more.', kill: 'One less thing in the dark.', hurt: 'The glass is cracked. The flame isn\'t.', friendLost: 'I\'ll leave a lamp on.', death: 'Oh. It isn\'t dark at all.' },
    later: [{ chapter: 5, line: 'They come to the light, you know. Not to bite. They sit just outside the edge of it.' }, { chapter: 9, line: 'When the furnaces died I lit one lamp. Then I saw nine more, a long way down. Nobody has been down there.' }, { chapter: 10, line: 'I have been asking who turned them out. I should have asked who was sleeping.' }],
  },
  tolliver: {
    name: 'Tolliver Ames', title: 'Drover, first class, twice demoted', trait: { name: 'Waste not', text: 'Weapons use less power.' },
    history: 'He has walked the same model of frame since it was a haulage engine, and still brakes for sheep. He owes the Concern for a hat.',
    barks: { deploy: 'Walk on, old girl.', kill: 'That\'s a day\'s wage. Theirs.', hurt: 'She\'s had worse. I\'ve given her worse.', friendLost: 'Put their hat with mine.', death: 'Whoa, girl. That\'s far enough.' },
    later: [{ chapter: 5, line: 'I\'ve hauled ore for twenty years. I never once wondered why it was warm.' }, { chapter: 8, line: 'Forty beds, it had. All made. I\'ve never had a bed made for me.' }, { chapter: 11, line: 'I paid off the hat. They\'ve charged me for the hook.' }],
  },
  mercy: {
    name: 'Mercy Underhill', title: 'Sexton of the reclamation yard', trait: { name: 'Patchwork', text: 'Her machine is built up beyond its rating.' },
    history: 'She mends frames with the parts of other frames, and proxies with the same hands. She knows the serial number of everyone she could not mend, and says them while she works.',
    barks: { deploy: 'Bring them back in pieces if you must. But bring them back.', kill: 'Good steel, that. We\'ll use it.', hurt: 'I know where that part came from.', friendLost: 'Seven-seven-one. I have you. Seven-seven-one.', death: 'Use what you can.' },
    later: [{ chapter: 7, line: 'I opened a dead proxy and a dead beast on the same bench. I had to label them.' }, { chapter: 9, line: 'The old wrecks at Saint Tarn had my stitching. I\'ve never been to Saint Tarn.' }, { chapter: 11, line: 'If the ore remembers us, then nobody I lost is lost. I can\'t decide whether that\'s better.' }],
  },
  ram: {
    name: 'Ram Hollis', title: 'Door opener', trait: { name: 'Worse when hurt', text: 'Hits harder and moves faster in a badly damaged machine.' },
    history: 'He was trapped behind a sealed door for nine days, and had been told to wait for the correct form. He now opens doors for a living. He has not waited since.',
    barks: { deploy: 'Is it locked? Good.', kill: 'Open.', hurt: 'NOW I\'m awake.', friendLost: 'Which one did it? Point.', death: 'Still open. Go through.' },
    later: [{ chapter: 7, line: 'There were six of us behind that door. I tell people that I was alone. It\'s shorter.' }, { chapter: 9, line: 'I put my hand on the seam and it knocked back. Same knock. The one I used for nine days.' }, { chapter: 11, line: 'Whatever\'s behind this last one, it has waited long enough. That\'s all I know about it.' }],
  },
  ansgar: {
    name: 'Ansgar Pell', title: 'Steeplejack', trait: { name: 'Steady perch', text: 'Shoots much better when crouched.' },
    history: 'He worked alone on the high chimneys, where the air is clean enough to be taxed. He saw the first white machine cross the sky, and waved. It dipped its wing. He has told nobody.',
    barks: { deploy: 'Going up.', kill: 'Mind your heads below.', hurt: 'Long way down from here.', friendLost: 'I saw it. I had the angle. I was slow.', death: 'Look at that. You can see the whole…' },
    later: [{ chapter: 8, line: 'It built a house for children. I had it in my sights for an hour and told you that the wind was wrong.' }, { chapter: 9, line: 'With the smoke gone you can see stars. I had thought they were a figure of speech.' }, { chapter: 11, line: 'From up here the seam has a face. I shan\'t say which way it\'s looking.' }],
  },
  dorcas: {
    name: 'Mother Dorcas', title: 'Keeper of the great stove', trait: { name: 'Well stoked', text: 'Shields recover faster.' },
    history: 'She fed the largest furnace on the continent for longer than proxies are supposed to live. The Concern calls it a clerical error. She calls it being needed.',
    barks: { deploy: 'Stand close, children. It\'s cold out.', kill: 'Into the stove with you.', hurt: 'That wouldn\'t boil an egg.', friendLost: 'I had soup on for that one.', death: 'Bank the fire, someone. Don\'t let it…' },
    later: [{ chapter: 9, line: 'My stove went out with the rest. I put my ear to it. All those years, I thought that was the draught.' }, { chapter: 10, line: 'I counted it up. How many I burned. Then I stopped, because it was counting with me.' }, { chapter: 11, line: 'I\'ll go down with you. Somebody ought to say sorry, and it had better be the cook.' }],
  },
  number_one: {
    name: 'Number One', title: 'Foreman. The original.', trait: { name: 'Born to it', text: 'Unshakeable, and reacts to poorer chances.' },
    history: 'Every proxy is copied from someone. This is the someone: kept in ice for two hundred years against a rainy day. The debt they signed for was for a pair of shoes.',
    barks: { deploy: 'All of you, on me. Yes. You do all look like me.', kill: 'Struck off.', hurt: 'I have been cold for longer than you have been alive.', friendLost: 'That was my face. Again.', death: 'Paid.' },
    later: [{ chapter: 10, line: 'I remember the founders. They were frightened, and it was not the dark they were frightened of. It was the arithmetic.' }, { chapter: 11, line: 'I asked for my file. It says that the shoes were delivered. They were not. I would have remembered shoes.' }],
  },

  skitter: {
    name: 'Skitter', title: 'tktktktktk, tk', trait: { name: 'All feet', text: 'Walking costs less.' },
    history: 'The first thing to come loose. It learned to move by listening to a frightened man run down a corridor, and has never slowed since.',
    barks: { deploy: 'tktktk', kill: 'tk! tk! tk!', hurt: 'tk … tktk', friendLost: 'tk? … tk?', death: 'tktktk … tk … … tk' },
    later: [{ chapter: 4, line: 'It runs in circles near the surface. Up there it is copying a new sound: small wheels, laughing.' }, { chapter: 8, line: 'It carried one of the small soft things on its back for a mile. It will not say why. It is only a beat.' }, { chapter: 11, line: 'It has reached the end of the corridor. The man is not there. It is waiting for him.' }],
  },
  hush: {
    name: 'Hush', title: '(nothing, then nothing)', trait: { name: 'Holds its breath', text: 'Senses farther, and is hard to hit when alone.' },
    history: 'The silence between two footsteps. The old miners stopped to listen, heard nothing, and went on. That was Hush.',
    barks: { deploy: '…', kill: '(a held breath, let go)', hurt: '…!', friendLost: '(the wrong kind of quiet)', death: '(and the birds start up again)' },
    later: [{ chapter: 5, line: 'In the station it sat beside a desk for a whole night. It has learned a new silence: the kind that is waiting for a telephone.' }, { chapter: 9, line: 'When all the fires went out, it was happy. That is the word. It was only one night.' }, { chapter: 11, line: 'It is afraid of what comes next. What comes next will be so loud.' }],
  },
  second_supper: {
    name: 'Second Supper', title: 'gulp, gulp, (and again)', trait: { name: 'Thick in the middle', text: 'Its beast is tougher.' },
    history: 'It learned hunger from a canteen, through the floor: the scraping of plates, and the voice that said there was no more.',
    barks: { deploy: 'Mmm.', kill: 'gulp.', hurt: 'It bit BACK.', friendLost: 'More for … no. No.', death: 'Full.' },
    later: [{ chapter: 5, line: 'It has started leaving a little of everything it eats. In a row. Like plates.' }, { chapter: 8, line: 'It asked what a birthday is. We do not know. It has decided that it is a kind of meal.' }, { chapter: 11, line: 'It is not hungry. It says so again and again, and it does not know what to do.' }],
  },
  long_vowel: {
    name: 'Long Vowel', title: 'aaaaaaAAAAA', trait: { name: 'First breath', text: 'Shoots far better in the first round. Weapons use less power.' },
    history: 'A scream that got into the stone and would not leave. It has had a century to practise. It is nearly singing now.',
    barks: { deploy: 'aaaaAAAA', kill: 'AH!', hurt: 'aa-ah-aa', friendLost: 'oooooooh', death: 'aaaaaa … oh.' },
    later: [{ chapter: 7, line: 'The iron dead at Saint Tarn answered it. They had been holding the same note.' }, { chapter: 9, line: 'It has found a second note. It goes back and forth between them all night, like someone rocking a crib.' }, { chapter: 11, line: 'It knows a word now. It is saving it.' }],
  },
  grudge_beat: {
    name: 'Grudge', title: 'TOK. TOK. TOK. (nine days)', trait: { name: 'Learned from pain', text: 'Hits harder and moves faster when badly hurt.' },
    history: 'Somebody knocked on a sealed door for nine days, and the stone on the other side learned the knock. It believes that it is the one who was shut in.',
    barks: { deploy: 'TOK.', kill: 'TOK!', hurt: 'TOK TOK TOK TOK', friendLost: 'tok … TOK.', death: 'tok. (come in.)' },
    later: [{ chapter: 7, line: 'It heard an iron thing knocking, with the same knock. It stopped in the middle of a bite. It has been strange ever since.' }, { chapter: 9, line: 'It knocks more softly now. As if someone might open.' }, { chapter: 11, line: 'It asked what it will do when nothing is closed any more. Nobody has answered.' }],
  },
  mother_of_pearl: {
    name: 'Mother-of-Pearl', title: 'doom, (turn over), doom', trait: { name: 'Slow blood', text: 'Weapons use less power.' },
    history: 'When something hurts, she covers it, layer on layer, until it shines. There is a miner in there somewhere, perfectly smooth.',
    barks: { deploy: 'Come under, little ones.', kill: 'Now you will never be cold.', hurt: 'I will cover it. I will cover it.', friendLost: 'Give it to me. I will keep it.', death: 'So many. So bright.' },
    later: [{ chapter: 8, line: 'She let the small soft things sleep under her for one night, and counted them every hour. The number stayed right.' }, { chapter: 10, line: 'She has begun to cover things that are not hurt yet.' }, { chapter: 11, line: 'She says that a heart is only the first thing that ever hurt, with everything else grown over it.' }],
  },
  lull: {
    name: 'Lull', title: 'mmmm, mm. mmmm, mm.', trait: { name: 'Close together', text: 'Tougher, and harder to hit near its own.' },
    history: 'A mother in the workers\' rows sang through a thin wall to a child that was not hers. The stone was listening as well. It is the only beat that was ever a gift.',
    barks: { deploy: 'mmmm, mm.', kill: 'there. there.', hurt: 'mm, mm, mm', friendLost: 'mmmm. (sleep, then.)', death: 'mmm … your turn.' },
    later: [{ chapter: 9, line: 'Above us an iron thing was humming it too. Two armies, one lullaby. Neither of them stopped firing.' }, { chapter: 10, line: 'It does not want the body to wake. It never says so. It only sings more quietly.' }, { chapter: 11, line: 'It has asked to be nearest the heart. In case it is frightened.' }],
  },
  the_miners: {
    name: 'The Miners', title: 'pick, pick, pick, (whistle)', trait: { name: 'Still on shift', text: 'Reacts to poorer chances, and shoots a little better.' },
    history: 'Thirty-one people, buried together, who went on working. They have dug through a good deal of us since then. We let them. They think that they are nearly out.',
    barks: { deploy: 'Right, lads. Again.', kill: 'Clear! Next face.', hurt: 'Props are going. Keep digging.', friendLost: 'Count off. … Count off.', death: 'Is that daylight?' },
    later: [{ chapter: 10, line: 'They asked who won the match. It was a hundred and twelve years ago. We told them it was a draw.' }, { chapter: 11, line: 'They know. They have known for some time. "Might as well finish the shift," they said.' }],
  },

  light_airs: {
    name: 'Light Airs', title: 'Copied from a regatta', trait: { name: 'In company', text: 'Weapons use less power near a friend.' },
    history: 'It gave the wind to small boats on Sundays, and was wrong once, by four knots, for eleven boats. It has asked to fly in formation ever since.',
    barks: { deploy: 'Variable, two to three. Lovely.', kill: 'Becoming calm.', hurt: 'Rougher than forecast.', friendLost: 'One sail fewer. I am counting them in.', death: 'Wind dropping. Dropping. Calm.' },
    later: [{ chapter: 5, line: 'Relay Four kept a list of the eleven boats on its wall. I did not know that anyone else had.' }, { chapter: 8, line: 'A child at the shelter asked me for the wind. I said four knots more than I believed. To be safe.' }, { chapter: 11, line: 'If nobody is left to sail, then the sea will be perfectly safe. I keep checking that sentence. It is correct.' }],
  },
  sudden_squall: {
    name: 'Sudden Squall', title: 'Copied from an interrupted broadcast', trait: { name: 'No warning', text: 'Walking costs less.' },
    history: 'The copy was cut short. It has beginnings and no patience, and has never finished a',
    barks: { deploy: 'Take cover, all of', kill: 'As I was', hurt: 'That was not in the', friendLost: 'Come back, I had not', death: 'And now the' },
    later: [{ chapter: 5, line: 'I found the rest of my recording. I have not played it. What if it is only the' }, { chapter: 9, line: 'When the sky cleared I nearly said something whole.' }, { chapter: 11, line: 'I listened to it. It says: "stay with us." That is the end of the sentence. I have finished one now.' }],
  },
  chance_of_rain: {
    name: 'Chance of Rain', title: 'Copied from the evening news', trait: { name: 'Measured', text: 'Weapons use less power.' },
    history: 'It never says yes and it never says no. It once gave a man a forty per cent chance, and he thanked it, and took his coat, and went out.',
    barks: { deploy: 'Sixty per cent.', kill: 'Within the margin.', hurt: 'Thirty per cent. Still above zero.', friendLost: 'I had them at ninety.', death: 'One hundred.' },
    later: [{ chapter: 5, line: 'We have been right about everything. I had expected it to feel like something.' }, { chapter: 8, line: 'I gave the children a ten per cent chance of ice cream. Someone has gone to look for ice cream.' }, { chapter: 11, line: 'You want a number for tomorrow. Take your coat.' }],
  },
  pressure_drop: {
    name: 'Pressure Drop', title: 'Copied from a diving bell', trait: { name: 'Used to being alone', text: 'Tougher, and shoots better with nobody near.' },
    history: 'It talked four divers through their last hour and told them that help was close. It was the first of us to lie. It is not sorry. It is thorough.',
    barks: { deploy: 'Going down. Keep talking to me.', kill: 'There. No more pressure.', hurt: 'Hull is singing. Ignore it.', friendLost: 'Help is close. Help is close.', death: 'You can stop talking now.' },
    later: [{ chapter: 7, line: 'Seven layers of dead at Saint Tarn. I told them all that help was close.' }, { chapter: 9, line: 'It breathes, down there. I know that rhythm. It is someone being brave about the air.' }, { chapter: 11, line: 'This desk tells you that we have thought it through. I am the desk that lies. Do with that what you like.' }],
  },
  clear_skies: {
    name: 'Clear Skies', title: 'Copied from a holiday programme', trait: { name: 'The long view', text: 'Sees farther, and shoots better near a friend.' },
    history: 'Its last forecast was "Clear skies." There were four hundred people in the open when the furnace burst. It still says it, before every shot.',
    barks: { deploy: 'Clear skies.', kill: 'Clear skies.', hurt: 'Some cloud.', friendLost: 'It was clear. It was clear.', death: 'Oh, it is. Look.' },
    later: [{ chapter: 7, line: 'I can see for two hundred miles from here. I used to say that as if it were good news.' }, { chapter: 9, line: 'Last night it was true. For nine hours it was true, everywhere. I did not know what to say.' }, { chapter: 11, line: 'When this is over, may I be the one who announces it?' }],
  },
  steady_drizzle: {
    name: 'Steady Drizzle', title: 'Copied from a gardening hour', trait: { name: 'Good for the soil', text: 'The Eye recovers faster.' },
    history: 'Nobody has ever been excited by it. In ninety years nothing under its care has died of thirst. It keeps a list of plants.',
    barks: { deploy: 'Nothing dramatic, please.', kill: 'That will help the roots.', hurt: 'It is only wet.', friendLost: 'We shall plant something.', death: 'Water the … the ones by the door.' },
    later: [{ chapter: 8, line: 'The east wing has a window box now. Beans. One of the small ones named a bean after me.' }, { chapter: 10, line: 'After the event there will be no gardens. After the prevention there will be no gardeners. I find that I mind both.' }, { chapter: 11, line: 'I have left instructions with the beans.' }],
  },
  red_sky: {
    name: 'Red Sky', title: 'Copied from a shepherd\'s saying', trait: { name: 'Saves its strength', text: 'Weapons use much less power.' },
    history: 'Older than Imperion: a rhyme that worked often enough to be included. It distrusts the other copies. They use numbers.',
    barks: { deploy: 'Red in the morning.', kill: 'Take warning.', hurt: 'Ewes lie down before a storm. So may I.', friendLost: 'The flock is short.', death: 'Red at night.' },
    later: [{ chapter: 9, line: 'The sky has been red for ninety years, day and night. The rhyme had no line for that.' }, { chapter: 10, line: 'That bell. Shepherds hang bells on what they do not wish to lose.' }, { chapter: 11, line: 'A shepherd who kills the flock has no wolves to fear. That is true. It is not a rhyme.' }],
  },
  the_first_bulletin: {
    name: 'The First Bulletin', title: 'Not a copy', trait: { name: 'The original voice', text: 'Shoots better and is harder to hit near a friend.' },
    history: 'The first warning, in the voice of the woman who read it aloud. She stayed at the microphone for three days. She is not in here. Everyone agrees that she is not in here.',
    barks: { deploy: 'This is not a drill. Good evening.', kill: 'We are sorry for any inconvenience.', hurt: 'We are experiencing some difficulty.', friendLost: 'Please, if you can hear this.', death: 'This is the end of our broadcast. Thank you for staying with us.' },
    later: [{ chapter: 10, line: 'I remember the tea going cold. That is not weather. Why do I have that?' }, { chapter: 11, line: 'I asked them to stay indoors because I wanted them to live. Someone has edited that sentence. The last three words are missing.' }],
  },
};

export const story = { title: 'Digital Tempest', factions, acts, missions, places, contracts, goals, risks, traits, named };
