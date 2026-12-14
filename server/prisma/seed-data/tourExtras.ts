// DRAFT trip-specific highlights and FAQs (content pass, December 2026), in our own words, from general
// and stable facts about each destination. No prices. Listed in CONTENT_TODO.md for the client to review.
// The seed uses them for new databases; `npm run content:apply` writes them into an existing database
// only where a trip still has the seed's original highlights and the shared default FAQs.
import { DRAFT } from './longform.ts';

export interface TourExtras {
  highlights: string[];
  faqs: { question: string; answer: string }[];
  /** Replaces the shared safari inclusions/exclusions where they do not fit the trip (a climb, a beach stay). */
  inclusions?: string[];
  exclusions?: string[];
  /** Replaces the shared safari FAQs (fees, vehicle, guide) where they do not fit the trip. */
  baseFaqs?: { question: string; answer: string }[];
}

export const tourExtras: Record<string, TourExtras> = {
  'serengeti-6-day-safari': {
    highlights: [
      'Great Migration (seasonal)',
      'Big cats of the central Serengeti',
      'Ngorongoro Crater floor',
      "Tarangire's elephants and baobabs",
      'Three nights in the Serengeti',
      'A night on the Ngorongoro highlands',
    ],
    faqs: [
      { question: 'Will we see the Great Migration?',
        answer: `${DRAFT}The herds move through the year: roughly December to March in the southern Serengeti, where the calves are born around January and February; around June and July in the western Serengeti; and roughly August to October in the north, near the Mara River. We plan your Serengeti nights around where the herds are likely to be when you travel. Big cats and resident wildlife are seen all year.` },
      { question: 'Can we add more days?',
        answer: `${DRAFT}Yes. Popular additions are a night at Lake Manyara, a visit to the Hadzabe and Datoga at Lake Eyasi, an extra Serengeti night in a second area, or a few days on Zanzibar at the end.` },
      { question: 'How cold is the Ngorongoro rim?',
        answer: `${DRAFT}The rim is above 2,200 metres, so evenings and early mornings are cool all year, and can be cold in June to August. Bring a warm fleece and a jacket.` },
    ],
  },
  'kilimanjaro-lemosho-8-day': {
    highlights: [
      'Uhuru Peak, 5,895m',
      'Shira Plateau',
      'Barranco Wall',
      'Quiet western start through rainforest',
      'Climb high, sleep low at Lava Tower',
      'Sunrise from the crater rim',
    ],
    faqs: [
      { question: 'Why eight days?',
        answer: `${DRAFT}The extra days give your body more time to adjust to the altitude, which is the biggest factor in reaching the summit. The route climbs to Lava Tower at about 4,630m and sleeps lower at Barranco, which also helps acclimatisation.` },
      { question: 'Is the Barranco Wall difficult?',
        answer: `${DRAFT}It is a steep scramble of about two hours where you sometimes use your hands, but it is not technical climbing and no ropes are needed. Your guides help you through the trickier steps.` },
      { question: 'What is summit night like?',
        answer: `${DRAFT}You start around midnight from Barafu camp and climb slowly in the dark, reaching Stella Point on the crater rim around sunrise and Uhuru Peak soon after. It is cold, long and demanding, so warm layers, a good head torch and a steady pace matter.` },
      { question: 'Do I get a certificate?',
        answer: `${DRAFT}Yes. Kilimanjaro National Park issues certificates to climbers who reach the crater rim at Stella Point or the summit at Uhuru Peak. You receive yours at Mweka Gate on the way out.` },
    ],
    inclusions: [
      `${DRAFT}Kilimanjaro National Park entry, camping and rescue fees, itemised in your quote`,
      `${DRAFT}Licensed mountain guides, assistant guides, cook and porters`,
      `${DRAFT}Mountain tents, sleeping mats, mess tent with table and chairs`,
      `${DRAFT}All meals on the mountain and treated drinking water`,
      `${DRAFT}Daily health checks, pulse oximeter and emergency oxygen`,
      `${DRAFT}Transfers to and from the park gates`,
      `${DRAFT}Hotel nights in Moshi or Arusha before and after the climb`, // TODO: confirm with client
      `${DRAFT}Airport transfers`, // TODO: confirm with client
    ],
    exclusions: [
      `${DRAFT}International flights`,
      `${DRAFT}Tanzania visa`,
      `${DRAFT}Travel insurance covering trekking to 6,000 metres`,
      `${DRAFT}Personal climbing gear (sleeping bag and poles can be hired)`, // TODO: confirm with client
      `${DRAFT}Tips for the mountain crew`,
    ],
    baseFaqs: [
      { question: 'Are park fees included in the price?',
        answer: `${DRAFT}Yes. Kilimanjaro National Park entry, camping and rescue fees are itemised in your quote, so you can see exactly what is included.` },
      { question: 'Who will be on the mountain with us?',
        answer: `${DRAFT}A licensed lead guide, assistant guides depending on group size, a cook and a team of porters who carry the tents, food and your main bag. Porter loads are weighed at the gate and kept within the park's limits.` },
      { question: 'What do I need to carry myself?',
        answer: `${DRAFT}Only a daypack with water, snacks, rain gear, warm layers and your camera, usually 5 to 7 kg. We send a full packing list when you book.` },
    ],
  },
  'zanzibar-6-day-escape': {
    highlights: [
      'Stone Town walking tour',
      'Mnemba Atoll snorkelling',
      'Jozani Forest',
      'Spice farm visit',
      'Sunset on the Stone Town waterfront',
      'Two slow beach days',
    ],
    faqs: [
      { question: 'Which beach will we stay on?',
        answer: `${DRAFT}It depends on what you prefer. The north, around Nungwi and Kendwa, is livelier and less affected by the tides. The east coast is quieter, with wide lagoons where the sea goes out a long way at low tide. Tell us what you like and we will suggest the right area.` },
      { question: 'What should I wear in Stone Town?',
        answer: `${DRAFT}Zanzibar is a mostly Muslim island, so cover your shoulders and knees in Stone Town and in villages. Swimwear is fine on the beach and at your hotel.` },
      { question: 'Can non-swimmers join the snorkelling trip?',
        answer: `${DRAFT}Yes. Life jackets are available, and the boat crew can help you in the water. Sea conditions vary with the weather, so the crew decides where it is safe to snorkel on the day.` },
    ],
    inclusions: [
      `${DRAFT}Airport and hotel transfers on Zanzibar`,
      `${DRAFT}Accommodation and meals as listed`,
      `${DRAFT}Guided Stone Town walking tour`,
      `${DRAFT}Boat trip and snorkelling equipment for Mnemba`,
      `${DRAFT}Jozani Forest entry and guide`,
      `${DRAFT}Spice farm tour`,
    ],
    exclusions: [
      `${DRAFT}International flights`,
      `${DRAFT}Tanzania visa`,
      `${DRAFT}Travel insurance`,
      `${DRAFT}Zanzibar visitor insurance, paid on arrival`,
      `${DRAFT}Drinks and meals not listed`,
      `${DRAFT}Tips`,
    ],
    baseFaqs: [
      { question: 'What is included in the price?',
        answer: `${DRAFT}Your hotels, the meals listed, all transfers on the island and the excursions in the itinerary, with entry fees and guides. Your quote lists everything item by item.` },
      { question: 'How do we get around the island?',
        answer: `${DRAFT}In a private air-conditioned vehicle with a local driver for every transfer and excursion, so you never have to arrange taxis.` },
      { question: 'Can we add a safari before Zanzibar?',
        answer: `${DRAFT}Yes. Short flights link the Serengeti, Arusha and Dar es Salaam with Zanzibar, so a few days on safari fit easily before the beach.` },
    ],
  },
  'ngorongoro-crater-day-safari': {
    highlights: [
      'Black rhino',
      'Crater floor game drive',
      'Lion, buffalo and elephant',
      'Flamingos on the soda lake',
      'Views from the crater rim',
      'Picnic lunch on the crater floor',
    ],
    faqs: [
      { question: 'Are we sure to see a rhino?',
        answer: `${DRAFT}No sighting can be guaranteed, but the crater is one of the best places in Tanzania to see black rhino, usually at a distance across the open grassland. Bring binoculars.` },
      { question: 'How long do we spend in the crater?',
        answer: `${DRAFT}Most of the day. Time on the crater floor is limited by the conservation area's rules, so we start early to make the most of it, with a picnic lunch at a designated site.` },
      { question: 'Where does the day start?',
        answer: `${DRAFT}From Arusha or from Karatu, near the crater. Starting from Karatu, or adding a night there, means a shorter drive and more time on the crater floor.` },
    ],
  },
  'tarangire-safari': {
    highlights: [
      'Elephant herds',
      'Baobab landscapes',
      'The Tarangire River',
      'Over 500 bird species in the park',
      'Optional Lake Manyara extension',
    ],
    faqs: [
      { question: 'When is Tarangire at its best?',
        answer: `${DRAFT}In the dry season, roughly June to October, when the Tarangire River is the main water source and large numbers of elephants and other animals gather along it. The park is good all year, and green and full of birds in the rains.` },
      { question: 'Should we choose two or three days?',
        answer: `${DRAFT}Two days give you a full afternoon and a morning game drive. A third day lets you explore further into the park or add Lake Manyara, with its forest, lake shore and birdlife.` },
      { question: 'How far is Tarangire from Arusha?',
        answer: `${DRAFT}About two to two and a half hours by road, which makes it the easiest of the big northern parks for a short safari.` },
    ],
  },
  'nyerere-selous-safari': {
    highlights: [
      'Rufiji River boat safari',
      'Walking safari',
      'African wild dog',
      'Lakes and channels of the Rufiji',
      'Few vehicles, wild landscapes',
    ],
    faqs: [
      { question: 'How do we get to Nyerere?',
        answer: `${DRAFT}Usually by a short scheduled flight from Dar es Salaam or Zanzibar to an airstrip in the park, where your guide meets you. It is also possible by road from Dar es Salaam, but it is a long drive.` },
      { question: 'Is a walking safari safe?',
        answer: `${DRAFT}Walks are led by an armed park ranger together with your guide, who keep a safe distance from wildlife and explain the tracks, plants and smaller animals along the way. Follow their instructions at all times.` },
      { question: 'When is the best time to go?',
        answer: `${DRAFT}The dry season, roughly June to October, is best for game viewing. Some camps close during the long rains, around April and May.` },
    ],
  },
  'safari-and-zanzibar-combo': {
    highlights: [
      'Serengeti',
      'Ngorongoro Crater',
      'Zanzibar beaches',
      "Tarangire's elephants and baobabs",
      'Mnemba Atoll snorkelling',
      'Short flight from the safari to the coast',
    ],
    faqs: [
      { question: 'How do we get from the safari to Zanzibar?',
        answer: `${DRAFT}By a scheduled flight from Arusha or a Serengeti airstrip to Zanzibar, which takes a few hours with stops. We arrange the flight and the transfers at both ends.` },
      { question: 'Is there a luggage limit on the flight?',
        answer: `${DRAFT}Yes. Light aircraft have strict weight limits, often around 15 kg per person in a soft bag. We confirm the limit for your flight, and can help you store extra luggage if needed.` },
      { question: 'Can we change the balance between safari and beach?',
        answer: `${DRAFT}Yes. Every trip is tailor-made, so we can add safari days, add beach days or include Stone Town, depending on your interests and time.` },
    ],
  },
};
