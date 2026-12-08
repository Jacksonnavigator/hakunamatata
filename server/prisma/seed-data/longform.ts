// Long-form draft copy for tours, Kilimanjaro routes and parks.
// Written as draft copy for the client to review (each description starts with the [Draft] marker,
// shown in development and removed from public responses when SHOW_DRAFT_LABELS is off).
// General, factual travel information only: no lodge names, staff names, prices, ratings or reviews.
// Applied to an existing database by `npm run content:apply` (only where the field still holds the
// seed's stand-in text), and used directly by the seed for fresh databases.

export const DRAFT = '[Draft] ';

export interface DayCopy {
  description: string;
  accommodation?: string;
  meals?: string;
}

export interface TourCopy {
  description: string;
  /** One entry per itinerary day, in order; titles stay as they are in tours.ts. */
  days: DayCopy[];
}

const LODGE = 'Mid-range lodge or tented camp, named in your quote';
const FULL_BOARD = 'Breakfast, lunch and dinner';
const MOUNTAIN_CAMP = 'Mountain camp (tents)';
const MOUNTAIN_MEALS = 'All meals on the mountain';

export const tourCopy: Record<string, TourCopy> = {
  'serengeti-6-day-safari': {
    description: `${DRAFT}This is the classic northern circuit in six days: Tarangire's elephants and baobabs, three nights in and around the Serengeti, and a final morning on the floor of the Ngorongoro Crater. It gives you time to slow down in the Serengeti rather than passing through it.

The route follows the herds. Depending on the month, your guide will position you near the calving grounds in the south, the central Seronera valley with its resident big cats, or the river crossings further north. Days are long but unhurried, with early starts when the light and the animals are at their best.

Who it suits: first-time visitors who want the Serengeti properly, families with older children and photographers. It works for couples and small groups travelling together in one vehicle.

When to go: the Serengeti is good all year. Late June to October is dry and excellent for wildlife; January to March brings the calving season in the south. April and May are wet, quieter and greener.`,
    days: [
      { description: 'Pick-up in Arusha and a drive of about two and a half hours to Tarangire National Park. Afternoon game drive along the Tarangire River, where elephants gather in the dry season among ancient baobab trees.', accommodation: LODGE, meals: 'Lunch and dinner' },
      { description: 'Climb onto the Ngorongoro highlands and down onto the Serengeti plains, with a stop at the Naabi Hill gate. Game drive on the way into the central Serengeti, arriving in time for an evening drive.', accommodation: LODGE, meals: FULL_BOARD },
      { description: 'A full day in the Serengeti. Your guide plans the day around where the animals are: lion and leopard in the Seronera valley, cheetah on the open plains and, in season, the migration herds.', accommodation: LODGE, meals: FULL_BOARD },
      { description: 'A second full day, often heading further out to follow the herds or to quieter areas. Packed lunch in the bush lets you stay out all day. An optional hot-air balloon flight can be added at dawn.', accommodation: LODGE, meals: FULL_BOARD },
      { description: 'Morning game drive in the Serengeti, then back across the plains to the Ngorongoro highlands. Overnight on or near the crater rim, which is cool at this altitude, so bring a warm layer.', accommodation: LODGE, meals: FULL_BOARD },
      { description: 'Early descent into the Ngorongoro Crater for a game drive on the crater floor, home to lion, buffalo, hippo and one of the best chances of seeing black rhino. Picnic lunch, then the drive back to Arusha in the late afternoon.', meals: 'Breakfast and lunch' },
    ],
  },
  'kilimanjaro-lemosho-8-day': {
    description: `${DRAFT}Lemosho is the route we suggest most often. It starts on the quiet western side of the mountain, crosses the wide Shira Plateau and joins the southern circuit for the Barranco Wall and the approach from Barafu Camp. Eight days give your body the time it needs to adjust to the altitude.

The first days pass through rainforest and heath with few other climbers. From Shira the views open onto the Kibo summit cone, and the walk to Lava Tower and down to Barranco follows the proven climb-high, sleep-low pattern that helps acclimatisation.

Who it suits: fit walkers with no mountaineering experience who want the best chance of reaching Uhuru Peak and a varied, scenic route. No technical climbing is needed, though the Barranco Wall involves some easy scrambling.

When to go: the driest months are January to early March and June to October. Climbs run all year, but April, May and November are wetter.`,
    days: [
      { description: 'Drive from Moshi or Arusha to Londorossi Gate for registration, then on to the Lemosho trailhead. A gentle first walk through rainforest to Mti Mkubwa camp at about 2,650m.', accommodation: MOUNTAIN_CAMP, meals: 'Lunch and dinner' },
      { description: 'Leave the forest for giant heather and moorland, climbing to the western rim of the Shira Plateau and on to Shira 1 camp at about 3,500m. About five to six hours of walking.', accommodation: MOUNTAIN_CAMP, meals: MOUNTAIN_MEALS },
      { description: 'An easier day across the open Shira Plateau to Shira 2 camp at about 3,850m, with wide views of the summit and, on clear days, Mount Meru to the west.', accommodation: MOUNTAIN_CAMP, meals: MOUNTAIN_MEALS },
      { description: 'Climb to Lava Tower at about 4,630m for lunch, then descend into the Barranco Valley at about 3,960m. Walking high and sleeping lower is one of the best ways to acclimatise.', accommodation: MOUNTAIN_CAMP, meals: MOUNTAIN_MEALS },
      { description: 'Scramble up the Barranco Wall, which is steep but not technical, then follow the trail across ridges and valleys to Karanga camp at about 3,995m. A shorter day to rest the legs.', accommodation: MOUNTAIN_CAMP, meals: MOUNTAIN_MEALS },
      { description: 'A short climb over rocky ground to Barafu base camp at about 4,670m. Early dinner and rest before the summit attempt, which starts around midnight.', accommodation: MOUNTAIN_CAMP, meals: MOUNTAIN_MEALS },
      { description: 'The summit night: a slow climb in the dark to Stella Point on the crater rim, reaching Uhuru Peak, 5,895m, around sunrise. Then a long descent past Barafu to Mweka camp at about 3,100m. Expect twelve to fifteen hours on your feet.', accommodation: MOUNTAIN_CAMP, meals: MOUNTAIN_MEALS },
      { description: 'A morning walk down through the rainforest to Mweka Gate, where you sign out and receive your summit certificate. Transfer back to your hotel.', meals: 'Breakfast' },
    ],
  },
  'zanzibar-6-day-escape': {
    description: `${DRAFT}Six days on Zanzibar that balance the island's history with time on the water and on the beach. You start in Stone Town, a UNESCO World Heritage Site of narrow lanes, carved doors and Swahili, Arab and Indian history, then move to the coast for snorkelling, forest walks and slow days by the Indian Ocean.

The plan is easy to change: add more beach days, swap the snorkelling for diving, or join it to the end of a safari, which is how many of our guests use it.

Who it suits: couples, families and anyone ending a safari or a Kilimanjaro climb who wants to rest. No early starts except on the snorkelling day.

When to go: June to October and December to February are dry and sunny. March to May is the long rainy season; November brings short rains.`,
    days: [
      { description: 'Arrival at Zanzibar airport or the ferry port and transfer to Stone Town. Evening at leisure, with sunset over the harbour and street food at the Forodhani Gardens.', accommodation: 'Boutique hotel in Stone Town, named in your quote', meals: 'Breakfast' },
      { description: 'Guided walking tour of Stone Town: the old fort, the House of Wonders, the former slave market and the bazaars. In the afternoon, a spice farm visit to see and taste cloves, nutmeg, cinnamon and vanilla growing.', accommodation: 'Boutique hotel in Stone Town, named in your quote', meals: 'Breakfast and lunch' },
      { description: 'Transfer to a beach hotel on the north or east coast, about an hour or more from Stone Town. The rest of the day is yours to swim and relax.', accommodation: 'Beach hotel, named in your quote', meals: 'Breakfast and dinner' },
      { description: 'Boat trip to the reefs around Mnemba Atoll for snorkelling among coral, reef fish and, often, turtles and dolphins. Back at the hotel for a free afternoon.', accommodation: 'Beach hotel, named in your quote', meals: 'Breakfast, lunch and dinner' },
      { description: "Visit Jozani Chwaka Bay National Park, the only national park on Zanzibar, home to the endemic Zanzibar red colobus monkey, with a boardwalk through the mangroves. Afternoon on the beach.", accommodation: 'Beach hotel, named in your quote', meals: 'Breakfast and dinner' },
      { description: 'A last morning by the sea, then transfer to the airport or ferry for your onward journey.', meals: 'Breakfast' },
    ],
  },
  'ngorongoro-crater-day-safari': {
    description: `${DRAFT}One full day in the Ngorongoro Crater, a collapsed volcano about 19 kilometres across whose floor holds a remarkable concentration of wildlife. Steep walls keep many of the animals inside year round, so game viewing is reliable in every season.

You descend in the morning and spend most of the day on the crater floor, among grasslands, soda lake shores, swamps and fever-tree forest. Lion, buffalo, elephant, hippo, zebra and wildebeest are all common, and the crater is one of the best places in East Africa to see black rhino.

Who it suits: travellers short on time, people combining a safari day with a Kilimanjaro climb, and anyone who wants to add the crater to a longer trip.

When to go: good all year. The dry months, June to October, are the busiest; the green season from November to May is quieter and brings migratory birds.`,
    days: [
      { description: 'Early pick-up in Arusha or Karatu and drive up to the crater rim. Descend to the crater floor for a full game drive, with a picnic lunch at a hippo pool. Climb back out in the afternoon and return to your hotel in the evening.', meals: 'Lunch' },
    ],
  },
  'tarangire-safari': {
    description: `${DRAFT}A short safari in Tarangire National Park, about two and a half hours from Arusha. In the dry season the Tarangire River is the only permanent water in the area, and large herds of elephant, zebra, wildebeest and buffalo gather along it, set against giant baobab trees.

Two days give you an afternoon and a morning game drive, the two best times to see animals. Add a third day to visit Lake Manyara National Park, with its groundwater forest, baboon troops and flamingos when the lake level allows.

Who it suits: travellers with limited time, families with younger children who prefer shorter drives, and anyone looking for a first taste of safari before Kilimanjaro or Zanzibar.

When to go: best from June to October, when the elephant numbers are highest. November to May is green, with excellent birdlife and fewer vehicles.`,
    days: [
      { description: 'Pick-up in Arusha and drive to Tarangire. Lunch, then an afternoon game drive along the river and the baobab-dotted hills, returning to your lodge for sunset.', accommodation: LODGE, meals: 'Lunch and dinner' },
      { description: 'Early morning game drive while the animals are most active, then breakfast and a final drive before returning to Arusha in the afternoon. A third day can be added for Lake Manyara.', meals: 'Breakfast and lunch' },
    ],
  },
  'nyerere-selous-safari': {
    description: `${DRAFT}Nyerere National Park, formerly part of the Selous Game Reserve, is Tanzania's largest park and one of the wildest places in Africa. The Rufiji River and its lakes shape the landscape, and you explore it in more ways than in the north: by vehicle, by boat and on foot.

Boat safaris bring you close to hippo, crocodile and riverbirds. Walking safaris with an armed ranger focus on tracks, plants and smaller life. On game drives, look for lion, elephant, buffalo and the African wild dog, for which the park is one of the strongholds.

Who it suits: travellers who have done the northern parks or want a quieter, more varied safari. It combines well with Zanzibar, as both are reached by short flights from Dar es Salaam.

When to go: June to October is the dry season and the best time. Many camps close in April and May during the long rains.`,
    days: [
      { description: 'Light-aircraft flight from Dar es Salaam or Zanzibar to an airstrip inside the park, where your guide meets you. Afternoon game drive on the way to camp.', accommodation: 'Safari camp, named in your quote', meals: 'Lunch and dinner' },
      { description: 'Morning walking safari with an armed ranger, then a boat safari on the Rufiji River or its lakes in the afternoon, finishing at sunset.', accommodation: 'Safari camp, named in your quote', meals: FULL_BOARD },
      { description: 'Final morning game drive, then back to the airstrip for your flight. Extend with a fourth day to add a full-day drive further into the park.', meals: 'Breakfast' },
    ],
  },
  'safari-and-zanzibar-combo': {
    description: `${DRAFT}The most popular way to see Tanzania: six days on the northern safari circuit followed by four days on Zanzibar. You see Tarangire, the Serengeti and the Ngorongoro Crater, then fly to the coast to rest by the Indian Ocean.

The safari part follows the same pattern as our six-day Serengeti trip, with time to settle into the Serengeti. The beach part is relaxed, with one guided outing to the reefs of Mnemba Atoll and the rest of the time free.

Who it suits: honeymooners, families and first-time visitors who want both wildlife and beach in one trip. All transfers and the flight to Zanzibar are arranged for you.

When to go: June to October and late December to February are the best months for both the safari and the beach.`,
    days: [
      { description: 'Arrival at Kilimanjaro International Airport and transfer to your hotel in Arusha. Your guide briefs you on the days ahead.', accommodation: 'Hotel in Arusha, named in your quote', meals: 'Dinner' },
      { description: 'Drive to Tarangire National Park for a full day among elephants and baobabs along the Tarangire River.', accommodation: LODGE, meals: FULL_BOARD },
      { description: 'Over the Ngorongoro highlands and onto the Serengeti plains, with a game drive into the central Serengeti.', accommodation: LODGE, meals: FULL_BOARD },
      { description: 'A full day in the Serengeti, planned around where the wildlife is, including the migration herds in season.', accommodation: LODGE, meals: FULL_BOARD },
      { description: 'Morning in the Serengeti, then the drive back to the Ngorongoro highlands for a night near the crater rim.', accommodation: LODGE, meals: FULL_BOARD },
      { description: 'Early game drive on the Ngorongoro Crater floor, then transfer to the airport for the flight to Zanzibar and on to your beach hotel.', accommodation: 'Beach hotel, named in your quote', meals: 'Breakfast and lunch' },
      { description: 'A free day on the beach to rest after the safari.', accommodation: 'Beach hotel, named in your quote', meals: 'Breakfast and dinner' },
      { description: 'Boat trip to Mnemba Atoll for snorkelling among coral and reef fish, often with dolphins and turtles.', accommodation: 'Beach hotel, named in your quote', meals: 'Breakfast, lunch and dinner' },
      { description: 'A free day. Optional outings include Stone Town, a spice farm or Jozani Forest.', accommodation: 'Beach hotel, named in your quote', meals: 'Breakfast and dinner' },
      { description: 'Transfer to Zanzibar airport for your flight home.', meals: 'Breakfast' },
    ],
  },
};

export interface RouteDay {
  day: number;
  title: string;
  description: string;
  elevationM?: number;
  hikingHours?: string;
}

export interface RouteCopy {
  description: string;
  itinerary: RouteDay[];
}

// Camp elevations are the commonly published approximate figures.
export const routeCopy: Record<string, RouteCopy> = {
  lemosho: {
    description: `${DRAFT}Lemosho starts on the remote western side of Kilimanjaro and is widely considered one of the most beautiful routes. Its first days are quiet, passing through rainforest and heath before crossing the Shira Plateau, one of the highest plateaus in the world.

From Shira the route joins the southern circuit, passing Lava Tower and the Barranco Wall before the summit attempt from Barafu Camp. The gradual climb and the walk-high, sleep-low day at Lava Tower give a strong acclimatisation profile, which is why success rates on the eight-day version are high.

Choose Lemosho if you want scenery, fewer people in the first days and a good chance of reaching the top. Seven days is possible, but we recommend eight.`,
    itinerary: [
      { day: 1, title: 'Londorossi Gate to Mti Mkubwa', description: 'Registration at the gate, then a walk through rainforest where colobus monkeys are often seen.', elevationM: 2650, hikingHours: '3-4' },
      { day: 2, title: 'Mti Mkubwa to Shira 1', description: 'Out of the forest into heath and moorland, cresting the rim of the Shira Plateau.', elevationM: 3505, hikingHours: '5-6' },
      { day: 3, title: 'Shira 1 to Shira 2', description: 'A gentle walk across the plateau with views of the summit cone.', elevationM: 3850, hikingHours: '3-4' },
      { day: 4, title: 'Shira 2 to Lava Tower to Barranco', description: 'Climb to Lava Tower at about 4,630m, then descend to sleep in the Barranco Valley.', elevationM: 3960, hikingHours: '6-7' },
      { day: 5, title: 'Barranco to Karanga', description: 'The Barranco Wall scramble, then ridges and valleys to Karanga camp.', elevationM: 3995, hikingHours: '4-5' },
      { day: 6, title: 'Karanga to Barafu', description: 'A short climb to base camp. Rest before the midnight start.', elevationM: 4673, hikingHours: '3-4' },
      { day: 7, title: 'Summit day: Uhuru Peak, descend to Mweka', description: 'Night climb to Stella Point and Uhuru Peak, 5,895m, then the long descent to Mweka camp.', elevationM: 5895, hikingHours: '12-15' },
      { day: 8, title: 'Mweka Camp to Mweka Gate', description: 'Down through the rainforest to the gate and your summit certificate.', elevationM: 1640, hikingHours: '3-4' },
    ],
  },
  machame: {
    description: `${DRAFT}Machame, sometimes called the Whiskey route, is the most popular route on Kilimanjaro. It climbs through dense rainforest from the south, then crosses the Shira Plateau and traverses beneath the southern glaciers before the summit attempt from Barafu Camp.

The route is steeper and more demanding than Marangu, but its climb-high, sleep-low profile helps acclimatisation and the scenery changes every day. It is busier than Lemosho, especially in the first two days, as both routes share the trail from Shira onwards.

Choose Machame if you are fit, enjoy a challenge and want good value. Seven days gives a much better chance of success than six.`,
    itinerary: [
      { day: 1, title: 'Machame Gate to Machame Camp', description: 'A steady climb through thick rainforest on a well-made trail.', elevationM: 2835, hikingHours: '5-7' },
      { day: 2, title: 'Machame Camp to Shira 2', description: 'Out of the forest and up a rocky ridge onto the Shira Plateau.', elevationM: 3850, hikingHours: '4-6' },
      { day: 3, title: 'Shira 2 to Lava Tower to Barranco', description: 'Climb high to Lava Tower, then descend to sleep in the Barranco Valley.', elevationM: 3960, hikingHours: '6-7' },
      { day: 4, title: 'Barranco to Karanga', description: 'Scramble up the Barranco Wall and continue to Karanga camp.', elevationM: 3995, hikingHours: '4-5' },
      { day: 5, title: 'Karanga to Barafu', description: 'Short climb to base camp and an early night.', elevationM: 4673, hikingHours: '3-4' },
      { day: 6, title: 'Summit day: Uhuru Peak, descend to Mweka', description: 'Night climb to Uhuru Peak, 5,895m, then down to Mweka camp.', elevationM: 5895, hikingHours: '12-15' },
      { day: 7, title: 'Mweka Camp to Mweka Gate', description: 'Final descent through the forest to the gate.', elevationM: 1640, hikingHours: '3-4' },
    ],
  },
  'northern-circuit': {
    description: `${DRAFT}The Northern Circuit is the longest route on Kilimanjaro and the quietest. It begins like Lemosho on the western side, then instead of joining the busy southern trail it circles the remote northern slopes before approaching the summit from the east.

Nine days on the mountain give the best acclimatisation of any route and the highest summit success rates. You see the mountain from every side, with views north towards Kenya and long days of solitude in the alpine desert.

Choose the Northern Circuit if you have the time and want the best possible chance of reaching the top, with very few other climbers around you.`,
    itinerary: [
      { day: 1, title: 'Londorossi Gate to Mti Mkubwa', description: 'Rainforest walk from the western trailhead.', elevationM: 2650, hikingHours: '3-4' },
      { day: 2, title: 'Mti Mkubwa to Shira 1', description: 'Through heath and moorland onto the Shira Plateau.', elevationM: 3505, hikingHours: '5-6' },
      { day: 3, title: 'Shira 1 to Shira 2', description: 'Across the plateau, with time to acclimatise.', elevationM: 3850, hikingHours: '3-4' },
      { day: 4, title: 'Shira 2 to Lava Tower to Moir Hut', description: 'Climb to Lava Tower, then turn north to Moir Hut camp.', elevationM: 4200, hikingHours: '5-7' },
      { day: 5, title: 'Moir Hut to Buffalo Camp', description: 'Onto the quiet northern slopes, with views towards Kenya.', elevationM: 4020, hikingHours: '5-7' },
      { day: 6, title: 'Buffalo Camp to Third Cave', description: 'A traverse of the northern circuit through alpine desert.', elevationM: 3870, hikingHours: '5-6' },
      { day: 7, title: 'Third Cave to School Hut', description: 'Climb to the base camp on the eastern side.', elevationM: 4750, hikingHours: '4-5' },
      { day: 8, title: "Summit day: Uhuru Peak, descend to Mweka", description: "Night climb via Gilman's Point to Uhuru Peak, 5,895m, then down to Mweka camp.", elevationM: 5895, hikingHours: '12-15' },
      { day: 9, title: 'Mweka Camp to Mweka Gate', description: 'Final descent through the rainforest.', elevationM: 1640, hikingHours: '3-4' },
    ],
  },
  rongai: {
    description: `${DRAFT}Rongai is the only route that approaches Kilimanjaro from the north, close to the Kenyan border. The northern side is drier, so it is a good choice in the rainy months, and the route sees fewer climbers than Machame or Marangu.

The trail is gentle and steady, with a side trip to Mawenzi Tarn beneath the jagged peaks of Mawenzi, the mountain's second summit. You descend by the Marangu route, so you see two sides of the mountain.

Choose Rongai if you prefer a gradual, less steep climb, are travelling in the wetter months, or want a quieter route. We recommend seven days.`,
    itinerary: [
      { day: 1, title: 'Rongai Gate to Simba Camp', description: 'Drive round to the northern trailhead, then walk through farmland and pine forest.', elevationM: 2625, hikingHours: '3-4' },
      { day: 2, title: 'Simba Camp to Second Cave', description: 'A steady climb onto open moorland with views of Kibo.', elevationM: 3450, hikingHours: '3-4' },
      { day: 3, title: 'Second Cave to Kikelelwa', description: 'Across the moorland towards Mawenzi.', elevationM: 3600, hikingHours: '3-4' },
      { day: 4, title: 'Kikelelwa to Mawenzi Tarn', description: 'A short, steep climb to a camp beneath the spires of Mawenzi.', elevationM: 4330, hikingHours: '3-4' },
      { day: 5, title: 'Mawenzi Tarn to Kibo Hut', description: 'Across the saddle, a high alpine desert, to base camp.', elevationM: 4700, hikingHours: '4-5' },
      { day: 6, title: 'Summit day: Uhuru Peak, descend to Horombo', description: "Night climb via Gilman's Point to Uhuru Peak, 5,895m, then down to Horombo Hut.", elevationM: 5895, hikingHours: '11-14' },
      { day: 7, title: 'Horombo Hut to Marangu Gate', description: 'Descent through heath and rainforest to the gate.', elevationM: 1860, hikingHours: '5-6' },
    ],
  },
  marangu: {
    description: `${DRAFT}Marangu is the oldest established route and the only one with hut accommodation: you sleep in shared A-frame huts with bunk beds rather than tents. It climbs from the south-east on a gentle, well-made trail and uses the same path up and down.

Its reputation as the easy route is misleading. The shorter schedule gives less time to acclimatise, which is why success rates are lower than on longer routes. We recommend the six-day version, which adds an acclimatisation day at Horombo Hut.

Choose Marangu if you prefer a hut to a tent, or if you are climbing in the rainy season and want a roof at night.`,
    itinerary: [
      { day: 1, title: 'Marangu Gate to Mandara Hut', description: 'A gentle walk through rainforest, with a short detour to Maundi Crater.', elevationM: 2700, hikingHours: '4-5' },
      { day: 2, title: 'Mandara Hut to Horombo Hut', description: 'Out of the forest onto open moorland with views of Kibo and Mawenzi.', elevationM: 3720, hikingHours: '6-7' },
      { day: 3, title: 'Acclimatisation day at Horombo', description: 'A walk up to Zebra Rocks at about 4,020m and back down to sleep.', elevationM: 3720, hikingHours: '3-4' },
      { day: 4, title: 'Horombo Hut to Kibo Hut', description: 'Across the saddle between Mawenzi and Kibo to base camp.', elevationM: 4700, hikingHours: '6-7' },
      { day: 5, title: 'Summit day: Uhuru Peak, descend to Horombo', description: "Night climb via Gilman's Point to Uhuru Peak, 5,895m, then down to Horombo Hut.", elevationM: 5895, hikingHours: '11-14' },
      { day: 6, title: 'Horombo Hut to Marangu Gate', description: 'Final descent to the gate and your summit certificate.', elevationM: 1860, hikingHours: '5-6' },
    ],
  },
};

/** Park descriptions; the summary in parks.ts stays as the short introduction. */
export const parkCopy: Record<string, string> = {
  serengeti: `${DRAFT}The Serengeti covers almost 15,000 square kilometres of grassland, woodland and kopjes, the granite outcrops where lions often rest. It is best known for the Great Migration, the year-round movement of well over a million wildebeest with zebra and gazelle, followed by predators.

The herds are in the southern plains around Ndutu from about December to March, when the calves are born. They move north and west through the long rains, reaching the Western Corridor and the Grumeti River around June, and the Mara River in the far north from about July to October, where the famous river crossings take place.

Away from the migration, the central Seronera valley has resident lion, leopard and cheetah all year, which is why the Serengeti is good in every month. Your guide plans your days around where the animals are.`,
  ngorongoro: `${DRAFT}The Ngorongoro Crater is the largest unbroken volcanic caldera in the world, about 19 kilometres across and some 600 metres deep. Its floor of grassland, swamp, soda lake and forest supports a dense population of animals that stay year round.

The crater is one of the best places in East Africa to see black rhino, alongside lion, elephant, buffalo, hippo and large herds of zebra and wildebeest. Flamingos gather on Lake Magadi when conditions are right.

The wider Ngorongoro Conservation Area is shared with Maasai communities who graze their cattle here. It also includes Olduvai Gorge, one of the most important sites for the study of human origins, and the highland craters of Olmoti and Empakaai.`,
  tarangire: `${DRAFT}Tarangire is known for its elephants and its baobabs. In the dry season, from about June to October, the Tarangire River is the main source of water for miles around, and large herds of elephant, zebra, wildebeest and buffalo move into the park.

The landscape is varied: open grassland, acacia woodland, the Silale swamp and hills dotted with ancient baobab trees. Lion and leopard are regularly seen, and the park is one of the better places to find fringe-eared oryx and lesser kudu. Birdlife is excellent, with over 500 recorded species.

Tarangire is about two and a half hours from Arusha, which makes it an easy first stop on the northern circuit or a short safari on its own.`,
  'lake-manyara': `${DRAFT}Lake Manyara National Park lies at the foot of the Great Rift Valley escarpment. Much of the park is the shallow, alkaline lake itself; the land part is a narrow strip of groundwater forest, woodland and grassland between the lake and the cliffs.

The forest, fed by springs, is home to large troops of olive baboons and blue monkeys. Elephants move through the woodland, hippo wallow in the pools, and when the water level is right, flamingos and pelicans gather along the shore. The park's lions are occasionally seen resting in trees.

Its small size and short distance from Arusha make it a good half-day or full-day visit, often combined with Tarangire or Ngorongoro.`,
  arusha: `${DRAFT}Arusha National Park is small but varied, and only about an hour from Arusha town. It covers the slopes of Mount Meru, at 4,566 metres Tanzania's second-highest mountain, the forested Ngurdoto Crater and the shallow Momella Lakes.

Black-and-white colobus monkeys live in the forest, giraffe and buffalo graze the open glades, and the lakes attract flamingos and other waterbirds. Large predators are rare, which makes walking safaris with an armed ranger possible.

The park is a good choice for a first day after arrival, for canoeing on the Momella Lakes, or for climbing Mount Meru as preparation for Kilimanjaro.`,
  kilimanjaro: `${DRAFT}Kilimanjaro National Park protects Africa's highest mountain, 5,895 metres at Uhuru Peak, and the highest free-standing mountain in the world. It is a UNESCO World Heritage Site.

Climbing it takes you through distinct climate zones in a few days: farmland on the lower slopes, rainforest with colobus and blue monkeys, heath and moorland with giant groundsels and lobelias, alpine desert, and finally the arctic summit with its glaciers.

No technical climbing is needed, but the altitude makes it a serious undertaking. Choosing the right route and enough days is the most important decision. Day hikes into the forest or to the Shira Plateau are also possible.`,
  mkomazi: `${DRAFT}Mkomazi National Park lies in the north-east, against the Kenyan border, where it joins Tsavo West National Park. It is a semi-arid landscape of acacia and commiphora bush with views of the Pare and Usambara mountains, and it sees very few visitors.

The park is home to a fenced rhino sanctuary for black rhino and a breeding programme for the African wild dog, both part of long-running conservation work. Visits to the sanctuary are by arrangement. Dry-country species such as gerenuk, lesser kudu and fringe-eared oryx are found here, along with elephant and giraffe.

Mkomazi suits travellers who have already seen the busier northern parks, and it is a convenient stop between Kilimanjaro and the coast.`,
  nyerere: `${DRAFT}Nyerere National Park was created in 2019 from the northern part of the Selous Game Reserve and is Tanzania's largest national park. The Rufiji River runs through it, forming channels, lakes and swamps that shape the whole ecosystem.

Here you can explore by boat as well as by vehicle, gliding past hippo, crocodile and riverbirds, and walk with an armed ranger. The park is one of the most important strongholds of the African wild dog, and lion, elephant, buffalo and giraffe are common.

Nyerere is reached by a short flight from Dar es Salaam or Zanzibar, which makes it an easy safari to combine with the beach. Most camps close during the long rains in April and May.`,
  ruaha: `${DRAFT}Ruaha is one of Tanzania's largest parks and one of its most remote. The Great Ruaha River runs along its eastern side, and in the dry season the river and its sand beds draw animals from across the region.

The park is known for its lions, which live in large prides, and for large herds of elephant and buffalo. It lies where East and Southern African species meet, so you can see greater and lesser kudu, sable and roan antelope, as well as cheetah, leopard and wild dog.

Visitor numbers are low, so sightings are often private. Ruaha is usually reached by light aircraft and is best from June to October.`,
  mikumi: `${DRAFT}Mikumi is the most accessible park in the south, about four to five hours by road from Dar es Salaam. Its open Mkata floodplain is often compared with the Serengeti, with good visibility and plenty of wildlife.

Lion, elephant, giraffe, zebra, buffalo and wildebeest are regularly seen, along with hippo in the pools. The main highway crosses the park, but game drives take you away from the road into quieter areas.

Mikumi is a good choice for a short safari from Dar es Salaam, and it combines well with the Udzungwa Mountains next door.`,
  udzungwa: `${DRAFT}The Udzungwa Mountains are part of the Eastern Arc, an ancient chain of mountains with forests found nowhere else. There are no roads in the park: it is explored entirely on foot, on trails ranging from short walks to multi-day treks.

The forests are home to primates found nowhere else in the world, including the Udzungwa red colobus and the Sanje mangabey, as well as many endemic birds, plants and butterflies. The most popular trail climbs to the Sanje waterfall, which drops through the forest with views over the plains below.

Udzungwa pairs naturally with Mikumi, a short drive away, for a mix of hiking and game drives.`,
  kitulo: `${DRAFT}Kitulo National Park protects a high plateau in the Southern Highlands, at around 2,600 metres. It was the first park in tropical Africa created mainly for its plants, and local people call it the Garden of God.

During the rainy season, from about December to April, the grassland is covered in wildflowers, including many species of orchid, red-hot pokers, aloes and lilies. The park is also important for highland birds, among them the rare Denham's bustard.

Kitulo is best for walkers, botanists and birders, and is reached from Mbeya.`,
  saadani: `${DRAFT}Saadani is where the bush meets the beach: the only park in East Africa with an Indian Ocean shoreline. Its landscape mixes coastal grassland, acacia woodland, mangroves and the estuary of the Wami River.

Elephant, giraffe, buffalo, warthog and many antelope live here, and boat trips on the Wami River pass hippo, crocodile and a wide range of birds. Green turtles nest on the park's beach, and on a quiet day you can see game in the morning and swim in the afternoon.

Saadani is a few hours by road from Dar es Salaam, or a short flight from Zanzibar.`,
  mahale: `${DRAFT}Mahale Mountains National Park rises from the clear water of Lake Tanganyika in the far west of Tanzania. Forested slopes, white sand beaches and no roads make it one of the most remote and beautiful parks in Africa.

The park is home to a large population of wild chimpanzees, including a community that has been studied by researchers since the 1960s and is used to people. Treks to find them follow forest trails and can be steep; the time with the chimps is limited to protect them.

Mahale is reached by light aircraft and boat, and is best from July to October, when the chimpanzees are more often found lower on the slopes.`,
  katavi: `${DRAFT}Katavi is one of Tanzania's least-visited parks, a remote area of floodplains, lakes and woodland in the west. It feels untouched, and you may not see another vehicle all day.

In the late dry season, as water shrinks to a few pools along the Katuma River, the wildlife concentrates dramatically: buffalo in herds of many hundreds, crowded hippo pools, crocodiles and the lions that follow the herds. Elephant, giraffe, zebra and roan antelope are also found here.

Katavi is reached by light aircraft and is best from June to October, especially in the later months.`,
  gombe: `${DRAFT}Gombe is one of Tanzania's smallest national parks: a narrow strip of steep, forested valleys on the shore of Lake Tanganyika. It is famous as the place where Jane Goodall began her study of chimpanzees in 1960, one of the longest-running wildlife research projects in the world.

The chimpanzees here are used to people, and treks through the forest give the chance to watch them closely. Olive baboons, red colobus and red-tailed monkeys also live in the park, and the lake is clear and good for swimming.

Gombe is reached by boat from Kigoma. It is best in the dry season, though the chimps can be seen all year.`,
  'rubondo-island': `${DRAFT}Rubondo Island National Park covers an island and its smaller neighbours in the south-west of Lake Victoria. Most of the island is forest, edged with papyrus swamp and sandy beaches.

It is one of the best places to see the sitatunga, a shy, water-loving antelope. A group of chimpanzees lives on the island, and birdlife is rich, with African fish eagles, herons and kingfishers along the shore. Boat trips, walks and fishing are the main activities.

Rubondo is reached by light aircraft or by boat, and suits travellers looking for something quiet and different.`,
  'saanane-island': `${DRAFT}Saanane Island is Tanzania's smallest national park: a rocky island and islets in Lake Victoria, a short boat ride from the city of Mwanza.

Walking trails cross the granite boulders, where rock hyrax, monitor lizards and impala live, and waterbirds are common along the shore. The island is a pleasant half-day trip and a good place for a sunset over the lake.

It is ideal for travellers spending time in Mwanza or on their way to or from the western Serengeti.`,
  'burigi-chato': `${DRAFT}Burigi-Chato is one of Tanzania's newest parks, upgraded to national park status in 2019. It lies west of Lake Victoria in the north-west of the country and includes Lake Burigi and a chain of smaller lakes.

The park's woodland, grassland and wetlands support elephant, giraffe, zebra, hippo and sitatunga, and the lakes attract many birds. Tourism is only beginning here, so facilities are simple and you are likely to have the park to yourself.

It suits experienced safari travellers looking for somewhere new.`,
  'ibanda-kyerwa': `${DRAFT}Ibanda-Kyerwa became a national park in 2019. It lies in the hills of the Kagera region in the far north-west of Tanzania, along the border with Uganda.

The landscape is rolling hills, valleys and woodland, with antelope, primates and a rich birdlife. Visitor facilities are still limited, and visits need careful planning.

The park is for travellers who want to explore the least-known corners of Tanzania.`,
  'rumanyika-karagwe': `${DRAFT}Rumanyika-Karagwe National Park was created in 2019 in the Kagera region of north-western Tanzania. Its hills, valleys and swamps lie in some of the country's most remote country.

Wildlife includes sitatunga, antelope and primates, and the wetlands are good for birds. There are few visitors and simple facilities, so it is best combined with other parks in the west.

It suits experienced travellers who are happy to trade comfort for real wilderness.`,
  kigosi: `${DRAFT}Kigosi National Park lies in west-central Tanzania and became a national park in 2019. It is part of a large wetland system of rivers, swamps and miombo woodland.

The wetlands are its main attraction, particularly for birders: the area is one of the few in Tanzania where the rare shoebill may be found. Sitatunga, hippo and buffalo live in and around the swamps.

Facilities are basic and the park sees very few visitors.`,
  'ugalla-river': `${DRAFT}Ugalla River National Park, upgraded in 2019, protects a wide area of miombo woodland along the Ugalla River in western Tanzania.

The river and its floodplains support hippo and crocodile, and the woodland is home to sable and roan antelope, elephant and many birds. Walking safaris and fishing are possible.

It is a remote destination for seasoned safari travellers, best visited in the dry season.`,
};

/** Stand-in text the seed used before this copy existed; only fields that still contain it are replaced. */
export const STAND_IN = /to be supplied by Hakuna Matata Tanzania|Placeholder itinerary|awaiting confirmation|^To be confirmed$/i;

interface Day {
  day: number;
  title: string;
  description: string;
  accommodation?: string;
  meals?: string;
}

/** Overlays the draft day copy on a tour itinerary, keeping each day's number and title. */
export function withTourDays<T extends Day>(slug: string, days: T[]): T[] {
  const copy = tourCopy[slug];
  if (!copy || copy.days.length !== days.length) return days;
  return days.map((d, i) => {
    const c = copy.days[i]!; // lengths checked above
    // Optional fields absent from the copy are removed rather than left as stand-ins.
    const rest: Day = { ...d };
    delete rest.accommodation;
    delete rest.meals;
    return { ...rest, description: c.description, ...(c.accommodation ? { accommodation: c.accommodation } : {}), ...(c.meals ? { meals: c.meals } : {}) } as T;
  });
}

/** True when any day of an itinerary still holds stand-in text. */
export const hasStandInDays = (days: unknown): boolean =>
  Array.isArray(days) && days.some((d) => [d?.description, d?.accommodation, d?.meals].some((v) => typeof v === 'string' && STAND_IN.test(v)));
