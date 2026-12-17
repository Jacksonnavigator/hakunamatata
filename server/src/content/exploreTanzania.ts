// The client's destination directory, word for word ("TANZANIA ALL ATRACTIONS .pdf", December 2026).
// One section per city or town: the tagline in the heading, the intro, then one paragraph per attraction.
import type { PageContent, PageSection } from './pages.ts';

type Town = [id: string, name: string, tagline: string, intro: string, attractions: [string, string][]];

const towns: Town[] = [
  // Major cities and capitals
  ['dar-es-salaam', 'Dar es Salaam', 'The commercial & cultural hub',
    "Tanzania's largest city blends Swahili coastal energy, colonial heritage, bustling markets, and easy island escapes along the Indian Ocean.", [
      ['National Museum and House of Culture', "Explore Tanzania's history, archaeology, and cultural heritage through exhibits dating back to 1934."],
      ['Village Museum (Makumbusho)', 'Step into traditional Tanzanian architecture and living heritage from communities across the country.'],
      ['Askari Monument', 'A historic bronze statue honoring local soldiers who served in the Carrier Corps during World War I.'],
      ['Kariakoo & Kivukoni Fish Markets', 'Experience the pulse of daily life, spices, textiles, and freshly caught seafood.'],
      ['Coco Beach & Island Day Trips', 'Relax along the waterfront or head out to nearby islands including Bongoyo, Mbudya, and Sinda Island.'],
      ['Water World', 'A family-friendly park featuring pools, water slides, and splash playgrounds.'],
    ]],
  ['arusha', 'Arusha', 'The safari capital',
    "Set at the foot of Mount Meru, Arusha is the gateway to Tanzania's world-famous northern safari circuit and a vibrant hub for art, history, and outdoor adventure.", [
      ['Arusha Clock Tower', 'The iconic central landmark marking the halfway point between Cairo and Cape Town.'],
      ['National Natural History Museum', "Discover exhibits covering the region's wildlife, paleontology, and human origins."],
      ['Arusha Declaration Monument & Cultural Heritage Centre', 'Dive into modern Tanzanian history, contemporary art, and local craftsmanship.'],
      ['Maasai Market', 'Browse handcrafted jewelry, kitenge fabrics, carvings, and souvenirs.'],
      ['Arusha National Park', 'Enjoy walking safaris, canoeing, Ngurdoto Crater, and views of Mount Meru right outside the city.'],
      ['Coffee Plantation Tours & Chemka Hot Springs', 'Pair local farm-to-cup experiences with a dip in crystal-clear natural springs.'],
    ]],
  ['zanzibar-city', 'Zanzibar City (Unguja)', 'Coastal heritage & island life',
    'A crossroads of African, Arab, Indian, and European influences, Zanzibar pairs UNESCO-listed streets with white-sand beaches and marine adventures.', [
      ['Stone Town', "Wander winding coral-stone alleys past the House of Wonders, Old Fort, Christ Church Anglican Cathedral, and St. Joseph's Cathedral."],
      ['Forodhani Night Market', 'Sample grilled seafood, Zanzibar pizza, and fresh sugarcane juice along the waterfront after sunset.'],
      ['Paje Beach & The Safari Blue', 'Unwind on powder-white sands or sail from Fumba Village on traditional dhow excursions to sandbanks and coral reefs.'],
      ["Cheetah's Rock", 'An educational wildlife rescue and conservation center in Kama offering up-close learning experiences.'],
      ['Spice Farm Tours & Jozani-Chwaka Bay National Park', "Explore aromatic spice plantations and spot endemic red colobus monkeys in the island's mangrove and forest reserves."],
      ['Prison Island (Changuu), Bawe & Chumbe', 'Take short boat trips for snorkeling, giant tortoises, and marine conservation.'],
    ]],
  ['mwanza', 'Mwanza', 'The rock city',
    'Resting on the southern shores of Lake Victoria, Mwanza is famed for its dramatic balancing granite boulders, lakefront sunsets, and easy access to island wildlife.', [
      ['Bismarck Rock', "The city's signature balancing granite formation rising out of Lake Victoria near the Kamanga ferry."],
      ['Capri Point Lookout & Rock Beach Garden', 'Scenic lakeside spots for sunsets, local tilapia (sato), and views of the city skyline.'],
      ['Saanane Island National Park', "Tanzania's smallest national park, reachable by a short boat ride across Lake Victoria."],
      ['Historical Sites', 'Visit the German-era Gunzert House, the historic Hanging Tree, and the bustling Mwaloni Fish Market.'],
      ['Bujora Cultural Centre & Sukuma Museum', 'Learn about Sukuma traditions, history, and music.'],
      ['Lake Victoria Boat Trips & Ukerewe Island', 'Explore islands, fishing communities, and western gateways toward Rubondo Island and the Serengeti.'],
    ]],
  ['dodoma', 'Dodoma', 'The political capital',
    'Located in the heart of Tanzania, Dodoma blends national civic landmarks with a growing wine-making region and ancient rock art nearby.', [
      ['Gadaffi Mosque', "One of the city's most prominent architectural landmarks."],
      ['Nyerere Square & Parliament Buildings (Bunge)', "Explore the civic center and heart of Tanzania's national government."],
      ['Vineyards & Wine Tasting', 'Tour local vineyards and sample Tanzanian wines produced in the central highlands.'],
      ['Kondoa Rock Art Sites (UNESCO)', 'Day trip north of the city to view ancient prehistoric rock paintings.'],
    ]],
  ['tanga', 'Tanga', 'Historic coastal retreat',
    "One of Tanzania's oldest port cities, Tanga offers limestone caves, ancient Swahili ruins, quiet beaches, and rich marine life.", [
      ['Amboni Caves', 'Explore impressive Jurassic-age limestone cave chambers on guided tours just outside the city.'],
      ['URITHI Tanga Museum', "Discover the region's coastal trade history, colonial architecture, and heritage along Independence Avenue."],
      ['Mangrove BoardWalk & Raskazone View', 'Stroll through coastal mangroves and take in elevated views of the Indian Ocean.'],
      ['Tongoni Ruins & Morning Fish Market', 'Visit historic mosque ruins and tombs or watch the daily catch come ashore.'],
      ['Tanga Coelacanth Marine Park & Toten Island', 'Enjoy tranquil beaches, coral reefs, and island excursions.'],
    ]],
  ['mbeya', 'Mbeya', 'The highland city',
    "Framed by lush mountain ranges, tea estates, and sweeping valleys, Mbeya anchors Tanzania's scenic Southern Highlands.", [
      ['Mbeya Peak & Kawetele Mountain', 'Rewarding highland hikes offering panoramic views across the Rift Valley.'],
      ['Mbeya Range Forest Reserve', 'Peaceful wooded trails, birdlife, and crisp mountain air right above the city.'],
      ['Waterfalls & Tea Plantations', 'Explore the rolling green landscapes and southern highland farms surrounding the urban center.'],
    ]],
  // Key municipalities and regional urban centres
  ['moshi', 'Moshi', 'Base of Mount Kilimanjaro',
    "A laid-back highland town beneath Africa's highest peak, Moshi is a favorite for trekkers, cyclists, and cultural travelers.", [
      ['Mount Kilimanjaro Gateway', 'Launch point for summit expeditions and scenic day hikes along the lower slopes.'],
      ['Materuni Waterfall & Coffee Tours', 'Hike through lush foothills, swim beneath the falls, and roast fresh Arabica coffee with local Chagga hosts.'],
      ['Rau Eco & Cultural Tourism Enterprise', 'Guided cycling and walking excursions through forest reserves on the edge of town.'],
      ['Shimbwe Waterfalls & Chemka Hot Springs', 'Combine refreshing waterfall hikes with a dip in natural geothermal springs.'],
    ]],
  ['morogoro', 'Morogoro', 'Gateway to the Uluguru Mountains',
    'Set along key rail and road routes inland from Dar es Salaam, Morogoro combines dramatic mountain scenery with wildlife access.', [
      ['Uluguru Mountains', 'Hike scenic trails past waterfalls, forest reserves, and traditional hillside villages.'],
      ['Mikumi National Park', "One of Tanzania's most accessible safari parks for spotting elephants, lions, giraffes, and hippos."],
      ['Morning Side & Local Markets', 'Panoramic viewpoints overlooking the town and lively regional produce markets.'],
    ]],
  ['iringa', 'Iringa', 'Southern Highlands heritage hub',
    'A historic highland town perched above the Little Ruaha River valley, known for its crisp climate and rich history.', [
      ['Ruaha National Park', "Tanzania's largest national park, famous for massive elephant herds, lions, wild dogs, and dramatic baobab landscapes."],
      ['Isimila Stone Age Site', 'Archaeological site showcasing ancient stone tools and dramatic eroded sandstone pillars.'],
      ['Iringa Boma & Gangilonga Rock', 'Regional history museum and a hilltop boulder offering sweeping views over the town.'],
    ]],
  ['kigoma', 'Kigoma', 'Lake Tanganyika port',
    "Tanzania's western lakeside hub sits on the shores of Lake Tanganyika, the world's longest and second-deepest freshwater lake.", [
      ['Gombe Stream National Park', "Famous for chimpanzee trekking and Dr. Jane Goodall's pioneering primate research."],
      ['Mahale Mountains National Park', 'Remote forested mountains bordering Lake Tanganyika, home to wild chimpanzees and clear sandy coves.'],
      ['Ujiji Historical Site', 'Historic town near Kigoma featuring the Livingstone-Stanley Memorial and old caravan-route heritage.'],
    ]],
  ['tabora', 'Tabora', 'Historic caravan & rail hub',
    "One of Tanzania's oldest inland trading towns, steeped in 19th-century exploration and independence-era history.", [
      ["Livingstone's House (Kwihara)", 'A well-preserved museum marking the historic Arab and European explorer stopover.'],
      ['German Boma & Railway Heritage', 'Colonial-era architecture and classic central railway landmarks.'],
      ['Central Market & Surrounding Woodlands', 'Experience regional trade and nearby Miombo forest landscapes.'],
    ]],
  ['bukoba', 'Bukoba', 'Northwestern Lake Victoria town',
    'A lush, green town on the western shore of Lake Victoria in Kagera Region, known for banana plantations and coffee.', [
      ['Lake Victoria Waterfront & Beaches', 'Relaxed sandy bays and fishing harbors along the lake.'],
      ['Kagera Museum & Local Markets', 'Discover Haya cultural heritage, local crafts, and traditional coffee farming.'],
      ['Rumanyika-Karagwe & Burigi-Chato Access', 'Gateway to northwestern savannah and woodland wildlife reserves.'],
    ]],
  ['musoma', 'Musoma', 'Eastern Lake Victoria hub',
    'A quiet lakeside peninsula town serving as a scenic stopover between Lake Victoria and the northern wilderness.', [
      ['Lake Victoria Shorelines & Makoko', 'Peaceful waterfront walks, rocky islets, and boat rides.'],
      ['Mwalimu Nyerere Museum (Butiama)', "Located nearby, honoring Tanzania's founding father with historical artifacts and exhibits."],
      ['Serengeti Western Corridor Access', 'Convenient staging point for entering the western side of the Serengeti.'],
    ]],
  ['mtwara', 'Mtwara', 'Southern coastal port',
    'Located in southeastern Tanzania near the Mozambique border, Mtwara offers unspoiled beaches and Swahili coastal history.', [
      ['Mikindani Historic Town', 'Restored colonial and Swahili buildings, old slave-route sites, and a scenic bay.'],
      ['Mnazi Bay–Ruvuma Estuary Marine Park', 'Coral reefs, mangroves, sea turtles, and quiet coastal islands.'],
      ['Msangamkuu Beach', 'Uncrowded Indian Ocean beaches ideal for swimming and relaxing.'],
    ]],
  ['lindi-kilwa', 'Lindi & Kilwa', 'Medieval Swahili coast',
    "Along the southeastern shoreline, Lindi and neighboring Kilwa preserve some of East Africa's most significant ancient ruins.", [
      ['Ruins of Kilwa Kisiwani & Songo Mnara (UNESCO)', 'Explore the 11th–13th century Great Mosque, coral-stone palaces, and medieval sultanate ruins.'],
      ['Lindi Coastal Promenade & Old Boma', 'Historic German-era waterfront architecture and calm harbor views.'],
    ]],
  ['songea', 'Songea', 'Ruvuma highland center',
    'A southern town rich in cultural history and lush agricultural surroundings.', [
      ['Maji Maji Memorial Museum', 'Commemorates the historic Maji Maji resistance movement with powerful exhibits and monuments.'],
      ['Surrounding Hills & Lake Nyasa Day Trips', "Scenic drives toward Tanzania's crystal-clear southern rift lake at Mbamba Bay."],
    ]],
  ['singida', 'Singida', 'Central Rift Valley lakes',
    'An inland town surrounded by semi-arid plains, rocky outcrops, and seasonal salt lakes.', [
      ['Lake Singidani & Lake Kindai', 'Scenic lakeside areas popular for birdlife and peaceful sunsets.'],
      ['Rocky Landscapes & Local Markets', 'Granite boulder formations and vibrant central Tanzanian trade markets.'],
    ]],
  ['shinyanga-kahama', 'Shinyanga & Kahama', 'Lake Zone trade & agricultural hubs',
    'Busy inland centers south of Mwanza linking agriculture, commerce, and regional transit corridors.', [
      ['Sukuma Cultural Heritage & Local Markets', 'Traditional craft markets, music, and everyday regional life.'],
      ['Williamson Diamond Mine (Mwadui)', 'Historic mining heritage located near Shinyanga.'],
    ]],
  ['babati', 'Babati', 'Manyara Region gateway',
    'A lively market town set along the Great North Road beneath Mount Kwaraa.', [
      ['Lake Babati', 'Known for resident hippos, fishing canoes, and abundant birdlife.'],
      ['Tarangire & Lake Manyara Access', "Minutes from Tanzania's famous elephant parks and Rift Valley escarpments."],
      ['Mount Kwaraa Hikes', 'Challenging day climbs offering panoramic views over the Rift Valley.'],
    ]],
  ['njombe', 'Njombe', 'Southern highland tea & pine country',
    "One of Tanzania's coolest highland towns, framed by rolling green estates and waterfalls.", [
      ['Kitulo National Park (Nearby)', 'Known as the "Serengeti of Flowers" for its seasonal wildflower blooms and highland birdlife.'],
      ['Hagafilo Waterfall & Tea Estates', 'Scenic waterfall walks and guided visits to highland tea plantations.'],
    ]],
  ['sumbawanga-mpanda', 'Sumbawanga & Mpanda', 'Southwestern & Katavi gateways',
    'Remote western towns offering untouched wilderness and dramatic Rift Valley scenery.', [
      ['Katavi National Park (from Mpanda)', 'Wild, uncrowded savannahs famous for huge hippo pods, buffaloes, and lions.'],
      ['Kalambo Falls (near Sumbawanga)', "One of Africa's tallest uninterrupted waterfalls along the Zambia border."],
      ['Lake Rukwa', 'Vast, remote rift lake attracting flamingos and wetland birds.'],
    ]],
  ['geita-bariadi', 'Geita & Bariadi', 'Western Lake Zone towns',
    'Growing regional centers west and east of Mwanza with easy access to lakes and wildlife corridors.', [
      ['Rubondo Island & Burigi-Chato Access (from Geita)', 'Boat and road access to forest-lined islands and savannah parks.'],
      ['Serengeti Western Corridor Access (from Bariadi)', 'Close proximity to the seasonal wildebeest migration routes.'],
    ]],
  ['transit-hubs', 'Kibaha, Vwawa, Tunduma & Kasulu', 'Regional transit & border hubs',
    "Important connective towns across Tanzania's coastal, southwestern, and western corridors.", [
      ['Kibaha', 'Easy access to Pugu Hills Nature Forest Reserve and highway routes west of Dar es Salaam toward Nyerere and Mikumi.'],
      ['Vwawa & Tunduma', "Southern highland gateway towns offering access to the Mbozi Meteorite Site (one of the world's largest iron meteorites) and cross-border trade routes toward Zambia."],
      ['Kasulu', 'Western highland town offering scenic hills, local markets, and road access toward Kigoma and Gombe.'],
    ]],
  ['pemba', 'Pemba Island (Chake Chake & Wete)', 'The green island of Zanzibar',
    'Quieter and lusher than Unguja, Pemba is famous for clove plantations, untouched reefs, and ancient ruins.', [
      ['Chake Chake', 'Home to the historic Old Fort, Pemba Museum, and central clove markets.'],
      ['Wete & Ngezi Forest Reserve', 'Lush northern rainforest canopy walks, endemic wildlife, and peaceful coastal harbors.'],
      ['Kigomasha Peninsula & Ras Mkumbuu Ruins', 'Historic 1904 lighthouse, medieval coral-stone ruins, and pristine snorkeling reefs.'],
    ]],
  // Key towns and tourism hubs
  ['korogwe', 'Korogwe', 'Usambara Mountains gateway',
    'Located in Tanga Region along the northern highway, Korogwe is a lush valley town surrounded by scenic mountain ranges and historic sisal estates.', [
      ['Usambara Mountains Access', 'Gateway to cool highland forest hikes, panoramic viewpoints, and mountain villages.'],
      ['Pangani River & Local Markets', 'River scenery and vibrant regional trade linking the coast to Arusha.'],
    ]],
  ['handeni', 'Handeni', 'Historic inland town',
    'A quiet transit and agricultural town in western Tanga Region connecting coastal and inland routes.', [
      ['Surrounding Hills & Traditional Villages', 'Authentic Zigua cultural heritage, local markets, and peaceful rural landscapes.'],
    ]],
  ['makambako', 'Makambako', 'Southern Highlands junction',
    'One of the fastest-growing commercial towns in Njombe Region, sitting at the crossroads of the Southern Highlands highway and railway.', [
      ['Highland Landscapes & Trade Markets', 'Bustling regional produce markets and scenic rolling hills linking Iringa, Mbeya, and Njombe.'],
    ]],
  ['mafinga', 'Mafinga', 'Iringa highland timber town',
    'A cool, pine-forested town in Iringa Region along the main road between Iringa and Mbeya.', [
      ['Sao Hill Forest & Cool Climate', 'Vast pine plantations, crisp mountain air, and easy highway access to both Ruaha and Udzungwa Mountains.'],
    ]],
  ['karatu', 'Karatu', 'Safari circuit hub',
    "Sitting between Lake Manyara and Ngorongoro, Karatu is one of Tanzania's busiest tourism stops.", [
      ['Ngorongoro Crater Rim', "Immediate gateway to the world's largest intact volcanic caldera and its dense wildlife population."],
      ['Lake Manyara National Park & Coffee Farms', 'Tree-climbing lions, hot springs, and boutique highland coffee estates.'],
    ]],
  ['lushoto', 'Lushoto', 'Little Switzerland of Tanzania',
    'Perched high in the West Usambara Mountains, Lushoto is a favorite for hikers, cyclists, and travelers seeking cool mountain air.', [
      ['Irente Viewpoint', 'Dramatic cliffside views plunging over the Maasai plains below.'],
      ['Magamba Rainforest Reserve', 'Guided hikes to spot black-and-white colobus monkeys, waterfalls, and World War I caves.'],
    ]],
  ['bagamoyo-pangani', 'Bagamoyo & Pangani', 'Historic coastal towns',
    'Charming heritage towns along the Indian Ocean preserving centuries of Swahili and caravan-route history.', [
      ['Bagamoyo', 'Historic 19th-century caravan port featuring Kaole Ruins, the Old Fort, Catholic Mission Museum, and quiet palm-lined beaches.'],
      ['Pangani', 'A sleepy Swahili coastal town beside the Pangani River offering historic architecture, sandbank boat trips, and direct access to Saadani National Park.'],
    ]],
];

const sections: PageSection[] = towns.map(([id, name, tagline, intro, attractions]) => ({
  id,
  heading: `${name}: ${tagline.toLowerCase()}`,
  body: [intro, ...attractions.map(([title, text]) => `${title}: ${text}`)].join('\n\n'),
}));

export const exploreTanzaniaPage: PageContent = {
  slug: 'explore-tanzania',
  metaTitle: 'Explore Tanzania: Top Attractions by City & Town | Hakuna Matata Tanzania',
  metaDescription: 'Top attractions in every major Tanzanian city and town, from Dar es Salaam, Arusha and Zanzibar to Lake Victoria and the Southern Highlands.',
  eyebrow: 'Destinations',
  title: 'Explore Tanzania: top attractions by city & town',
  intro: 'From the Indian Ocean coast and spice islands to the northern safari circuit, Lake Victoria, and the Southern Highlands, every city and regional center in Tanzania offers its own mix of heritage, culture, and nature.',
  heroImage: '/images/pages/parks.svg',
  features: [],
  sections,
  isPlaceholder: false,
};
