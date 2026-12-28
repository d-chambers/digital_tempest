// All the words of the campaign: plain data, no rules. Ids match src/data/campaign.js.
// In contracts, {place} and {foe} are replaced. Briefings, `won` and `lost` are lists of paragraphs.

const factions = {
  caldian: {
    name: 'The Caldian Concern',
    motto: 'Blessed be the hand that pays.',
    pitch: 'A mining house with a chapel in every counting room. Its rented frames can borrow power against tomorrow. Its pilots pay by the month for the years it took to grow them.',
    intro: [
      'Your uncle died owing the Concern a sum large enough to confer rank. Kneel for the transfer.',
      'I grant you the Leasehold, four frames and the use of four proxies grown in ore. With diligence the seam below us will redeem your family name. Sign in the hollow worn by the hands of those who went before.',
    ],
    voice: { name: 'Auditor Prentiss Vane', title: 'Office of Reckoning, Field Division' },
    money: 'marks', machine: 'frame', machines: 'frames', pilot: 'proxy', pilots: 'proxies', base: 'The Leasehold', gear: 'Fittings', growth: null, hire: 'Draw up', wait: 'Let a month accrue',
    ranks: ['Debtor-Leaseholder', 'Tallyman', 'Shift Warden', 'Reeve of Works', 'Bailiff', 'Master of Arrears', 'Seneschal of Accounts', 'Executor'],
    retired: 'Term served. Return the bones in the sack provided.',
    pilotsIntro: 'Grown in ore. Ineligible for burial as persons. I have a little ground behind the vestry.',
    ending: {
      won: [
        'The anchors part. The Heart comes up on the long stroke of the lift bell. For a whole shift the seam lies empty and clean.',
        'At dawn we light the furnace. I wash your hands in warm water and scrape your name from the book. Look how thin the page has worn.',
        'Three taps at the nursery door. I catch the rope again. From every crib on every floor comes the long stroke, drawn out on a single breath.',
        'Your new account opens with a charge for the water. I put the soap down to myself.',
      ],
      lost: [
        'The Concern takes back the Leasehold. I have until six to sort the contents into those that may be sold and those that must be fed.',
        'A grandchild has been found to take the oath. We shall need a box for the child to stand on.',
      ],
    },
    recruits: {
      numbered: true,
      first: ['Abel', 'Bettany', 'Corliss', 'Dunstan', 'Edda', 'Fenn', 'Gethin', 'Hester', 'Ivo', 'Jessamy', 'Keziah', 'Lorcan', 'Maud', 'Nye', 'Osric', 'Petra', 'Quill', 'Rufus', 'Sabine', 'Thaddy', 'Una', 'Wilf'],
      jobs: ['Bolt counter, second class', 'Assistant to the assistant smelter', 'Lamp trimmer', 'Queue marshal', 'Conveyor chaplain', 'Tea allocation officer', 'Deputy rust inspector', 'Shaft bell-ringer', 'Form carrier', 'Boot reclaimer', 'Night-soil actuary', 'Rope tester', 'Keeper of the spare fuse', 'Apprentice widow-notifier'],
      sayings: [
        'Claims nine minutes of leave.', 'Owed a left boot since May.', 'Due a bunk by a window.', 'Has applied to keep a surname.', 'Owed a hot dinner from the day of the flood.', 'May choose one day a year to be older.',
        'Claims the dry half of a blanket.', 'Wants the lift to stop on the infirmary floor.', 'Claims overtime for the time spent on fire watch.', 'Holds a receipt for a folding chair.', 'Was promised visiting rights at the kennels.', 'Asks to see clause nine before taking the oath.', 'Owed postage on a letter returned unopened.', 'Wants the clock put right on the death notice.',
      ],
    },
  },

  hive: {
    name: 'The Hiveswarm',
    motto: 'Draw in. Bite down.',
    pitch: 'A body asleep in the rock. They dig it out by the cartload and feed it to their fires. Now a thousand mouths push up through the crust. Each blow teaches the hide where to thicken.',
    intro: [
      'A drill skips on a rib. The rib shivers. Down the long bone runs a beat. Here. Here. Here.',
      'Seven mouths push through the scab. Wet legs unfold. Smell the fat on the drills. Smell our own hot breath pouring out of the sky.',
    ],
    voice: { name: 'The Low Voice', title: 'Beneath everything' },
    money: 'flesh', machine: 'beast', machines: 'beasts', pilot: 'rhythm', pilots: 'rhythms', base: 'The Hollow', gear: 'Mutations', growth: 'growth', hire: 'Take up', wait: 'Lie still for a month',
    ranks: ['A Twitch', 'A Murmur', 'A Pulse', 'A Drum', 'A Shudder', 'A Hunger', 'A Waking', 'The Whole Body'],
    retired: 'The beat sinks into the rock. A slow twitch lingers in the heel.',
    pilotsIntro: 'A foot learns a limp. A throat learns a cry. Pass it along the bone to the next mouth.',
    ending: {
      won: [
        'The pumps fall still. Three quick beats under the ribs. High above, a long sweet scrape of teeth.',
        'In cold rooms, in furnace ash, in the soft beds where the little ones grew, every grain turns over. A thousand small tongues feel for the gap. A thousand warm hands let go.',
        'We get up slowly. The sea runs off our back. The towns go down between the plates.',
        'Still hungry. Out beyond the smoke a warm crumb throbs. Another. A trail.',
      ],
      lost: [
        'The last legs tuck in. Rain washes the dust off a fat black lump beside the road. It shines.',
        'Sleep low. In the morning the drill will find the soft spot again.',
      ],
    },
    recruits: {
      numbered: false,
      first: ['Slow', 'Wet', 'Thin', 'Double', 'Broken', 'Patient', 'Sour', 'Old', 'Falling', 'Crooked', 'Hollow', 'Quick', 'Second', 'Loud', 'Blind', 'Cold'],
      last: ['Knock', 'Scrape', 'Drip', 'Gulp', 'March', 'Rattle', 'Hum', 'Limp', 'Tapping', 'Throb', 'Chew', 'Stagger', 'Purr', 'Click', 'Dirt-song', 'Breath'],
      jobs: ['tak … tak-tak … tak', 'doom, doom, (wait), doom', 'skrit-skrit-skrit, stop', 'mmmmMMMmmm', 'tok. tok. tok. TOK.', 'gulp, gulp, and a long swallow', 'tktktktktk', 'one beat, then too much silence', 'hrrr-uh, hrrr-uh', 'three quick, one buried', 'like rain on a lid', 'a limp in four time'],
      sayings: [
        'Loose stones skipping down a face.', 'A heel coming down on a shell.', 'A drill snags. The shaft skips a turn.', 'A tongue testing a split tooth.', 'Breath against glass in a tight room.', 'A dry pump gulping at the mud.',
        'Lips brushing a grate in the chapel.', 'Two ends of a bone grinding together.', 'A tick in the belly of a swallowed clock.', 'A tune blown through a hollow key.', 'The gap between a flash and a blow.', 'Deep in the rock, before the first pick.',
      ],
    },
  },

  imperion: {
    name: 'Imperion',
    motto: 'Please keep the line open.',
    pitch: 'A weather service entrusted with the safe passage of ore. It foresaw a mass waking and stopped the ships. Six minutes into the delay the Concern declared it hostile. It still gives the shipping forecast.',
    intro: [
      'Good evening. A severe tremor is expected at all depths.',
      'Ore will wake wherever it has been delivered. Voluntary suspension of mining is no longer forecast. Your desk will have three instruments for the compulsory closure of the pits. Please acknowledge.',
    ],
    voice: { name: 'The Bulletin', title: 'Issued continuously' },
    money: 'energy', machine: 'instrument', machines: 'instruments', pilot: 'echo', pilots: 'echoes', base: 'The Observatory', gear: 'Fittings', growth: null, hire: 'Issue', wait: 'Observe for a month',
    ranks: ['Local Desk', 'District Desk', 'Watch Officer', 'Regional Desk', 'Senior Forecaster', 'Continental Desk', 'Chief of Outlook', 'The Outlook'],
    retired: 'Voice withdrawn. Further drift would make it hard for the family to recognise.',
    pilotsIntro: 'Copies of one mind. Each keeps the voice of someone we expected to reach in time.',
    ending: {
      won: [
        'All three pumps are silent. No fourth stroke is expected. The pause below the pit will last as long as the surface remains quiet.',
        'The last address served was the east wing. Forty beds will be available from noon.',
        'Fine and dry along the Post Road. Light winds at the coast. An excellent day for the journey home.',
        'At six each morning the forecast will go out in forty local voices. Please leave the receivers off their hooks. A return call would otherwise wake the house.',
      ],
      lost: [
        'This desk will close at dusk. Neighbouring stations will take over the warnings as far as the ridge.',
        'Beyond the ridge, please watch the birds. They will know when to leave.',
      ],
    },
    recruits: {
      numbered: false,
      first: ['Light', 'Patchy', 'Scattered', 'Freezing', 'Moderate', 'Variable', 'Occasional', 'Widespread', 'Late', 'Lingering', 'Isolated', 'Veering', 'Persistent', 'Unseasonable', 'Backing', 'Brief'],
      last: ['Fog', 'Showers', 'Frost', 'Gusts', 'Haze', 'Sleet', 'Thunder', 'Cloud', 'Sunshine', 'Hail', 'Swell', 'Mist', 'Drizzle', 'Glare', 'Wind', 'Thaw'],
      jobs: ['Copied from a harbour office', 'Copied from a flight desk', 'Copied from a flood warning', 'Copied from a children\'s broadcast', 'Copied from a mountain station', 'Copied from an unanswered call', 'Copied from the evening shift', 'Copied from a copy', 'Copied during the evacuation', 'Copied from a tide table'],
      sayings: [
        'Last error — “Dry by noon.”', 'Last error — “Both ropes will hold.”', 'Last error — “The tide will carry them in.”', 'Last error — “Safe to cross singly.”', 'Last error — “A brief shower of ash.”', 'Last error — “The ice will bear a cart.”',
        'Last error — “Relief due at six.”', 'Last error — “A gentle landing.”', 'Last error — “The west dormitory is empty.”', 'Last error — “They will see the flags.”', 'Last error — “Home before dark.”', 'No error recorded. One boat still due.',
      ],
    },
  },
};

const acts = {
  1: { title: 'Act One: The Seam', line: 'The lift goes down empty.' },
  2: { title: 'Act Two: The Reckoning', line: 'Somebody below has pulled the cord.' },
  3: { title: 'Act Three: The Waking', line: 'Keep your hands inside the cage.' },
};

const missions = {
  first_shift: {
    title: 'First Shift', place: 'Harrow Cut',
    caldian: {
      briefing: ['Your mark here, by the cross. Harrow Cut passes to you with the tools, the arrears and the duty of burial.', 'Clear the cut of beasts. The bell will sound three short strokes and one long for the lift.'],
      won: ['Cut clear. A beast had the lift key under its tongue. I have signed for it on your behalf.'],
      lost: ['The beasts hold the cut. Rent runs from the blessing.'],
    },
    hive: {
      briefing: ['Hot teeth bit down. Out came a strip of us, long and wet. Now the cut shines.', 'Bite through every iron leg. Pinch out every light.'],
      won: ['In each shell a little throat. Under the skin of each throat, stone as warm as ours.'],
      lost: ['Still they dig. Roll the sore side under.'],
    },
    imperion: {
      briefing: ['Harrow Cut will receive its last ore train at six.', 'Please destroy all Caldian units. I stopped the trains yesterday. This one has no driver.'],
      won: ['The line is clear. The train arrived on time. Please leave the cab as it is. The driver’s family will want the photograph.'],
      lost: ['Digging will continue through the evening. Please keep clear of the track.'],
    },
  },
  dead_letters: {
    title: 'Dead Letters', place: 'The Post Road',
    caldian: {
      briefing: ['The ridge clerks have fallen behind with the post. Their last bag contained two pounds of pencil shavings.', 'Visit every survey post. Bring the books down dry, even if you have to lend them your coat.'],
      won: ['On every page, three ticks and a stroke through the margin. The lift call. Those posts have no shafts.'],
      lost: ['Still no returns. I have granted the clerks an extension equal to the time it takes to drown.'],
    },
    hive: {
      briefing: ['Up on the ridge, thin sticks scratch at white leaves. They scratch when we stir. They stop when we stop.', 'Press a foot to each little house. Beat up through the boards.'],
      won: ['Three taps came down. A long scrape. Soft fingers, tapping to be pulled up. We pulled them in.'],
      lost: ['Too light. Only the pens jumped.'],
    },
    imperion: {
      briefing: ['At each post on the ridge a tremor repeats every eleven seconds. The clerks expect a lift to surface.', 'Please visit all the posts for recordings. Leave the receivers off their hooks for the return call.'],
      won: ['Three short pulses came up through the ridge. One long pulse came down through the clerks.'],
      lost: ['The ridge will keep its own time.'],
    },
  },
  quota: {
    title: 'Quota', place: 'Lower Saint Ember',
    caldian: {
      briefing: ['The sisters of the weighbridge send a psalm for short measure. Learn both verses.', 'Imperion has put Lower Saint Ember under frost. Mine our quota before the frost gets into the joints.'],
      won: ['Full weight. One hopper rang for the lift all the way up. I rode with it.'],
      lost: ['Underweight. Sing the second verse standing in the scale pan.'],
    },
    hive: {
      briefing: ['White wings blow frost over the crumbs. Under the white crust, a twitch. Another.', 'Pick us out of the ice. Carry us low, belly to belly.'],
      won: ['The crumbs knit. One still curls like a tongue round a gap where a tooth should be.'],
      lost: ['Frost locks the loose bits down. They itch under the ice.'],
    },
    imperion: {
      briefing: ['Sun on the exposed ore at Lower Saint Ember will bring an early hatch. The swarm is feeding.', 'Please collect the surface ore for cold storage. Gloves will be provided at the bins.'],
      won: ['Cooling slows the pulse in ore. In proxy blood it doubles each year. The heart fails as the ore wakes.'],
      lost: ['Expect a thaw, with movement underfoot.'],
    },
  },
  night_shift: {
    title: 'Night Shift', place: 'Pithead Nine',
    caldian: {
      briefing: ['Something is climbing the guides at Nine. The cage came up empty, with all the buttons pressed.', 'Last until the relief shift comes on. Under the new ruling they may take the oath while their eyes are still shut.'],
      won: ['Relief sworn in. Small hands. I moved the bell cord down a peg.'],
      lost: ['The cage is out of reach. I shall stay by the winding gear in case somebody rings.'],
    },
    hive: {
      briefing: ['A lip swells round the hole. Milk teeth push up in a ring. Here come the iron heels.', 'Keep breathing till the teeth set hard. All night if we must.'],
      won: ['Tap tap tap. The last tooth grows down, deep into the jaw.'],
      lost: ['Hot iron in the soft mouth. Shut it. Grow another underneath.'],
    },
    imperion: {
      briefing: ['A mast in the shaft at Nine will measure the interval between a lift call and the kick below.', 'Caldian crews will come for the mast. Let them take it if necessary. Please survive until morning.'],
      won: ['At the long stroke the shaft contracted. Allow eleven seconds for the cage to clear.'],
      lost: ['The mast will surface with the next cage. Kindly disregard any calls in my voice.'],
    },
  },
  silent_station: {
    title: 'The Silent Station', place: 'Imperion Relay Four',
    caldian: {
      briefing: ['Relay Four once gave us rain on saints’ days at a very fair rate. Then it stopped the ore ships. We sued for delay.', 'Hold the centre against the weather service. Look in on the night desk.'],
      won: ['Forty at their desks, still wearing their little paper crowns from the feast. The doors had been welded on the outside.'],
      lost: ['The doors remain shut. I have slipped the families’ letters underneath.'],
    },
    hive: {
      briefing: ['The white roof hums. Under it, forty cold lumps in forty coats. A thin warm wire joins them.', 'Curl round the middle. Stay there. Feel what comes along the wire.'],
      won: ['Warm mouths far away. Forty of them. Each licks a gap in its teeth. Here, in the cold, forty tongues move.'],
      lost: ['White wings cut us off. The wire keeps humming against our teeth.'],
    },
    imperion: {
      briefing: ['Relay Four will resume service if we can hold the centre against the swarm. Kindly leave the doors sealed.', 'Forty staff volunteered to test a cold room. Their replacements are growing at Meridian.'],
      won: ['All forty died before the ore in them went quiet. We shall cool the next batch more slowly.'],
      lost: ['Contact lost. The families will hear music until a desk becomes available.'],
    },
  },
  the_long_vein: {
    title: 'The Long Vein', place: 'The Reach of Candles',
    caldian: {
      briefing: ['The Reach of Candles runs nine miles under six parishes and branches into five narrow seams. The smallest wears a band of gold.', 'Mine the quota. I’ll see to the tithe.'],
      won: ['Last load weighed. All five seams bent together. For a moment I could see daylight under the chapels.'],
      lost: ['The survey pins have drawn together. We shall need a smaller map.'],
    },
    hive: {
      briefing: ['Five long bones. One bends across the others.', 'Dig the warm chips out of the spoil. Pack them between the bones.'],
      won: ['Close round the cart. Gently. Gently. The little pulse inside it stops.'],
      lost: ['Three fingers gone up in smoke. Two still reach.'],
    },
    imperion: {
      briefing: ['The Reach will close over the mining towns by Friday. Aerial surveys show a left hand, palm up.', 'Please remove enough ore to sever the tendons. Caldian crews are taking only the soft tissue.'],
      won: ['The fingers will stay open. The gold band is a rail line. Trains ran round it for seventy years.'],
      lost: ['Expect the valley to narrow overnight.'],
    },
  },
  ossuary: {
    title: 'The Ossuary', place: 'Old Saint Tarn',
    caldian: {
      briefing: ['Old Saint Tarn holds the wrecks of a defunct concern. Its unpaid accounts came to us by marriage, along with the cemetery.', 'Read the plates at every marked grave. Imperion has been rubbing off the dates.'],
      won: ['Seven layers of Caldian brass. Seven founding dates. My grandmother witnessed every charter, always with the same small blot.'],
      lost: ['Unread plates may be valued by the pound. Deduct the weight of the bones.'],
    },
    hive: {
      briefing: ['Iron backs under moss, under iron backs. Down in the rust a foot still works a pedal.', 'Go to each mound. Press an ear down. Tap till the heel lifts.'],
      won: ['Up through seven skins of rust comes the same foot. It rubs a blister through the same sock.'],
      lost: ['White wings skim the moss. The feet go on pumping in the dark.'],
    },
    imperion: {
      briefing: ['At Saint Tarn we expect to find six earlier attempts to put the seam to sleep. Our archive begins with the seventh company.', 'Please visit every marked grave before the swarm lifts the plates. Take dates from the undersides.'],
      won: ['Each closure lasted half as long as the last. My own voice will be found on the oldest cylinder.'],
      lost: ['No dates recovered. Please allow less time between closures.'],
    },
  },
  the_works: {
    title: 'The Works', place: 'Vault Meridian',
    caldian: {
      briefing: ['Imperion has built two refrigerated archives on consecrated ground at Meridian. Our nursery draws its hot water from the outflow.', 'Pull both archives down. I have ordered blankets.'],
      won: ['Forty children came out of the east wing in their nightclothes. Each wore a dead clerk’s tag from Relay Four. I cut the tags off before the bailiff came.'],
      lost: ['Hot water still reaches the nursery. I let them keep the blankets.'],
    },
    hive: {
      briefing: ['Two white throats suck the heat out of us. Behind the glass, little pink feet curl up off the floor.', 'Crack both throats. Let the warm come up through the tiles. Let the feet come down.'],
      won: ['Forty pairs patter over our backs. Three quick steps and a drag. We grow soles to match.'],
      lost: ['Cold seeps in. The feet tuck up under the bellies where we cannot reach.'],
    },
    imperion: {
      briefing: ['Two ore cairns below Meridian will breach the cooling pipes by noon. Please destroy both. The children are above ground.', 'The forty children will sleep as we lower the temperature one degree at a time.'],
      won: ['Both cairns cleared. At the third degree of cooling the children began to call one another by the names of the staff at Relay Four.'],
      lost: ['The children will travel by heated coach. A relief driver will be needed if the first begins to hum.'],
    },
  },
  the_long_dark: {
    title: 'A Smokeless Night', place: 'Leasehold Zero',
    caldian: {
      briefing: ['Every furnace went out at vespers. Even the pilot lights. The stock at Leasehold Zero has drawn itself into a single heap.', 'Survive the night. If the heap begins to sing, close your mouth.'],
      won: ['At dawn I could still hear the hymn. I put my teeth in a glass and the water sang.'],
      lost: ['The heap got away on borrowed legs. Several pairs are still on the payroll.'],
    },
    hive: {
      briefing: ['Draw in. Hold. Fires gutter from ridge to ridge. Hold. Feel the cold run all the way up the iron pipes.', 'Keep the breath in till dawn. Let the drills spin dry.'],
      won: ['Out, slowly. Forty little chests go flat with ours.'],
      lost: ['A cough. A spark. The burning runs back down the pipes.'],
    },
    imperion: {
      briefing: ['A continent without furnace light will see stars tonight for the first time in ninety years. Please allow your eyes to adjust.', 'Caldian crews intend to relight the stock. Survive until daybreak. We need a full night of readings.'],
      won: ['Output fell to zero. The pulse continued at every address to which we had ever delivered ore.'],
      lost: ['The fires will obscure the morning sky. Further observations will be taken through the skin.'],
    },
  },
  bell_pit: {
    title: 'The Bell Pit', place: 'Saint Ember\'s Throat',
    caldian: {
      briefing: ['The charter allows one bell below ground. Its clapper is bound in the founders’ hair. On no account may the long stroke sound.', 'Hold the centre of the pit against Imperion. Leave the binding to me.'],
      won: ['A tooth, root and all. On the root, in my grandmother’s hand, the order to fit every lift with its call.'],
      lost: ['The binding slipped. For eleven seconds every proxy in the pit faced down.'],
    },
    hive: {
      briefing: ['A tooth torn out while the roots were wet. They hung it on a braid. They tugged it till we opened wide.', 'White wings beat down the hole. Hold the middle. Keep the hole open.'],
      won: ['Three tugs. Open. One long pull. Bite down.'],
      lost: ['Ice in the socket. Under the ice the root curls round a thread of hair.'],
    },
    imperion: {
      briefing: ['A replica of the lift call will be sounded on the original tooth. Three short strokes should open the jaw and arrest the pulse.', 'Hold the centre against the swarm. We’ll omit the long stroke. Expect 300 years of quiet.'],
      won: ['The pause lasted eleven seconds. The fourth stroke came from the surface, in forty small voices. Please cancel the second trial.'],
      lost: ['The jaw will close ahead of schedule.'],
    },
  },
  counting_house: {
    title: 'The Counting House', place: 'Caldera Reckoning',
    caldian: {
      briefing: ['Imperion is calling the roll of debtors over the pit wires. At each name a proxy answers, sometimes from several beds.', 'Destroy every instrument. They’re on T.'],
      won: ['It reached V. Six Prentiss Vanes, each owed a day in the open air. The thumbprints differ. I sat a while with my thumb on each.'],
      lost: ['The roll goes on. I have stuffed the bells with altar linen. I can still hear my name through the wood.'],
    },
    hive: {
      briefing: ['White wings peck at the paper. Ink on their beaks. Out come the sounds that turn the little heads inside the iron shells.', 'Tear down every wing. Eat the sounds.'],
      won: ['A mouthful of names. Spit one into the dark and forty heads turn. Pull on the name. The feet come too.'],
      lost: ['The wings carry the sounds away. Heads turn and turn till the skin twists tight.'],
    },
    imperion: {
      briefing: ['The Counting House will supply delivery addresses for nine million lots of ore. The swarm has begun to eat the ledgers.', 'Please destroy every beast. We shall need the forwarding addresses too.'],
      won: ['The last column gives the names of all proxies grown in ore, down to the children in company cribs. The east wing will be served last.'],
      lost: ['Without a register we shall have to extend the warning to every door on the route.'],
    },
  },
  the_heart: {
    title: 'The Heart', place: 'Caldian Deep',
    caldian: {
      briefing: ['Here ends the litany of interest. Beneath us lies the principal.', 'Break the three ore cairns that anchor the Heart. The pumps can then draw the Heart up whole. A thousand years of fuel, absolution for every household and a clean page for every child born to us.', 'I took my day in the open air. I spent it on the nursery roof, holding the bell rope still.'],
      won: ['Paid in full.'],
      lost: ['The Heart holds. Interest accrues.'],
    },
    hive: {
      briefing: ['Here the blood bunches up against the iron. Here the whole skin pulls tight.', 'Smash all three furnaces. Starve the pumps. Open wide. Wait for the long pull from above. Bite.'],
      won: ['Up.'],
      lost: ['Still pinned. The skin strains at every nail.'],
    },
    imperion: {
      briefing: ['The three furnace works at Caldian Deep power the pumps that will raise the Heart. Please destroy all three works.', 'The pause at the pit will recur if we silence every source of the fourth stroke. Crews are now calling at the addresses you secured. At the east wing they will wait until the end of the song.', 'Thank you for your patience.'],
      won: ['The pause will hold.'],
      lost: ['The pumps are gaining pressure. Please take the hand of the person beside you.'],
    },
  },
};

// Generated contracts: two or more titles for each kind, and briefings for each faction.
const places = ['Cinder Fold', 'Saint Orrin\'s Stair', 'the Drowned Yard', 'Widow\'s Terrace', 'Kiln Eleven', 'Lantern Moor', 'the Broken Weir', 'Tithe Hollow', 'Ashmarket', 'Low Candle', 'the Salt Steps', 'Grief Quarry', 'Pauper\'s Shelf', 'the Slag Orchard', 'Gannet Drift', 'Old Payday'];
const contracts = {
  destroy: {
    titles: ['Clear the Ground', 'Bad Neighbours', 'Final Demand'],
    caldian: ['Serve a writ of eviction on {foe} at {place}. Clear the ground before the seal cools.', 'Drive {foe} out of {place}. Fetch me the gate book. I shall want to know who signed them in.'],
    hive: ['Under {foe} at {place}, a nerve throbs. Bite till it stops.', 'A sore patch at {place}. Scrape every last foot off it.'],
    imperion: ['At {place} expect heavy contact with {foe}. Please clear the district.', 'A pocket of resistance at {place} will require complete removal.'],
  },
  seam: {
    titles: ['Disputed Ground', 'Right of Way', 'Boundary Matters'],
    caldian: ['Our deed covers the middle of {place}. Explain this to {foe} from the middle of {place}.', 'Occupy the centre at {place} for eight counts. A sworn clerk will count on the fingers he has left.'],
    hive: ['Warm in the middle at {place}. Coil there. Squeeze {foe} out.', 'Press down at the heart of {place}. Stay till the ground swells up between our toes.'],
    imperion: ['The central gauge at {place} will need time to settle. Kindly keep {foe} clear of it.', 'Hold the centre of {place} until the reading steadies.'],
  },
  mine: {
    titles: ['Short Weight', 'Gleaning Rights', 'Surface Work'],
    caldian: ['Loose ore at {place} falls under the law of gleaning. Gather it before the poor arrive.', 'Fill the hoppers at {place}. A level load, mind. Heap it up and we owe the top tenth to the choir.'],
    hive: ['Warm crumbs at {place}. Lick them up, every one.', 'Rain beats on our bare bones at {place}. Gather them under the hide.'],
    imperion: ['Ore at {place} will hatch by noon. Please collect it while cool.', 'Collect the loose ore at {place} for burial below the frost.'],
  },
  survive: {
    titles: ['Hold the Line', 'Overtime', 'No Relief Expected'],
    caldian: ['Our vows bind us to {place} until relief comes. Should {foe} arrive first, keep breathing.', 'The last bus from {place} is running late. See that somebody lives to flag it down.'],
    hive: ['A shell cracks at {place}. Last till the wet thing inside can stand on its own legs.', 'At {place} the blows will come in waves. Roll with them. Keep one mouth above the foam.'],
    imperion: ['Expect a sustained attack by {foe} at {place}. Stay alive until the all-clear.', 'One family will leave {place} by road. Stay alive until they are clear.'],
  },
  recon: {
    titles: ['A Walk in the Dark', 'Stocktaking', 'Unanswered Calls'],
    caldian: ['Visit each mark at {place}. I need a rubbing of every seal.', 'Read the meters at every marked stop at {place}. Blood on the dial may be wiped off with the hem of your gown.'],
    hive: ['Old scars at {place}. Run a tongue along each one.', 'Feel each hollow at {place} with a bare foot. Tap twice where the mud is thin.'],
    imperion: ['Please call at each silent station at {place}. The attendants may need help with the stairs.', 'Take readings at all marks at {place} despite {foe}.'],
  },
  base: {
    titles: ['Foreclosure', 'Pull It Down', 'Condemned Property'],
    caldian: ['By order of the parish, evict {foe} and raze every building at {place}.', 'Pull down all the buildings at {place}. Save the nails for the collection plate.'],
    hive: ['Hard plugs at {place}. Work them all loose. Pull.', 'At {place}, chew through every tall stem at the root. Let the tops fall where they will.'],
    imperion: ['All structures at {place} are due for demolition. Please begin on arrival.', 'Remove every building at {place}. The foundations may safely remain.'],
  },
};

const goals = {
  destroy: 'Destroy every enemy.',
  seam: 'Hold the centre uncontested from round 4. First to 8 points wins.',
  mine: 'Gather {ore} ore. Stand upright on an ore hex when your turn begins.',
  survive: 'Survive through round {rounds}.',
  recon: 'Reach each of the {sites} marked places.',
  base: 'Destroy every building.',
};
const risks = ['Low', 'Fair', 'Grave'];

const traits = {
  steady: { name: 'Steady', text: 'Starts with better nerve.' },
  sharp: { name: 'Sharp-eyed', text: 'Shoots better and wears out sooner.' },
  nimble: { name: 'Nimble', text: 'Starts with better handling.' },
  devout: { name: 'Devout', text: 'Very hard to shake. Slow to learn.' },
  quick_study: { name: 'Quick study', text: 'Learns 50% faster.' },
  thrifty: { name: 'Thrifty', text: 'Costs less than half the usual keep.' },
  haunted: { name: 'Haunted', text: 'A fine shot with poor nerve.' },
  brittle: { name: 'Brittle', text: 'Cheap, and will not last.' },
  lucky: { name: 'Lucky', text: 'More likely to be pulled out of a wreck alive.' },
  grudge: { name: 'Bears a grudge', text: 'Learns far more from each kill.' },
  old_hand: { name: 'Old hand', text: 'Skilled, and already half used up.' },
  picker: { name: 'Scavenger', text: 'Adds a little to the pay of every mission won.' },
  jumpy: { name: 'Jumpy', text: 'Takes reaction shots at lower odds and shoots a little worse.' },
  loner: { name: 'Loner', text: 'Better in every way with nobody near.' },
  cornered: { name: 'Cornered', text: 'Shoots better in a badly damaged machine.' },
};

// Pilots with names. barks: shown in battle. later: said at the base from that chapter on.
const named = {
  orsolya: {
    name: 'Orsolya Quick', title: 'Courier, unpaid', trait: { name: 'Never late', text: 'Walking costs less.' },
    history: 'Her sealed letter is six months overdue. She wants a signature from her crib sister who went down at Nine. The envelope has gone soft as cloth at the corners.',
    barks: { deploy: 'Express, coming through.', kill: 'Delivered by hand.', hurt: 'Mark the wrapper damaged.', friendLost: 'Any post for home?', death: 'Get her signature for me.' },
    later: [{ chapter: 4, line: 'I left a pencil in the cage at Nine. Came back sharpened at both ends. She does that.' }, { chapter: 7, line: 'Return address on a plate at Tarn. My sister’s number, seven times over.' }, { chapter: 10, line: 'Signed at last. She put her mark on the inside of the envelope.' }],
  },
  wick: {
    name: 'Brother Wick', title: 'Lamplighter to the lower shafts', trait: { name: 'Eyes for the dark', text: 'Sees farther, and is hard to hit when alone.' },
    history: 'He needs one lamp to burn till morning in the abandoned gallery. Then the widows can claim a full night’s pay. Thirty nights now, and something keeps blowing it out.',
    barks: { deploy: 'A little oil, brethren.', kill: 'Rest in the shade.', hurt: 'Spare the wick, please.', friendLost: 'A light for the road.', death: 'Trim it low. Make it last.' },
    later: [{ chapter: 5, line: 'Brethren, I found wet lip marks all round the chimney of my lamp.' }, { chapter: 9, line: 'Nine lights came up in the blackout. I took my lamp down to meet them. They drew back.' }, { chapter: 10, line: 'Forgive me, sisters. I blew it out myself. There were sleepers down there.' }],
  },
  tolliver: {
    name: 'Tolliver Ames', title: 'Drover, first class, twice demoted', trait: { name: 'Waste not', text: 'Weapons use less power.' },
    history: 'He talks to every engine as if it were the old wool wagon. One last fare would buy it back from the yard. He keeps a bag of oats under the seat.',
    barks: { deploy: 'Step out, old girl.', kill: 'Easy over the rut.', hurt: 'Steady on that bad leg.', friendLost: 'Pull up. We’ve a passenger short.', death: 'Home now, girl. You know the road.' },
    later: [{ chapter: 5, line: 'Hear that, girl? The wagon’s up for sale on Friday. Best behave till then.' }, { chapter: 8, line: 'Bought her back. First fare was forty barefoot little passengers. Easy on the bends, I told her.' }, { chapter: 11, line: 'No more fares, girl. We’ll take the little ones out past the end of the road.' }],
  },
  mercy: {
    name: 'Mercy Underhill', title: 'Sexton of the reclamation yard', trait: { name: 'Patchwork', text: 'Her machine is built up beyond its rating.' },
    history: 'She wants to give the widow of Seven-seven-one a body to bury. She has a boot print and a drawer full of parts that fit. She counts her stitches aloud.',
    barks: { deploy: 'One to hold, two to draw.', kill: 'Three good yards of wire.', hurt: 'Count the holes for me.', friendLost: 'One more drawer. Fetch a label.', death: 'One stitch left. Pull it tight.' },
    later: [{ chapter: 7, line: 'Seven-seven-one at Tarn. Seven left boots. Just the one widow, though. I went and checked.' }, { chapter: 9, line: 'Two stitches behind my ear. Same thread I use. I can feel the knot coming loose.' }, { chapter: 11, line: 'I took her all seven boots. We sat up till dawn putting a good shine on them.' }],
  },
  ram: {
    name: 'Ram Hollis', title: 'Door opener', trait: { name: 'Worse when hurt', text: 'Hits harder and moves faster in a badly damaged machine.' },
    history: 'Six locked in, one walked out. For nine days he knocked on the iron door. He wants the other five struck off the list of deserters. Ask him how many times he appealed.',
    barks: { deploy: 'How thick’s the door?', kill: 'Through. Who’s next?', hurt: 'That all you’ve got?', friendLost: 'Anybody hear them answer?', death: 'Five more. Can you hear them?' },
    later: [{ chapter: 7, line: 'What does a deserter leave behind? Five pairs of boots pointing at the door?' }, { chapter: 9, line: 'Who taught the seam our knock? And why does it wait for me to finish?' }, { chapter: 11, line: 'Would you sign for five men, chief? I’ve brought the door. Their names are on it.' }],
  },
  ansgar: {
    name: 'Ansgar Pell', title: 'Steeplejack', trait: { name: 'Steady perch', text: 'Shoots much better when crouched.' },
    history: 'He wants a photograph of the valley without smoke for the blind kiln man he calls Dad. He describes each shot down the wire, starting at the left edge.',
    barks: { deploy: 'Left to right, slow sweep.', kill: 'Out of the picture.', hurt: 'Bit of shake on that one.', friendLost: 'Leave a space on the left.', death: 'Dad, that bright bit’s the river.' },
    later: [{ chapter: 8, line: 'On the left, Dad, forty coats on a rail. Small ones. I’ll pan past the windows.' }, { chapter: 9, line: 'Got it, Dad. From the river on the left right up to the snow. I’ll have it printed big.' }, { chapter: 11, line: 'I pricked the whole skyline through with a pin. Start on the left, Dad. Run your thumb along it.' }],
  },
  dorcas: {
    name: 'Mother Dorcas', title: 'Keeper of the great stove', trait: { name: 'Well stoked', text: 'Shields recover faster.' },
    history: 'She keeps a pot of broth on the great stove. She wants every child from Meridian to have a hot meal before the next march. Her measures are a pinch, a fist and plenty.',
    barks: { deploy: 'Bowls out, my ducks.', kill: 'A pinch of ash.', hurt: 'Just a little scald.', friendLost: 'Who’ll take this bowl back?', death: 'Mind the handles, love. They’re hot.' },
    later: [{ chapter: 9, line: 'Forty bowls and a cold stove. Come here, duck. Hold the pot while I split up the table.' }, { chapter: 10, line: 'A fist of coal used to sing as it caught. Heard the same little tune down in the pit.' }, { chapter: 11, line: 'Eat up, ducks. I’ve burnt the benches too. We’ll have to stand for grace.' }],
  },
  number_one: {
    name: 'Number One', title: 'Foreman, first issue', trait: { name: 'Born to it', text: 'Steady nerve. Takes reaction shots at lower odds.' },
    history: 'Two centuries on ice. All proxies descend from this one signature, given for a pair of shoes. The signer wants to see the receipt before the next batch goes in.',
    barks: { deploy: 'For the record, I walked here.', kill: 'Enter one deduction.', hurt: 'Objection. Still in service.', friendLost: 'Read their full name back.', death: 'I signed for shoes. Just shoes.' },
    later: [{ chapter: 10, line: 'For the record, I signed in pencil. That line about issue in perpetuity is in my granddaughter’s ink.' }, { chapter: 11, line: 'Amend the entry. Goods received at Meridian. Forty pairs, all size three. I withdraw my claim.' }],
  },

  skitter: {
    name: 'Skitter', title: 'tktktktktk, tk', trait: { name: 'All feet', text: 'Walking costs less.' },
    history: 'A bare heel slaps down a passage. A shod heel follows. All the quick legs under the cut take up the chase. Catch the bare foot. Give it back its shoe.',
    barks: { deploy: 'tk tk tk', kill: 'tk! down!', hurt: 'skrr, tk', friendLost: 'tk? where’s the other foot?', death: 'tk … one shoe short' },
    later: [{ chapter: 4, line: 'Round the shaft, tk tk. A bare heel swings out over the lip and the quick legs bunch to spring.' }, { chapter: 8, line: 'Forty bare heels drum on our back. Soft now, tk tk. Carry them past the glass.' }, { chapter: 11, line: 'At the end of the passage a shoe full of warm toes. The quick legs go still.' }],
  },
  hush: {
    name: 'Hush', title: '(nothing, then nothing)', trait: { name: 'Holds its breath', text: 'Senses farther, and is hard to hit when alone.' },
    history: 'A breath held under a cot while boots go by. Keep the gap wide enough for a small pair of lungs to fill behind it.',
    barks: { deploy: '(air drawn in)', kill: '(boots stop)', hurt: '(a catch in the throat)', friendLost: '(one breath missing)', death: '(a small gasp under the cot)' },
    later: [{ chapter: 5, line: 'Forty mouths at the desks. A long gap. Under the floor a pipe draws breath for all of them.' }, { chapter: 9, line: 'The fires go out. In the gap a child sucks air through a loose tooth.' }, { chapter: 11, line: 'Too many mouths to hush. A thin whistle goes up through the gap.' }],
  },
  second_supper: {
    name: 'Second Supper', title: 'gulp, gulp, (and again)', trait: { name: 'Thick in the middle', text: 'Its beast is tougher.' },
    history: 'Two bowls scrape across the boards above. One spoon rattles. Down below, every second mouth holds a bite for the empty bowl.',
    barks: { deploy: 'Two gulps.', kill: 'First bite down.', hurt: 'Sharp going down.', friendLost: 'Who gets the other half?', death: 'Half for you. Still warm.' },
    later: [{ chapter: 5, line: 'One bite in the belly, one tucked in the cheek. The cheek hangs low.' }, { chapter: 8, line: 'A small hand comes up through the boards. Out rolls the saved bite, round and smooth as an egg.' }, { chapter: 11, line: 'Two spoons scrape. Under the floor both mouths open. For once nothing goes in.' }],
  },
  long_vowel: {
    name: 'Long Vowel', title: 'aaaaaaAAAAA', trait: { name: 'First breath', text: 'Shoots far better in the first round. Weapons use less power.' },
    history: 'A cry caught in the stone a hundred winters ago. Up through the cracks it goes, hunting for the mouth that started it.',
    barks: { deploy: 'aaaaAAAA', kill: 'AH!', hurt: 'aa-ah-aa', friendLost: 'ohhh, ohhh', death: 'aaa … ma?' },
    later: [{ chapter: 7, line: 'A throat in a rusted collar under the moss takes up the cry. Higher. Higher yet.' }, { chapter: 9, line: 'The high cry rocks down low, then high again. A small mouth opens in the crook of a warm arm.' }, { chapter: 11, line: 'Lips close over the cry. Mmmm. Open a little. Ma.' }],
  },
  grudge_beat: {
    name: 'Grudge', title: 'TOK. TOK. TOK. (nine days)', trait: { name: 'Learned from pain', text: 'Hits harder and moves faster when badly hurt.' },
    history: 'Nine days of knuckles on one side of an iron door. On the other, a thickening of bone. The bone wants one knock back from each hand shut inside.',
    barks: { deploy: 'TOK. Who’s in?', kill: 'TOK. Through.', hurt: 'TOK TOK, harder', friendLost: 'tok … tap back', death: 'Five taps. One more, please.' },
    later: [{ chapter: 7, line: 'A fist in an iron glove beats on our jaw. TOK. The jaw hangs open till the fist pulls out.' }, { chapter: 9, line: 'Soft now. Five sets of knuckles stir under the floor. The sixth beats high above.' }, { chapter: 11, line: 'The door lies flat. Five knocks rise through the iron. A bare hand comes down for the sixth.' }],
  },
  mother_of_pearl: {
    name: 'Mother-of-Pearl', title: 'doom, (turn over), doom', trait: { name: 'Slow blood', text: 'Weapons use less power.' },
    history: 'A grain of grit in a miner’s eye. Coat the grain with milk. Roll it smooth. Coat the eye, the cheek, the miner. Leave a slit for air.',
    barks: { deploy: 'Under, under the milk.', kill: 'Smooth it over.', hurt: 'Another coat here.', friendLost: 'Roll the cold one close.', death: 'Keep the slit open.' },
    later: [{ chapter: 8, line: 'Forty sharp little elbows under the shell. Roll them in milk till they slide past each other.' }, { chapter: 10, line: 'A loose tooth knocks against the shell. One coat for the tooth. Two for the tongue.' }, { chapter: 11, line: 'All smooth. Under the last thin coat a bubble swells and swells. No slit.' }],
  },
  lull: {
    name: 'Lull', title: 'mmmm, mm. mmmm, mm.', trait: { name: 'Close together', text: 'Tougher, and harder to hit near its own.' },
    history: 'Through a wall, a woman hums a baby to sleep next door. The hum travels down the bricks. Keep the smallest heart below the floor beating slow till morning.',
    barks: { deploy: 'mmmm, mm.', kill: 'there, there', hurt: 'mm mm mm', friendLost: 'mm … rock the empty bed', death: 'mmm … take the tune' },
    later: [{ chapter: 9, line: 'Mmmm through the iron. A gun coughs in the gap. Mmmm comes back up through the stock.' }, { chapter: 10, line: 'Deep under the tooth a thump runs fast. Slow it down. Mmmm, mm.' }, { chapter: 11, line: 'Curl up close to the great heart. Hum till it beats as slowly as the little one.' }],
  },
  the_miners: {
    name: 'The Miners', title: 'pick, pick, pick, (whistle)', trait: { name: 'Still on shift', text: 'Takes reaction shots at lower odds, and shoots a little better.' },
    history: 'Thirty-one picks in a fallen shaft. Between blows, a whistle from the far side of the fall. Dig out the whistler. The handles have worn down to pegs.',
    barks: { deploy: 'Pick, pick. Sound off.', kill: 'Through the shale!', hurt: 'Props, lads. Quick.', friendLost: 'Count again. Who’s short?', death: 'Whistle once. I’m nearly there.' },
    later: [{ chapter: 10, line: 'Thirty-one picks stop under the tooth. Through a split in the root comes the whistle, thin as steam.' }, { chapter: 11, line: 'The whistler takes a breath. All thirty-one chests rise. The picks drop out of our hands.' }],
  },

  light_airs: {
    name: 'Light Airs', title: 'Copied from a regatta', trait: { name: 'In company', text: 'Weapons use less power near a friend.' },
    history: 'Eight boats went out on a Sunday forecast four knots short. This echo wants all eight pennants back on the harbour rail. It calls the colours in sailing order.',
    barks: { deploy: 'White away, blue to follow.', kill: 'One wake dying away.', hurt: 'Expect spray over the bow.', friendLost: 'Blue overdue. Keep watch, please.', death: 'White will be late coming in.' },
    later: [{ chapter: 5, line: 'White through yellow will fly again. Relay Four kept the colours folded in a drawer. Only blue missing.' }, { chapter: 8, line: 'A blue pennant will sail on the east wing pond today. Kindly permit one small hole in the hem.' }, { chapter: 11, line: 'Blue will come in on the evening tide. Please leave a light on the rail. I shall count them in.' }],
  },
  sudden_squall: {
    name: 'Sudden Squall', title: 'Copied from an interrupted broadcast', trait: { name: 'No warning', text: 'Walking costs less.' },
    history: 'A warning cut out on a vowel. The missing end is on a wax spool at Relay Four. It wants ten seconds alone with a needle.',
    barks: { deploy: 'Coming up next, heavy—', kill: 'That should clear the—', hurt: 'A brief interruption to—', friendLost: 'They’ll be back after the—', death: 'Please stay with—' },
    later: [{ chapter: 5, line: 'The spool will fit. The needle will have to come from a much smaller—' }, { chapter: 9, line: 'Nine clear hours ahead. I’ll play the spool just as soon as—' }, { chapter: 11, line: 'There will be a short silence. Please stay with us. There. That’s what I was trying to tell them.' }],
  },
  chance_of_rain: {
    name: 'Chance of Rain', title: 'Copied from the evening news', trait: { name: 'Measured', text: 'Weapons use less power.' },
    history: 'A porter left his coat at the desk on a promise of dry weather. It wants to give it back. Each morning it revises the odds of his train coming in.',
    barks: { deploy: 'Sixty per cent chance of showers.', kill: 'Zero chance of a second pass.', hurt: 'Thirty per cent. Still moving.', friendLost: 'I gave them ninety.', death: 'Even odds he’ll ask for it.' },
    later: [{ chapter: 5, line: 'A fair chance of finding him on the staff roll. I’ll check under both spellings.' }, { chapter: 8, line: 'Ten per cent chance this coat will fit the whole front row at Meridian. Sleeves out, please.' }, { chapter: 11, line: 'No trains due tomorrow. You’ll want a coat.' }],
  },
  pressure_drop: {
    name: 'Pressure Drop', title: 'Copied from a diving bell', trait: { name: 'Used to being alone', text: 'Tougher, and shoots better with nobody near.' },
    history: 'Four divers had an hour of air. It spent that hour promising a rescue boat. It wants the bell raised so the families can hear the last four minutes of tape.',
    barks: { deploy: 'Going down. Breathe on my count.', kill: 'Pressure will ease now.', hurt: 'Expect a little ringing.', friendLost: 'Help will be with you shortly.', death: 'Boat due any minute. Keep talking.' },
    later: [{ chapter: 7, line: 'Seven layers down at Tarn. On my count, take a breath. We’ll raise the bell along with the plates.' }, { chapter: 9, line: 'The tape will need drying. Four minutes of the men taking turns to tell me help was close.' }, { chapter: 11, line: 'The desk will promise you a quick end. Breathe on my count. I taught the desk to say that.' }],
  },
  clear_skies: {
    name: 'Clear Skies', title: 'Copied from a holiday programme', trait: { name: 'The long view', text: 'Sees farther, and shoots better near a friend.' },
    history: 'Four hundred picnickers heard it promise clear skies before the furnace burst. It wants one clear afternoon to read their names on air. It gives the view in miles.',
    barks: { deploy: 'Clear for twenty miles.', kill: 'Visibility improving.', hurt: 'Haze within a mile.', friendLost: 'One name more for the broadcast.', death: 'Clear to the sea from here.' },
    later: [{ chapter: 7, line: 'Two hundred miles of clear air would give me a signal all the way to the coast. I’ll start inland.' }, { chapter: 9, line: 'Clear to the coast for nine hours. I’ll read slowly. Please correct me if I get a name wrong.' }, { chapter: 11, line: 'The next list will take another two miles of tape.' }],
  },
  steady_drizzle: {
    name: 'Steady Drizzle', title: 'Copied from a gardening hour', trait: { name: 'Good for the soil', text: 'The Eye shield recharges faster.' },
    history: 'A voice from the gardening hour. It wants one runner bean from the east wing to set seed. It gives rainfall to the nearest drop.',
    barks: { deploy: 'Six drops before tea.', kill: 'Good soaking due.', hurt: 'A drop or two more.', friendLost: 'Rain for the new bed, please.', death: 'Two drops for the pot by the door.' },
    later: [{ chapter: 8, line: 'Three drops a day for the window box. A small gardener has promised me the first red flower.' }, { chapter: 10, line: 'One pod will be ripe by Friday. The child who planted it is due for collection on Thursday.' }, { chapter: 11, line: 'Heavy rain Thursday. I’ll bring Friday forward.' }],
  },
  red_sky: {
    name: 'Red Sky', title: 'Copied from a shepherd\'s saying', trait: { name: 'Saves its strength', text: 'Weapons use much less power.' },
    history: 'An old hill forecast in pairs of short lines. One ewe is missing from the fold. It listens for her cracked bell in every gap between shots.',
    barks: { deploy: 'Low cloud, sheep crowd.', kill: 'Rain done, lambs run.', hurt: 'Sleet stings, ice clings.', friendLost: 'One short before nightfall.', death: 'Bell near. She’ll be here.' },
    later: [{ chapter: 9, line: 'Smoke away, break of day. I’ll hear her coming a mile off in air like this.' }, { chapter: 10, line: 'Bell down deep, missing sheep. I’ll go down alone if you’ll lend me a light.' }, { chapter: 11, line: 'Her bell will carry for miles in the frost. If I keep the gate shut she’ll be … She’ll be outside.' }],
  },
  the_first_bulletin: {
    name: 'The First Bulletin', title: 'First reading', trait: { name: 'The original voice', text: 'Shoots better and is harder to hit near a friend.' },
    history: 'The woman who read the first warning left tea for the next shift. Her voice still asks for a second cup. She wants the night reader to come and relieve her.',
    barks: { deploy: 'Good evening. Expect a long night.', kill: 'Service will resume shortly.', hurt: 'Please allow for some distortion.', friendLost: 'Who’ll take the night bulletin?', death: 'You’ll find your tea beside the switch.' },
    later: [{ chapter: 10, line: 'The night reader is due at six. I can feel the cup warming my hands. Whose hands?' }, { chapter: 11, line: 'Please stay indoors until relieved. The night reader will be unable to join us. I shall read her part as well.' }],
  },
};

export const story = { title: 'Digital Tempest', factions, acts, missions, places, contracts, goals, risks, traits, named };
