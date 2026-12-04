// Park seed data.
// The 22 TANAPA national parks plus Ngorongoro Conservation Area (featured by the brand, not a national park).
// TODO: confirm with client — all summaries, descriptions, wildlife lists, best months and activities
// are drafted from general knowledge and must be reviewed before launch (see CONTENT_TODO.md).

type Circuit = 'NORTHERN' | 'SOUTHERN' | 'WESTERN' | 'COASTAL';
type ParkType = 'NATIONAL_PARK' | 'CONSERVATION_AREA' | 'GAME_RESERVE' | 'MARINE_RESERVE';

export interface ParkSeed {
  slug: string;
  name: string;
  circuit: Circuit;
  type: ParkType;
  summary: string;
  wildlife: string[];
  bestMonths: number[];
  activities: string[];
}

const DRY = [6, 7, 8, 9, 10];
const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const parks: ParkSeed[] = [
  // Northern Circuit
  { slug: 'serengeti', name: 'Serengeti National Park', circuit: 'NORTHERN', type: 'NATIONAL_PARK',
    summary: 'Endless plains, the Great Migration and some of the densest big-cat populations in Africa.',
    wildlife: ['Wildebeest', 'Zebra', 'Lion', 'Leopard', 'Cheetah', 'Elephant', 'Nile crocodile', 'Hyena'],
    bestMonths: ALL, activities: ['Game drives', 'Hot-air balloon safari', 'Migration river crossings', 'Calving season (Ndutu)'] },
  { slug: 'ngorongoro', name: 'Ngorongoro Conservation Area', circuit: 'NORTHERN', type: 'CONSERVATION_AREA',
    summary: 'A collapsed volcanic caldera holding one of the best chances of seeing black rhino in East Africa.',
    wildlife: ['Black rhino', 'Lion', 'Elephant', 'Buffalo', 'Hippo', 'Flamingo', 'Golden jackal'],
    bestMonths: ALL, activities: ['Crater floor game drive', 'Crater rim walks', 'Maasai cultural visits', 'Olduvai Gorge'] },
  { slug: 'tarangire', name: 'Tarangire National Park', circuit: 'NORTHERN', type: 'NATIONAL_PARK',
    summary: 'Baobab-studded landscapes and large dry-season elephant herds along the Tarangire River.',
    wildlife: ['Elephant', 'Lion', 'Leopard', 'Giraffe', 'Fringe-eared oryx', 'Python', 'Over 500 bird species'],
    bestMonths: DRY, activities: ['Game drives', 'Walking safaris (outside park boundary)', 'Birding'] },
  { slug: 'lake-manyara', name: 'Lake Manyara National Park', circuit: 'NORTHERN', type: 'NATIONAL_PARK',
    summary: 'Groundwater forest, a soda lake and the escarpment of the Great Rift Valley in a compact park.',
    wildlife: ['Elephant', 'Baboon', 'Blue monkey', 'Flamingo', 'Hippo', 'Tree-climbing lion (occasional)'],
    bestMonths: [1, 2, 6, 7, 8, 9, 10], activities: ['Game drives', 'Treetop walkway', 'Canoeing (seasonal)', 'Birding'] },
  { slug: 'arusha', name: 'Arusha National Park', circuit: 'NORTHERN', type: 'NATIONAL_PARK',
    summary: 'Mount Meru, Momella lakes and montane forest, a short drive from our Arusha headquarters.',
    wildlife: ['Colobus monkey', 'Giraffe', 'Buffalo', 'Flamingo', 'Bushbuck'],
    bestMonths: [1, 2, 6, 7, 8, 9, 10, 12], activities: ['Walking safaris', 'Canoeing on Momella lakes', 'Mount Meru trek', 'Game drives'] },
  { slug: 'kilimanjaro', name: 'Kilimanjaro National Park', circuit: 'NORTHERN', type: 'NATIONAL_PARK',
    summary: "Africa's highest mountain, from rainforest to glaciers at Uhuru Peak, 5,895m.",
    wildlife: ['Colobus monkey', 'Blue monkey', 'Alpine birdlife', 'Giant groundsel (flora)'],
    bestMonths: [1, 2, 3, 6, 7, 8, 9, 10], activities: ['Summit treks', 'Day hikes', 'Shira Plateau excursions'] },
  { slug: 'mkomazi', name: 'Mkomazi National Park', circuit: 'NORTHERN', type: 'NATIONAL_PARK',
    summary: 'Semi-arid wilderness bordering Kenya, home to a black rhino sanctuary and African wild dog programme.',
    wildlife: ['Black rhino (sanctuary)', 'African wild dog', 'Gerenuk', 'Lesser kudu', 'Elephant'],
    bestMonths: DRY, activities: ['Game drives', 'Rhino sanctuary visit', 'Birding'] },

  // Southern Circuit
  { slug: 'nyerere', name: 'Nyerere National Park (Selous)', circuit: 'SOUTHERN', type: 'NATIONAL_PARK',
    summary: "Tanzania's largest park, carved from the Selous, with boat safaris on the Rufiji River.",
    wildlife: ['African wild dog', 'Elephant', 'Lion', 'Hippo', 'Crocodile', 'Buffalo'],
    bestMonths: DRY, activities: ['Boat safaris', 'Walking safaris', 'Game drives', 'Fly-camping (seasonal)'] },
  { slug: 'ruaha', name: 'Ruaha National Park', circuit: 'SOUTHERN', type: 'NATIONAL_PARK',
    summary: 'Remote, rugged and lion-rich, with the Great Ruaha River as its lifeline.',
    wildlife: ['Lion', 'Elephant', 'Greater kudu', 'Sable antelope', 'Wild dog', 'Leopard'],
    bestMonths: DRY, activities: ['Game drives', 'Walking safaris', 'Birding'] },
  { slug: 'mikumi', name: 'Mikumi National Park', circuit: 'SOUTHERN', type: 'NATIONAL_PARK',
    summary: 'Open floodplains within easy reach of Dar es Salaam, ideal for short safaris.',
    wildlife: ['Lion', 'Elephant', 'Giraffe', 'Zebra', 'Buffalo', 'Hippo'],
    bestMonths: DRY, activities: ['Game drives', 'Short safaris from Dar es Salaam'] },
  { slug: 'udzungwa', name: 'Udzungwa Mountains National Park', circuit: 'SOUTHERN', type: 'NATIONAL_PARK',
    summary: 'Rainforest-clad mountains with waterfalls and endemic primates, explored on foot.',
    wildlife: ['Udzungwa red colobus', 'Sanje mangabey', 'Endemic birds', 'Butterflies'],
    bestMonths: DRY, activities: ['Forest hiking', 'Sanje waterfall hike', 'Primate tracking'] },
  { slug: 'kitulo', name: 'Kitulo National Park', circuit: 'SOUTHERN', type: 'NATIONAL_PARK',
    summary: "The 'Garden of God': a high plateau famous for its wildflowers and orchids.",
    wildlife: ['Orchids and wildflowers', "Denham's bustard", 'Montane birds'],
    bestMonths: [12, 1, 2, 3, 4], activities: ['Botanical walks', 'Hiking', 'Birding'] },

  // Coastal
  { slug: 'saadani', name: 'Saadani National Park', circuit: 'COASTAL', type: 'NATIONAL_PARK',
    summary: 'Where the bush meets the Indian Ocean: game drives and beach in one park.',
    wildlife: ['Elephant', 'Giraffe', 'Hippo', 'Green turtle', 'Dolphin'],
    bestMonths: [1, 2, 6, 7, 8, 9, 10], activities: ['Game drives', 'Wami River boat trips', 'Beach walks', 'Turtle nesting (seasonal)'] },

  // Western Circuit
  { slug: 'mahale', name: 'Mahale Mountains National Park', circuit: 'WESTERN', type: 'NATIONAL_PARK',
    summary: 'Forested mountains on Lake Tanganyika and one of the best places in Africa to track wild chimpanzees.',
    wildlife: ['Chimpanzee', 'Red colobus', 'Blue monkey', 'Lake Tanganyika fish'],
    bestMonths: [7, 8, 9, 10], activities: ['Chimpanzee trekking', 'Lake swimming', 'Dhow excursions'] },
  { slug: 'katavi', name: 'Katavi National Park', circuit: 'WESTERN', type: 'NATIONAL_PARK',
    summary: 'One of Tanzania\'s least-visited parks, with vast buffalo herds and crowded hippo pools late in the dry season.',
    wildlife: ['Buffalo', 'Hippo', 'Crocodile', 'Lion', 'Elephant', 'Roan antelope'],
    bestMonths: DRY, activities: ['Game drives', 'Walking safaris', 'Fly-camping'] },
  { slug: 'gombe', name: 'Gombe National Park', circuit: 'WESTERN', type: 'NATIONAL_PARK',
    summary: "Small lakeshore park made famous by Jane Goodall's long-running chimpanzee research.",
    wildlife: ['Chimpanzee', 'Olive baboon', 'Red-tailed monkey', 'Red colobus'],
    bestMonths: DRY, activities: ['Chimpanzee trekking', 'Forest walks', 'Lake Tanganyika swimming'] },
  { slug: 'rubondo-island', name: 'Rubondo Island National Park', circuit: 'WESTERN', type: 'NATIONAL_PARK',
    summary: 'A forested island in Lake Victoria with sitatunga, birdlife and a habituated chimpanzee group.',
    wildlife: ['Sitatunga', 'Chimpanzee', 'African fish eagle', 'Hippo', 'Crocodile'],
    bestMonths: [6, 7, 8, 12, 1, 2], activities: ['Chimpanzee tracking', 'Boat trips', 'Sport fishing', 'Birding'] },
  { slug: 'saanane-island', name: 'Saanane Island National Park', circuit: 'WESTERN', type: 'NATIONAL_PARK',
    summary: "Tanzania's smallest national park: rocky islets in Lake Victoria just off Mwanza.",
    wildlife: ['Rock hyrax', 'Impala', 'Monitor lizard', 'Water birds'],
    bestMonths: DRY, activities: ['Walking trails', 'Boat trips', 'Sunset viewing'] },
  { slug: 'burigi-chato', name: 'Burigi-Chato National Park', circuit: 'WESTERN', type: 'NATIONAL_PARK',
    summary: 'A newer park west of Lake Victoria, with lakes, woodland and few visitors.',
    wildlife: ['Elephant', 'Giraffe', 'Zebra', 'Sitatunga', 'Hippo'],
    bestMonths: DRY, activities: ['Game drives', 'Boat trips on Lake Burigi', 'Birding'] },
  { slug: 'ibanda-kyerwa', name: 'Ibanda-Kyerwa National Park', circuit: 'WESTERN', type: 'NATIONAL_PARK',
    summary: 'Remote hills on the Uganda border, gazetted in 2019 and barely visited.',
    wildlife: ['Antelope species', 'Primates', 'Birdlife'],
    bestMonths: [6, 7, 8, 9], activities: ['Game drives', 'Hiking'] },
  { slug: 'rumanyika-karagwe', name: 'Rumanyika-Karagwe National Park', circuit: 'WESTERN', type: 'NATIONAL_PARK',
    summary: 'Hills, valleys and swamps in the far north-west, offering true off-the-map wilderness.',
    wildlife: ['Sitatunga', 'Chimpanzee', 'Antelope species', 'Birdlife'],
    bestMonths: [6, 7, 8, 9], activities: ['Game drives', 'Hiking', 'Birding'] },
  { slug: 'kigosi', name: 'Kigosi National Park', circuit: 'WESTERN', type: 'NATIONAL_PARK',
    summary: 'Wetlands and miombo woodland in western Tanzania, known for its birding.',
    wildlife: ['Shoebill (rare)', 'Sitatunga', 'Hippo', 'Buffalo'],
    bestMonths: DRY, activities: ['Birding', 'Game drives'] },
  { slug: 'ugalla-river', name: 'Ugalla River National Park', circuit: 'WESTERN', type: 'NATIONAL_PARK',
    summary: 'Riverine miombo wilderness centred on the Ugalla River, for seasoned safari travellers.',
    wildlife: ['Sable antelope', 'Roan antelope', 'Elephant', 'Hippo', 'Crocodile'],
    bestMonths: DRY, activities: ['Game drives', 'Walking safaris', 'Sport fishing'] },
];
