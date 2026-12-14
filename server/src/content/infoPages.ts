// Copy for About, Why Us, Reviews, FAQ, Travel Info, Contact, Blog, Search and Newsletter pages.
// Brand facts (offices, fleet, guides, fees, AMREF cover, 22 parks) come from the client brief.
// Everything else is DRAFT copy: TODO: confirm with client (see CONTENT_TODO.md).
// Team members are placeholders: never invent names or biographies.
import type { PageContent } from './pages.ts';
import { whyUs } from './brand.ts';

const placeholderMember = (role: string) => ({
  name: 'Team member to be confirmed',
  role,
  bio: 'Name, photo and biography to be supplied by Hakuna Matata Tanzania.',
  isPlaceholder: true,
});

export const infoPages: Record<string, PageContent> = {
  about: {
    slug: 'about',
    metaTitle: 'About Us & Our Team | Hakuna Matata Tanzania',
    metaDescription:
      'Hakuna Matata Tanzania is 100% locally owned and operated, with offices in Arusha, Dar es Salaam and Zanzibar.',
    eyebrow: 'About us',
    title: 'A Tanzanian company, run by Tanzanians',
    intro:
      'Tanzania safaris, hiking, vacation, and local activities. All 22 national parks and iconic reserves, planned by a team that lives here.',
    heroImage: '/images/pages/about.svg',
    features: whyUs,
    sections: [
      {
        id: 'offices',
        heading: 'Three offices across Tanzania',
        body: 'Our headquarters is in Arusha, the gateway to the northern safari circuit and Kilimanjaro. Branch offices in Dar es Salaam and Zanzibar look after southern safaris and the coast.',
      },
      {
        id: 'story',
        heading: 'Our story',
        body: '[Draft] The company history, founding year and founders’ story will be added once supplied by Hakuna Matata Tanzania.',
      },
    ],
    team: [
      placeholderMember('Role to be confirmed'),
      placeholderMember('Role to be confirmed'),
      placeholderMember('Role to be confirmed'),
    ],
    isPlaceholder: true,
  },
  'why-us': {
    slug: 'why-us',
    metaTitle: 'Why Travel With Us | Hakuna Matata Tanzania',
    metaDescription:
      'Locally owned, 7-seater Land Cruisers with a window seat for everyone, experienced naturalist guides and clear, itemised quotes.',
    eyebrow: 'Why us',
    title: 'Why travel with Hakuna Matata Tanzania',
    intro: 'What you can expect on every trip, whichever park, mountain or beach you choose.',
    heroImage: '/images/pages/why-us.svg',
    features: whyUs,
    sections: [
      {
        id: 'vehicles',
        heading: 'Vehicles built for game viewing',
        body: 'Extended 7-seater Land Cruisers with pop-up roofs, so everyone has a window seat. Charging points, Wi-Fi and a chilled fridge on board.',
      },
      {
        id: 'guides',
        heading: 'Experienced naturalist guides',
        body: 'Our guides are full-time Tanzanian naturalists with 8 to 15+ years in the field, trained in wilderness first aid.',
      },
      {
        id: 'pricing',
        // DRAFT wording (client feedback pass, see CONTENT_TODO.md).
        heading: 'Itemised quotes',
        body: 'Every tailored quote lists park and concession fees line by line, so you can see exactly what is included. AMREF Flying Doctors cover is included.',
      },
      {
        id: 'coverage',
        heading: 'All of Tanzania',
        body: 'All 22 national parks and the iconic reserves, plus Kilimanjaro and Zanzibar, from our offices in Arusha, Dar es Salaam and Zanzibar.',
      },
      // The sections below are the client's own words (content/client/about-us.md, our-story.md).
      {
        id: 'local',
        heading: 'Proudly Tanzanian-owned and licensed',
        body: 'As a proudly Tanzanian-owned and licensed safari company, HAKUNA MATATA TANZANIA draws on intimate local knowledge, genuine connections and a deep appreciation of the country’s remarkable wildlife, landscapes and cultural heritage to create exceptional, tailor-made safari experiences.\n\nOur greatest strength lies in being part of the country we share. From its magnificent wilderness areas to the traditions, cultures and everyday lives of its people, we offer experiences shaped by authentic local understanding and meaningful connections.',
      },
      {
        id: 'guests',
        heading: 'Commitment to our guests',
        body: 'Our guests are at the heart of our business. We dedicate time, knowledge and personal attention to every journey, striving to deliver memorable experiences built on safety, quality, reliability and genuine hospitality. Your trust matters to us, and your satisfaction remains our greatest measure of success.',
      },
      {
        id: 'communities',
        heading: 'A commitment to communities',
        body: 'Our connection to Tanzania goes beyond tourism. We recognise the challenges faced by many rural communities and seek to contribute towards practical solutions wherever possible. Through community initiatives and local partnerships, we aim to support access to clean water, education, school materials and assistance for vulnerable families. We believe even modest contributions can help create meaningful and lasting change.',
      },
    ],
    isPlaceholder: false,
  },
  reviews: {
    slug: 'reviews',
    metaTitle: 'Traveller Reviews | Hakuna Matata Tanzania',
    metaDescription: 'What travellers say about their safaris, Kilimanjaro climbs and Zanzibar holidays with Hakuna Matata Tanzania.',
    eyebrow: 'Reviews',
    title: 'What our travellers say',
    intro: 'Reviews from guests who have travelled with us.',
    heroImage: '/images/pages/reviews.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
  faq: {
    slug: 'faq',
    metaTitle: 'Frequently Asked Questions | Hakuna Matata Tanzania',
    metaDescription: 'Answers to common questions about booking, payments, safaris, Kilimanjaro and Zanzibar.',
    eyebrow: 'FAQ',
    title: 'Frequently asked questions',
    intro: 'Can’t find your answer? Contact us and our team will help.',
    heroImage: '/images/pages/faq.svg',
    features: [],
    sections: [],
    faqGroups: [
      {
        id: 'booking',
        topic: 'Booking and payments',
        items: [
          {
            question: 'How do I book a trip?',
            answer: 'Choose a tour and send a booking request, or use Plan My Safari for a tailor-made trip. Our team confirms availability and your final price before you pay anything.',
          },
          {
            question: 'Is a deposit required?',
            answer: 'Yes. A deposit secures your booking; the amount is shown on your booking confirmation. The balance is due before travel. See our cancellation policy for details.',
          },
          {
            question: 'Which currency are prices in?',
            answer: 'All prices are in US dollars (USD), per person, unless stated otherwise.',
          },
          {
            question: 'Are park fees included?',
            // DRAFT wording (client feedback pass, see CONTENT_TODO.md).
            answer: 'Park and concession fees are itemised in your quote, so you can see exactly what is included.',
          },
        ],
      },
      {
        id: 'safari',
        topic: 'On safari',
        items: [
          {
            question: 'What vehicles do you use?',
            answer: 'Extended 7-seater Land Cruisers with pop-up roofs, so everyone has a window seat, plus charging, Wi-Fi and a chilled fridge.',
          },
          {
            question: 'Who will guide us?',
            answer: 'Full-time Tanzanian naturalist guides with 8 to 15+ years in the field, trained in wilderness first aid.',
          },
          {
            question: 'Can I travel with children?',
            answer: '[Draft] Yes, many of our trips suit families. Tell us your children’s ages and we will recommend suitable parks and lodges.',
          },
          // DRAFT (content pass, Dec 2026); see CONTENT_TODO.md.
          {
            question: 'When is the best time for a safari?',
            answer: '[Draft] Wildlife can be seen all year. The long dry season, roughly June to October, is the classic time, as animals gather near water. January and February bring the calving season in the southern Serengeti. The long rains, around April and May, mean greener landscapes and fewer visitors.',
          },
          {
            question: 'What does a typical safari day look like?',
            answer: '[Draft] Most days start early, when animals are most active, with breakfast at the lodge or camp. Depending on your itinerary you may spend the whole day out with a picnic lunch, or return for lunch and a rest before an afternoon game drive. You are back at your accommodation before sunset, as park rules require.',
          },
          {
            question: 'How much luggage can I bring?',
            answer: '[Draft] Soft-sided bags are best, as they fit safari vehicles easily. If your itinerary includes light-aircraft flights, the airlines set strict weight limits, often around 15 kg per person including hand luggage. We confirm the limit for your flights when we send your itinerary.',
          },
          {
            question: 'What should I wear on safari?',
            answer: '[Draft] Comfortable, neutral-coloured clothing in layers, a warm fleece for early mornings, a sun hat and good sunglasses. Avoid camouflage patterns, which are not appropriate for civilians in Tanzania.',
          },
        ],
      },
      // Answers in the client's own words (content/client/camping-safaris.md).
      {
        id: 'camping',
        topic: 'Camping safaris',
        items: [
          {
            question: 'What is included in a basic camping safari?',
            answer: 'A basic camping safari is an organised safari experience in which you travel with your own professional driver-guide and a dedicated safari cook, while camping equipment is provided for your overnight stays. Your basic camping arrangements generally include a private dome tent, a foam mattress, sleeping bags, pillows, camping chairs and a small table, a dedicated safari cook, and shared toilet and washing facilities at the designated campsite.',
          },
          {
            question: 'Do I need to bring my own tent or sleeping bag?',
            answer: 'The camping equipment is arranged by your safari team, so you do not need to bring your own tent or sleeping equipment.',
          },
          {
            question: 'Who prepares the meals?',
            answer: 'A dedicated safari cook accompanies you throughout your camping safari. Breakfast and dinner are prepared at the campsite, while lunch may be served at a designated picnic site or enjoyed as a packed lunch during a full-day game drive.',
          },
          {
            question: 'What are the campsites like?',
            answer: 'The campsites used during basic camping safaris are generally designated public campsites, which provide basic facilities for travellers exploring Tanzania’s national parks and surrounding areas. Facilities are simpler, communal and designed primarily to provide essential overnight accommodation in natural surroundings.',
          },
          {
            question: 'Is it safe to camp inside the national parks?',
            answer: 'Many public campsites inside the parks are unfenced, so wildlife may occasionally move through or close to the camping grounds. For your safety, you must always follow the instructions of your safari guide and campsite staff. Never walk around alone at night, approach wildlife or leave food outside your tent. If you need to move around after dark, seek assistance from the campsite staff.',
          },
          {
            question: 'What should I bring?',
            answer: 'A warm jacket or fleece for chilly evenings and early mornings, comfortable clothing suitable for safari activities, a headlamp or small flashlight, personal toiletries and a towel, sunscreen, sunglasses and a hat, insect repellent, a small personal daypack, and personal medication and other essential travel items.',
          },
        ],
      },
      // Answers in the client's own words (content/client/hadzabe-datoga.md).
      {
        id: 'culture',
        topic: 'Cultural experiences',
        items: [
          {
            question: 'Where do we meet the Hadzabe and Datoga?',
            answer: 'Around Lake Eyasi in Northern Tanzania. It is best combined with a Northern Tanzania safari, as a day excursion or an overnight cultural experience.',
          },
          {
            question: 'Can I add the visit to my safari?',
            answer: 'Yes. At HAKUNA MATATA TANZANIA, we can incorporate this experience into your Northern Circuit safari, combining it with destinations such as Ngorongoro, Serengeti, Tarangire or Lake Manyara.',
          },
          {
            question: 'How early does the Hadzabe visit start?',
            answer: 'The traditional hunting walk with the Hadzabe takes place early in the morning, sometimes departing around sunrise or earlier.',
          },
        ],
      },
      {
        id: 'kilimanjaro',
        topic: 'Kilimanjaro',
        items: [
          {
            question: 'Which route should I choose?',
            answer: 'It depends on your time, budget and how much acclimatisation you want. Longer routes give a better chance of reaching the summit. Compare routes on our Kilimanjaro page.',
          },
          {
            question: 'Do I need climbing experience?',
            answer: '[Draft] No technical climbing is needed on the standard routes, but good fitness and a gradual ascent matter. Read our fitness and altitude advice before you go.',
          },
          // DRAFT (content pass, Dec 2026); see CONTENT_TODO.md.
          {
            question: 'When is the best time to climb?',
            answer: '[Draft] The driest months, roughly January to early March and June to October, are the most popular. Kilimanjaro can be climbed all year, but the long rains, around April and May, make the trails wetter and the views less reliable.',
          },
          {
            question: 'What is altitude sickness, and how do you manage it?',
            answer: '[Draft] Altitude sickness happens when the body cannot adjust quickly enough to thinner air. Mild symptoms such as headache and tiredness are common. Climbing slowly, drinking plenty of water and choosing a longer route all help. Our mountain guides check on every climber each day, and descending is always the first response if symptoms become serious.',
          },
          {
            question: 'Who carries my luggage on the mountain?',
            answer: '[Draft] Porters carry your main bag, the tents, food and cooking equipment. You carry a daypack with water, snacks, rain gear and the layers you need during the day. Porters’ loads are weighed to keep them within the official limits.',
          },
        ],
      },
      {
        id: 'travel',
        topic: 'Travel and safety',
        items: [
          {
            question: 'Do I need a visa?',
            answer: 'Most visitors need a visa. Rules change, so check the official Tanzania immigration website before you travel. See our Travel Info page for links.',
          },
          {
            question: 'Is medical evacuation cover included?',
            answer: 'AMREF Flying Doctors cover is included. You still need your own comprehensive travel insurance.',
          },
          // DRAFT (content pass, Dec 2026); see CONTENT_TODO.md.
          {
            question: 'Do I need malaria tablets or vaccinations?',
            answer: '[Draft] Malaria is present in much of Tanzania, so speak to a travel health clinic or your doctor several weeks before you travel. A yellow fever certificate may be required if you arrive from, or transit through, a country with a risk of yellow fever. Check the official health advice for your route.',
          },
          {
            question: 'Is Tanzania safe to visit?',
            answer: '[Draft] Tanzania welcomes many visitors each year, and most trips pass without problems. On safari, your guide keeps you safe around wildlife. In towns, take normal precautions with valuables and avoid walking alone at night. Check your government’s current travel advice before you travel.',
          },
          {
            question: 'Can I combine a safari with Zanzibar?',
            answer: '[Draft] Yes, and it is one of the most popular ways to end a trip. Short scheduled flights connect Arusha, the Serengeti and the southern parks with Zanzibar, and we arrange the transfers in between.',
          },
        ],
      },
    ],
    isPlaceholder: true,
  },
  'travel-info': {
    slug: 'travel-info',
    metaTitle: 'Tanzania Travel Information | Hakuna Matata Tanzania',
    metaDescription: 'Visas, health, packing, the best time to visit and safety tips for travelling to Tanzania and Zanzibar.',
    eyebrow: 'Travel info',
    title: 'Before you travel to Tanzania',
    intro:
      'Practical information to help you prepare. Visa and health rules change, so always check the official sources linked below before you travel.',
    heroImage: '/images/pages/travel-info.svg',
    features: [],
    sections: [
      {
        id: 'visas',
        heading: 'Visas',
        body: 'Most visitors need a visa to enter Tanzania, including Zanzibar. Apply through the official Tanzania Immigration eVisa website and allow plenty of time before travel.\n\nVisa requirements and fees change. Check the official website for the current rules for your nationality.',
      },
      {
        id: 'health',
        heading: 'Health and vaccinations',
        body: 'Speak to a travel health clinic or your doctor several weeks before travel about vaccinations and malaria prevention. A yellow fever certificate may be required depending on where you travel from.\n\nHealth entry requirements change. Check official health advice for Tanzania before you travel, and take out comprehensive travel insurance.',
      },
      {
        id: 'packing',
        heading: 'What to pack',
        body: 'Neutral-coloured, lightweight clothing in layers; a warm fleece for early game drives and the Ngorongoro rim; a sun hat, sunscreen and sunglasses; insect repellent; binoculars; and a soft-sided bag, which fits safari vehicles and light aircraft.\n\nClimbing Kilimanjaro? See the packing list on each route page.',
      },
      {
        id: 'best-time',
        heading: 'Best time to visit',
        body: 'The long dry season, roughly June to October, is the classic time for game viewing. January to February is calving season in the southern Serengeti. The long rains, around April and May, bring fewer visitors and lower rates.\n\nEach park page shows its best months.',
      },
      {
        id: 'safety',
        heading: 'Safety',
        body: 'Follow your guide’s instructions around wildlife at all times and stay in the vehicle unless told it is safe. In towns, take normal precautions with valuables. Respect local customs, especially in Stone Town, where modest dress is appreciated.\n\nCheck your government’s current travel advice for Tanzania before you travel.',
      },
      // DRAFT (content pass, Dec 2026): general travel facts in our own words; see CONTENT_TODO.md.
      {
        id: 'getting-there',
        heading: 'Getting there',
        body: '[Draft] Most northern safaris and Kilimanjaro climbs start at Kilimanjaro International Airport (JRO), about an hour’s drive from Arusha. Southern safaris usually start in Dar es Salaam at Julius Nyerere International Airport (DAR), and Zanzibar has its own international airport, Abeid Amani Karume (ZNZ), close to Stone Town.\n\nScheduled light aircraft link Arusha, the Serengeti airstrips, the southern parks and Zanzibar, so a safari and a beach stay combine easily. We meet you at the airport and arrange every transfer in your itinerary.',
      },
      {
        id: 'money',
        heading: 'Money and tipping',
        body: '[Draft] The local currency is the Tanzanian shilling (TZS). US dollars are widely accepted for tourist services; bring recent, clean and undamaged notes, as older or torn notes are often refused. Cash machines are found in Arusha, Moshi, Dar es Salaam and Stone Town, but not in the parks, and cards are not accepted everywhere.\n\nTipping is not compulsory, but it is customary on safari and on Kilimanjaro, and an important part of the income of guides, cooks and porters. Ask us for current guidelines when you book.',
      },
      {
        id: 'climate',
        heading: 'Climate and what to expect',
        body: '[Draft] Tanzania is close to the equator, so days are warm all year. Altitude makes the biggest difference: Arusha, the Ngorongoro rim and the Kilimanjaro foothills are cool in the early morning and evening, while the coast and Zanzibar are warm and humid.\n\nThere are two rainy seasons: the short rains, roughly November to December, and the long rains, roughly March to May. Rain usually comes in afternoon showers rather than all day, and the landscapes are at their greenest.',
      },
      {
        id: 'practical',
        heading: 'Electricity, phones and internet',
        body: '[Draft] Tanzania uses 230V electricity, mostly with British-style three-pin sockets (type G), and some type D sockets. Bring a universal adapter.\n\nMobile coverage is good in towns and along the main roads, but patchy in remote parts of the parks. Many lodges and camps offer Wi-Fi in their main areas, and a local SIM card is easy to buy with your passport.',
      },
      {
        id: 'local-rules',
        heading: 'Good to know before you go',
        body: '[Draft] Plastic carrier bags are banned in Tanzania, including in your luggage, so pack with reusable bags. Flying a drone needs official permits, and drones are not allowed in the national parks without them.\n\nAlways ask before photographing people, and respect a refusal. A few words of Swahili, such as "jambo" (hello) and "asante" (thank you), are warmly received.',
      },
    ],
    links: [
      { label: 'Tanzania Immigration: official eVisa portal', url: 'https://visa.immigration.go.tz/', note: 'Visa applications and current requirements' },
      { label: 'US CDC: Travelers’ health, Tanzania', url: 'https://wwwnc.cdc.gov/travel/destinations/traveler/none/tanzania', note: 'Vaccinations and health advice' },
      { label: 'UK FCDO: Tanzania travel advice', url: 'https://www.gov.uk/foreign-travel-advice/tanzania', note: 'Safety, entry requirements and health' },
      { label: 'US State Department: Tanzania', url: 'https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Tanzania.html', note: 'Entry, exit and safety information' },
    ],
    isPlaceholder: true,
  },
  contact: {
    slug: 'contact',
    metaTitle: 'Contact Us | Hakuna Matata Tanzania',
    metaDescription: 'Contact Hakuna Matata Tanzania by form, email, phone or WhatsApp. Offices in Arusha, Dar es Salaam and Zanzibar.',
    eyebrow: 'Contact',
    title: 'Get in touch',
    intro: 'Questions about a trip, a quote or a booking? Send us a message and our team will reply.',
    heroImage: '/images/pages/contact.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
  blog: {
    slug: 'blog',
    metaTitle: 'Safari & Travel Blog | Hakuna Matata Tanzania',
    metaDescription: 'Safari tips, Kilimanjaro advice and Zanzibar guides from our team in Tanzania.',
    eyebrow: 'Blog',
    title: 'Stories and advice from Tanzania',
    intro: 'Safari tips, Kilimanjaro advice and Zanzibar guides from our team.',
    heroImage: '/images/pages/blog.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
  search: {
    slug: 'search',
    metaTitle: 'Search | Hakuna Matata Tanzania',
    metaDescription: 'Search safaris, parks, Kilimanjaro routes and articles.',
    eyebrow: 'Search',
    title: 'Search the site',
    intro: 'Find safaris, parks, Kilimanjaro routes and articles.',
    heroImage: '/images/pages/safaris.svg',
    features: [],
    sections: [],
    isPlaceholder: false,
  },
  newsletter: {
    slug: 'newsletter',
    metaTitle: 'Newsletter | Hakuna Matata Tanzania',
    metaDescription: 'Occasional safari news, travel tips and offers from Hakuna Matata Tanzania.',
    eyebrow: 'Newsletter',
    title: 'Safari news in your inbox',
    intro: 'Occasional emails with travel tips, news and offers. Unsubscribe at any time.',
    heroImage: '/images/pages/home.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
};
