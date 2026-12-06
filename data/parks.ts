/**
 * Intercity bus parks in Lagos, and the border crossings for the West African
 * coastal route.
 *
 * Rules this file follows, because the subject is unusually badly documented:
 *
 * 1. No fares and no departure times. Intercity fares in Nigeria move with fuel
 *    and the naira week to week, and the sources that print them disagree by a
 *    factor of three. A number here would be wrong within a month.
 * 2. Every row carries the sources it came from. Most are secondary — travel
 *    guides and operator pages, not a government register — because Lagos has
 *    no published register of which park serves which route. The page says so.
 * 3. Directions, not destinations-in-detail: "the east" survives a schedule
 *    change, "the 07:30 to Enugu" does not.
 */

export type ParkSource = { label: string; url: string };

export type BusPark = {
  id: string;
  name: string;
  area: string;
  /** What travellers use it for, in one line. */
  serves: string;
  note: string;
  sources: ParkSource[];
};

/** When these rows were last read against their sources. */
export const PARKS_CHECKED = "2026-12-01";

export const busParks: BusPark[] = [
  {
    id: "jibowu",
    name: "Jibowu",
    area: "Yaba",
    serves:
      "The east — Onitsha, Enugu, Owerri, Aba, Port Harcourt — and Abuja, plus most of the cross-border operators.",
    note:
      "The closest thing Lagos has to a luxury-bus terminal: the big companies keep desks or head offices here, which is why it is busy from first light to late. Parcels travel on the same buses, so the queue at the counter is not the only queue.",
    sources: [
      {
        label: "Intercity.ng — Motor parks in Lagos and destinations",
        url: "https://intercity.ng/blog/motor-parks-in-lagos-and-destinations",
      },
      {
        label: "Hotels.ng — Lagos to Cotonou by road",
        url: "https://hotels.ng/travel/quick-guide-travelling-lagos-cotonou-road",
      },
    ],
  },
  {
    id: "ojota",
    name: "Ojota",
    area: "Kosofe, off Ikorodu Road",
    serves:
      "The south-west — Ibadan, Ilorin, Osogbo, Akure, Ado-Ekiti — with Abuja and northern services alongside.",
    note:
      "Several separate yards share the name (Golden Garage, Biode and others), strung along Ikorodu Road. They are not the same place: ask which park before you take a keke, or you will be walked between them with your bag.",
    sources: [
      {
        label: "Intercity.ng — Motor parks in Lagos and destinations",
        url: "https://intercity.ng/blog/motor-parks-in-lagos-and-destinations",
      },
      {
        label: "Hotels.ng — Lagos to Ilorin by road (names Ojota as an Ilorin boarding point)",
        url: "https://hotels.ng/travel/lagos-ilorin-road-travellers-guide",
      },
      {
        label: "Hotels.ng — Lagos to Akure by road (names Ojota as an Akure boarding point)",
        url: "https://hotels.ng/places/road-travel/lagos-akure-road-travellers-guide",
      },
      {
        label: "Hotels.ng — Lagos to Ibadan by road (names Ojota as an Ibadan boarding point)",
        url: "https://hotels.ng/places/travel-tips/lagos-to-ibadan-by-road",
      },
    ],
  },
  {
    id: "mile-2",
    name: "Mile 2",
    area: "Amuwo Odofin",
    serves:
      "The south-south — Benin City, Warri, Asaba, Uyo, Port Harcourt — and the way out to the Seme border for Cotonou.",
    note:
      "The park sits at the start of the Lagos–Badagry Expressway, which is why the Cotonou run and the shared cars to the border begin here. If a bus says Cotonou, confirm whether it crosses or stops at Seme.",
    sources: [
      {
        label: "Intercity.ng — Motor parks in Lagos and destinations",
        url: "https://intercity.ng/blog/motor-parks-in-lagos-and-destinations",
      },
      {
        label: "Faster.ng — Where is Mile 2 located in Lagos (transport-hub description)",
        url: "https://www.faster.ng/where-is-mile-2-located-in-lagos",
      },
      {
        label: "Delta Line listing — Mile 2 terminal (south-south services via Ghana International Park)",
        url: "https://www.finelib.com/listing/Delta-Line/76577",
      },
      {
        label: "Edegbe Line listing — Lagos-Mile 2 to Asaba/Onitsha, Benin, Warri",
        url: "https://www.finelib.com/listing/Edegbe-Line/76520",
      },
    ],
  },
  {
    id: "oshodi",
    name: "Oshodi",
    area: "Oshodi-Isolo",
    serves:
      "The south-west — Ibadan, Abeokuta, Akure — from Terminal 1, the interchange's inter-state terminal, which was built for the south-east, Abuja and the north as well.",
    note:
      "The most structured of the parks: three terminals under one roof, commissioned in 2019, with ticketing desks and a driver lounge rather than a yard. Terminal 1 handles the coaches out of Lagos; Terminals 2 and 3 are for getting across the city, which is why most of the people you walk past are not leaving Lagos at all. Sources disagree about the numbering — an earlier project document put inter-state traffic in Terminal 3 — so ask at the gate rather than trusting a diagram.",
    sources: [
      {
        label: "Wikipedia — Oshodi Bus Terminal (terminal roles, day-to-day operation)",
        url: "https://en.wikipedia.org/wiki/Oshodi_Bus_Terminal",
      },
      {
        label: "Intercity.ng — Motor parks in Lagos and destinations",
        url: "https://intercity.ng/blog/motor-parks-in-lagos-and-destinations",
      },
      {
        label: "Planet Projects / Lagos EAD — Oshodi Interchange project report (planned Terminal 3 routes)",
        url: "https://ead.gov.ng/wp-content/uploads/2020/08/Oshodi-Interchange.pdf",
      },
    ],
  },
  {
    id: "ojodu-berger",
    name: "Ojodu Berger",
    area: "Ojodu, Lagos–Ibadan expressway",
    serves:
      "The inward Ogun corridor of the Lagos–Ibadan expressway — the road for Mowe, Ibafo and Magboro — where buses load at the roadside rather than in a yard.",
    note:
      "Not a walled park but a lay-by under the bridge on the expressway, so the buses stop on the road and the touts reach you first. In 2017 the state named it one of the two designated inter-state parks, with Ojota, when it moved the coaches off Ikorodu Road. Treat the lay-by as a place to catch what is already going your way, not a terminal with a counter you can trust.",
    sources: [
      {
        label: "Punch — Chaos returns to Berger as drivers abandon the lay-by (20 May 2025)",
        url: "https://punchng.com/chaos-returns-to-berger-as-commercial-drivers-defy-lastma-abandon-lay-bys",
      },
      {
        label: "Guardian — Berger lay-by: motorists and commuters lament congestion (14 Nov 2022)",
        url: "https://guardian.ng/news/berger-lay-by-motorists-commuters-lament-extortion-by-police-traffic-congestion",
      },
      {
        label: "Guardian — Lagos bans inter-state buses on Ikorodu Road, naming Berger and Ojota (14 Sep 2017)",
        url: "https://guardian.ng/news/lagos-bans-inter-state-buses-operating-on-ikorodu-road",
      },
    ],
  },
  {
    id: "iyana-ipaja",
    name: "Iyana-Ipaja",
    area: "Alimosho",
    serves: "Abuja, Lokoja and Ilorin — the northern-bound park for the western mainland.",
    note:
      "Worth knowing if you are staying in Alimosho, Egbeda or Ikotun: it saves crossing the city to Ojota or Jibowu with luggage, which on a weekday morning is the difference between a comfortable departure and a missed one.",
    sources: [
      {
        label: "Intercity.ng — Motor parks, routes and booking guide",
        url: "https://intercity.ng/blog/motor-parks-in-lagos-routes-tips-booking-guide",
      },
    ],
  },
  {
    id: "abadan",
    name: "Abadan",
    area: "Magodo",
    serves:
      "The Ogun corridor — Mowe, Ibafo, Magboro — where buses load on the roadside rather than in a yard.",
    note:
      "Not a walled park but a stretch of road on the Lagos-Ibadan expressway. In 2017 the state named it one of the two designated inter-state parks, with Ojota, when it moved the coaches off Ikorodu Road. Treat it as a place to catch what is already going your way, not a terminal with a counter you can trust.",
    sources: [
      {
        label: "Punch — Chaos returns to Berger as drivers abandon the lay-by (20 May 2025)",
        url: "https://punchng.com/chaos-returns-to-berger-as-commercial-drivers-defy-lastma-abandon-lay-bys",
      },
      {
        label: "Guardian — Berger lay-by: motorists and commuters lament congestion (14 Nov 2022)",
        url: "https://guardian.ng/news/berger-lay-by-motorists-commuters-lament-extortion-by-police-traffic-congestion",
      },
    ],
  },
];

export type Crossing = {
  id: string;
  name: string;
  between: string;
  note: string;
  sources: ParkSource[];
};

export const crossings: Crossing[] = [
  {
    id: "seme",
    name: "Sèmè-Kpodji / Kraké",
    between: "Nigeria and Benin",
    note:
      "The main crossing on the coastal route, roughly 100 km from central Lagos and about 45 km from Cotonou. Nigeria Immigration stamps you out on the Nigerian side; Benin's police stamp you in on the other. Both sides are paved road, and the wait is the variable.",
    sources: [
      {
        label: "eVisa Benin — land border crossings",
        url: "https://evisa-benin.info/benin-border-crossings",
      },
      {
        label: "First Sky — Lagos to Benin and Togo road guide",
        url: "https://www.firstskyglobalconsult.com.ng/blog/lagos-to-benin-togo-cross-border-road-trip-guide",
      },
    ],
  },
  {
    id: "hilla-condji",
    name: "Hilla-Condji / Sanvee-Condji",
    between: "Benin and Togo",
    note:
      "About two hours west of Cotonou on the same coastal road. Exit stamp from Benin, entry stamp from Togo; Lomé is under half an hour from the far side.",
    sources: [
      {
        label: "First Sky — Lagos to Benin and Togo road guide",
        url: "https://www.firstskyglobalconsult.com.ng/blog/lagos-to-benin-togo-cross-border-road-trip-guide",
      },
    ],
  },
  {
    id: "aflao",
    name: "Aflao",
    between: "Togo and Ghana",
    note:
      "The last border on the Accra run. The whole Lagos–Accra road trip is roughly 460 km and is usually quoted at nine to fifteen hours, because each of the three crossings can add a long wait.",
    sources: [
      {
        label: "Travo.ng — Bus to Ghana from Lagos (2026)",
        url: "https://services.travo.ng/transport/bus-to-ghana-from-lagos-travel-guide-fares-booking-tips",
      },
    ],
  },
];

/**
 * A World Bank-hosted assessment of Lagos terminals, and the one public count
 * of how the parks are distributed across the city.
 */
export const PARKS_SYSTEM_SOURCE: ParkSource = {
  label:
    "PPIAF / CPCS — Lagos mega terminals assessment (park counts by area)",
  url: "https://www.ppiaf.org/sites/default/files/documents/2023-07/Mega_Terminals_Assessment_Report_112419.pdf",
};

/** Where the operator list and the documents checklist come from. */
export const CROSS_BORDER_SOURCES: ParkSource[] = [
  {
    label: "Intertransport — Lagos to Cotonou by road (2025-06-13)",
    url: "https://intertransport.com.ng/how-to-travel-from-lagos-to-cotonou-by-road",
  },
  {
    label: "Travo.ng — Bus to Ghana from Lagos (2026)",
    url: "https://services.travo.ng/transport/bus-to-ghana-from-lagos-travel-guide-fares-booking-tips",
  },
];

/** Named by more than one source as running the coastal cross-border routes. */
export const CROSS_BORDER_OPERATORS = [
  "ABC Transport",
  "Chisco",
  "GUO",
  "Cross Country",
  "God Is Good Motors (GIGM)",
];
