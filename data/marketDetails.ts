/**
 * The long-form half of a market page: what is actually sold there, how to
 * behave, and any extra photographs. The card itself lives in
 * data/activities.ts, so the two never disagree about a market's name or area.
 */

export type MarketPhoto = {
  src: string;
  alt: string;
  credit: string;
  page: string;
  note?: string;
};

export type MarketDetail = {
  intro: string;
  sells: { item: string; note: string }[];
  advice: string[];
  gettingThere: string;
  gallery: MarketPhoto[];
};

const village1 = {
  src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Computer_Village%2C_Ikeja_Lagos.jpg/1280px-Computer_Village%2C_Ikeja_Lagos.jpg",
  credit: "Lightfast Media, CC BY-SA 4.0",
  page: "https://commons.wikimedia.org/wiki/File:Computer_Village,_Ikeja_Lagos.jpg",
};
const village2 = {
  src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Computer_Village%2C_Ikeja%2C_Lagos.jpg/1280px-Computer_Village%2C_Ikeja%2C_Lagos.jpg",
  credit: "Lightfast Media, CC BY-SA 4.0",
  page: "https://commons.wikimedia.org/wiki/File:Computer_Village,_Ikeja,_Lagos.jpg",
};
const mile1 = {
  src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Mile_12_market_back.jpg/1280px-Mile_12_market_back.jpg",
  credit: "Davidben zignature, CC BY-SA 4.0",
  page: "https://commons.wikimedia.org/wiki/File:Mile_12_market_back.jpg",
};
const mile2 = {
  src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/A_Busy_Market_in_Mile_12%2C_Lagos-_Nigeria.jpg/1280px-A_Busy_Market_in_Mile_12%2C_Lagos-_Nigeria.jpg",
  credit: "ShoT88 Studios, CC BY-SA 4.0",
  page: "https://commons.wikimedia.org/wiki/File:A_Busy_Market_in_Mile_12,_Lagos-_Nigeria.jpg",
};

export const marketDetails: Record<string, MarketDetail> = {
  idumota: {
    intro:
      "Idumota is not one market but the densest stretch of the Lagos Island trading district: fabric shops, shoe sellers, pharmacies, plastics and phone accessories packed into streets that turn into a single bazaar by mid-morning. Come with a specific list and a bag that closes.",
    sells: [
      { item: "Lace and aso-oke", note: "By the yard or by the set, for weddings and December parties. Prices run from cheap imported lace to hand-woven aso-oke." },
      { item: "Shoes and bags", note: "Rows of both, new and fairly used, mostly without sizes marked — ask before you fall for a pair." },
      { item: "Medicines and cosmetics", note: "The pharmacy wholesale end of the island: buy from a shop with a licence on the wall." },
      { item: "Household goods", note: "Buckets, coolers, chairs, storage — the general-merchandise end of the market, and the reason people come with a van." },
      { item: "Watches and jewellery", note: "Fashion pieces and gold sold side by side. Know which one you are being shown before you ask the price." },
    ],
    advice: [
      "Go before 11am. By afternoon the aisles are a single queue.",
      "Carry your bag in front of you, and leave the second phone at home.",
      "Agree the price before anything is cut or wrapped — the cutting is where the argument starts.",
    ],
    gettingThere:
      "Off Broad Street on Lagos Island, a short walk from Marina. The CMS bus stop is the nearest drop-off; taxis will not want to go further in.",
    gallery: [
      {
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Ever-busy_market.jpg/960px-Ever-busy_market.jpg",
        alt: "Idumota from above: a column of yellow buses and danfos nose to tail between market stalls, tower blocks in the haze behind.",
        credit: "Dotun55, CC BY-SA 4.0",
        page: "https://commons.wikimedia.org/wiki/File:Ever-busy_market.jpg",
      },
      {
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Balogun_Market%2C_Lagos_Island.jpg/1280px-Balogun_Market%2C_Lagos_Island.jpg",
        alt: "Corrugated roofs and clothing hung out at Balogun market, traders moving between the stalls below.",
        credit: "Yellowcrunchy, CC BY-SA 4.0",
        page: "https://commons.wikimedia.org/wiki/File:Balogun_Market,_Lagos_Island.jpg",
      },
    ],
  },
  katangua: {
    intro:
      "Katangua — locally just \"Super\", after the bus stop — is where Lagos buys second-hand clothes by the bale. Almost everything is imported okrika, sorted into grades. The market opens six days a week, but a few mornings are when new bales are cut open, and those are the mornings worth planning around.",
    sells: [
      { item: "Bales of okrika", note: "The unit of trade. A sealed bale is a gamble: you buy the grade, not the contents." },
      { item: "Jeans and jackets", note: "Sorted by size and quality on the open ground once a bale is broken." },
      { item: "Shoes and bags", note: "Second-hand pairs, mostly single sizes — check both shoes before paying." },
      { item: "Children's clothing", note: "Cheap and plentiful, sold by the pile rather than the piece." },
    ],
    advice: [
      "Go on a market morning — Monday, Tuesday or Friday by most accounts — when new bales are opened. Confirm the day locally; traders' accounts differ and the schedule has shifted since the pandemic.",
      "Bring a big bag and cash in small notes; there is no card machine in sight.",
      "Check seams, zips and soles properly. Nothing is returnable.",
    ],
    gettingThere:
      "Katangua sits on the Lagos–Abeokuta expressway at Abule Egba, beside the Super bus stop.",
    gallery: [],
  },
  yaba: {
    intro:
      "Yaba market is student Lagos: thrift and new clothes at prices set for people on a stipend, phone repairs, and street food on every corner. It is smaller than the island markets and much easier to walk.",
    sells: [
      { item: "Thrift clothing", note: "Jeans, hoodies, jackets and dresses, hung out through the day. \"Bend down select\" piles are the cheapest." },
      { item: "Sneakers", note: "New and fairly used, with the better pairs kept inside the shops rather than on the street." },
      { item: "Phone accessories", note: "Cases, chargers, screen protectors — and a repair bench every few metres." },
      { item: "Street food", note: "Suya, shawarma, akara and roasted corn, all cooked in front of you." },
    ],
    advice: [
      "Late afternoon into early evening is when every stall is open.",
      "Prices are a starting point. Walking away is the strongest negotiating move you have.",
      "Keep to the main street after dark; the side alleys are unlit.",
    ],
    gettingThere:
      "In Yaba, around Popo Street and Olajuwon Street, with the Tejuosho complex at one end — the Yaba bus stop puts you at the edge of it.",
    gallery: [
      {
        src: "https://upload.wikimedia.org/wikipedia/commons/2/22/MORNING_MARKET.jpg",
        alt: "A trader nursing her baby behind tins of groundnuts and melon seeds at the morning market beside Tejuosho, in Yaba.",
        credit: "Koyejoadejoye, CC BY-SA 4.0",
        page: "https://commons.wikimedia.org/wiki/File:MORNING_MARKET.jpg",
        note: "Tejuosho, at the Yaba end of the market — not the Yaba stalls themselves",
      },
      {
        src: "https://upload.wikimedia.org/wikipedia/commons/6/68/2013_Yaba_Lagos_Nigeria_12998105744.jpg",
        alt: "Yaba from above: Herbert Macaulay Way running past low roofs, a blue-roofed block and yellow buses.",
        credit: "T. Obi, CC BY 2.0",
        page: "https://commons.wikimedia.org/wiki/File:2013_Yaba_Lagos_Nigeria_12998105744.jpg",
      },
    ],
  },
  oyingbo: {
    intro:
      "Oyingbo is the city's fish market, rebuilt in 2015 into a multi-storey complex, and the wholesale prices set here tend to become the prices everywhere else. It is a wholesale market first: the big sales happen at dawn, before the goods are broken down and resold through the rest of the morning.",
    sells: [
      { item: "Frozen fish", note: "Mackerel, croaker, titus and sardines, imported by the container and sold by the carton or the basin." },
      { item: "Smoked fish", note: "Bought for soups and stews, sold by the string or the basket." },
      { item: "Meat", note: "Beef, goat and offal, cut to order at the back of the complex." },
      { item: "Peppers and tomatoes", note: "A smaller produce section, useful if you are already here for fish." },
    ],
    advice: [
      "Come early — the fish is graded and gone by mid-morning.",
      "Bring a cooler or a cold bag, and ask for the fish to be packed with ice.",
      "Watch the scale. Ask for the weight and pay for that, not for the pile.",
    ],
    gettingThere:
      "Oyingbo, Ebute Metta — beside the Oyingbo bus terminal and the lagoon jetty, a short ride from Iddo.",
    gallery: [
      {
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Oyingbo_Market%2C_Lagos_Nigeria_1.jpg/1280px-Oyingbo_Market%2C_Lagos_Nigeria_1.jpg",
        alt: "Baskets of oranges, watermelons and green vegetables stacked in front of a trader's stall at Oyingbo.",
        credit: "Onikepe32, CC BY-SA 4.0",
        page: "https://commons.wikimedia.org/wiki/File:Oyingbo_Market,_Lagos_Nigeria_1.jpg",
      },
      {
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Oyingbo_Ultramodern_Market.jpg/1280px-Oyingbo_Ultramodern_Market.jpg",
        alt: "The Oyingbo Ultra Modern Market sign over the entrance, a porter carrying sacks of grain on his shoulder past it.",
        credit: "Ei'eke, CC BY 4.0",
        page: "https://commons.wikimedia.org/wiki/File:Oyingbo_Ultramodern_Market.jpg",
      },
      {
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Ponmo_trader_in_Oyingbo_Market.jpg/960px-Ponmo_trader_in_Oyingbo_Market.jpg",
        alt: "A trader spreading pieces of ponmo on a mat at Oyingbo, a basket of more on a stool behind her.",
        credit: "Akinkunmi Akingbade, CC BY-SA 4.0",
        page: "https://commons.wikimedia.org/wiki/File:Ponmo_trader_in_Oyingbo_Market.jpg",
      },
    ],
  },
  "computer-village": {
    intro:
      "Computer Village is the largest ICT accessory market in Africa: phones, laptops, screens, batteries and the technicians who fit them, in a grid of streets around Otigba in Ikeja. It is also where a great many Lagos phones get repaired, which tells you what to expect.",
    sells: [
      { item: "Phones", note: "New, fairly used and refurbished, in every price band. Ask which one you are being sold." },
      { item: "Laptops", note: "Business ex-lease machines are the value buy; check the battery health and the keyboard." },
      { item: "Screens and batteries", note: "Replaced while you wait, usually within the hour, at a bench behind the shop." },
      { item: "Accessories", note: "Chargers, cases, power banks, memory cards — the cheapest tier of the market." },
      { item: "SIM registration", note: "Operator desks are inside the market; bring the ID the operator asks for." },
    ],
    advice: [
      "Closed on Sundays. Weekday mornings are calmest.",
      "Price the same model in three shops before you commit — the spread is wide.",
      "Test everything in front of the seller: calls, camera, charging, and the IMEI on a lookup.",
      "Get the warranty in writing, with the shop's name on it.",
    ],
    gettingThere:
      "Otigba Street, off Obafemi Awolowo Way in Ikeja — the Ikeja Along bus stop is the nearest drop-off.",
    gallery: [
      { ...village1, alt: "The Tecno Digital Square building and phone-shop signage on a Computer Village street in Ikeja." },
      { ...village2, alt: "Shop fronts and advertising hoardings around Tecno Digital Square in Computer Village, Ikeja." },
    ],
  },
  "trade-fair": {
    intro:
      "Trade Fair is where shopkeepers buy, not where you browse. A 300-hectare complex on the Lagos–Badagry expressway, split into sections run by its trade associations — auto parts, textiles and fashion, jewellery, tyres, tools and hardware — with prices that drop sharply once you take a carton.",
    sells: [
      { item: "Cosmetics and hair", note: "Wholesale cartons of skincare, hair products and wigs; the section most visitors come for." },
      { item: "Textiles", note: "Fabric by the roll or the bale, for tailors and resellers." },
      { item: "Car parts", note: "The auto section stocks everything from filters to body panels, new and used." },
      { item: "Jewellery and watches", note: "Wholesale trays, priced by the dozen rather than the piece." },
      { item: "Tools and hardware", note: "The Tools and Hardware Centre: hand tools, power tools and building fittings, sold by the carton to traders." },
    ],
    advice: [
      "Go on a weekday morning with a list. It is half a day minimum.",
      "Buy in cartons. Single units are priced for people who did not come to trade.",
      "Arrange a driver who will wait — getting out with goods is the hard part.",
    ],
    gettingThere:
      "Trade Fair Complex on the Lagos–Badagry expressway. The complex is huge; know which gate your section is nearest.",
    gallery: [],
  },
  "mile-12": {
    intro:
      "Mile 12 is the city's largest perishable market, restocked overnight by trailers from Plateau, Kaduna, Kano and Benue. If you are cooking for a houseful over December, this is where food is cheapest — in bulk, at dawn, with a vehicle already arranged.",
    sells: [
      { item: "Tomatoes and peppers", note: "Sold by the basket, and the basket is the unit — check the bottom layer before you agree." },
      { item: "Onions", note: "Northern onions by the bag, cheaper than any supermarket by a wide margin." },
      { item: "Yam and tubers", note: "Stacked in the open ground, sold by the tuber or by the dozen." },
      { item: "Rice and beans", note: "Grain stalls at the back of the market, priced by the bag." },
      { item: "Palm oil", note: "Sold in jerrycans, and worth buying here rather than in small bottles." },
    ],
    advice: [
      "Be there before 8am. The good produce is graded and gone by nine.",
      "Bring a vehicle and a driver who will wait — you cannot carry a basket of tomatoes on a bus.",
      "Open the basket. What is on top is not always what is underneath.",
    ],
    gettingThere:
      "Mile 12 market on Ikorodu Road, Kosofe — the Mile 12 bus stop is at the gate.",
    gallery: [
      { ...mile1, alt: "The green Mile 12 road sign above a crowd of shoppers and umbrellas at the market entrance." },
      { ...mile2, alt: "A trader carrying a tray of bread on her head past mounds of yam at Mile 12 market." },
    ],
  },
  ilepo: {
    intro:
      "Ile-Epo is a staple-food market at Abule Egba, on the old Abeokuta road — the route produce takes between Ogun State and Lagos, which is what made it a trading point in the first place. It sells wholesale and retail at the same time: traders take sacks and households take measures, and the staples move in the volumes a city this size needs.",
    sells: [
      { item: "Yam", note: "Tubers stacked and sold by the tuber or by the dozen — the market's signature staple." },
      { item: "Rice", note: "By the bag, with stock drawn from several states rather than one supplier." },
      { item: "Garri", note: "In sacks and basins, sold by the measure for households and by the sack for resellers." },
      { item: "Wholesale lots", note: "The market runs both trades at once, so ask which price you are being quoted before you start haggling." },
    ],
    advice: [
      "Go early. The day's stock is graded and broken down through the morning, and the best of it goes first.",
      "Bring a vehicle if you are buying sacks — this is not a market you carry home on a bus.",
      "Check what is under the top layer before you agree a price. It is the same rule as Mile 12.",
      "Some lists call Ile-Epo \"Oja Oba\". Locals dispute that they are the same market, so ask for Ile-Epo by name.",
    ],
    gettingThere:
      "Ile-Epo, at Abule Egba on the old Abeokuta road, in Oke-Odo LCDA — the Ile-Epo bus stop is on the corridor.",
    gallery: [],
  },
  alaba: {
    intro:
      "Alaba International is the electronics counterpart to Trade Fair: sound systems, televisions, fridges, electrical components and the repairers who keep them running. It is where much of the country's appliance trade sources its stock. Cheaper than the malls and considerably more chaotic.",
    sells: [
      { item: "Televisions", note: "Every size, imported and assembled locally. Ask for the panel type and the warranty card." },
      { item: "Sound systems", note: "Speakers, amplifiers and home theatre, demonstrated loudly whether you asked or not." },
      { item: "Fridges and freezers", note: "Sold with delivery arranged; confirm the voltage rating for a generator." },
      { item: "Electrical components", note: "Cables, sockets, stabilisers and the parts a shop sells alongside the appliance. Ask what the shop will do if it fails in a month." },
      { item: "Spare parts and repairs", note: "Benches at the back of the shops fix what the front sold you." },
    ],
    advice: [
      "Weekday morning, and never in the rain — the streets flood and the traffic stops.",
      "Test anything electrical in the shop before it leaves, with your own plug.",
      "Bargain in cash, and ask for the receipt to carry the shop's stamp.",
    ],
    gettingThere:
      "Alaba International Market, Ojo, along the Badagry expressway — the same corridor as Trade Fair.",
    gallery: [],
  },
  ladipo: {
    intro:
      "Ladipo is where a Lagos car gets fixed: engines, gearboxes, panels and lights for almost any make, laid out along Ladipo Street and Akinwunmi Lane in Mushin. Traders here mix new parts, tokunbo (imported used) and refurbished stock, and the market supplies buyers far beyond Lagos.",
    sells: [
      {
        item: "Engines and engine parts",
        note: "Complete engines, cylinder heads, pistons and mounts. Bring the VIN or the engine code — a part that fits the model may not fit the year.",
      },
      {
        item: "Gearboxes and transmission",
        note: "Automatic and manual boxes, clutch kits and torque converters, mostly from dismantled donor cars.",
      },
      {
        item: "Body parts and panels",
        note: "Bumpers, doors, wings and lighting, in whatever colour the donor car happened to be.",
      },
      {
        item: "Tokunbo parts",
        note: "Imported used components, which is what the market was built on. Ask for the donor vehicle's details and look the part over yourself.",
      },
      {
        item: "New and aftermarket parts",
        note: "Cheaper and more consistent than used stock, with the quality to match the price. Say which you want before the haggling starts.",
      },
      {
        item: "Tools and accessories",
        note: "Workshop tools, jacks, batteries and the small things a mechanic sends you out for.",
      },
    ],
    advice: [
      "Ask whether a part is new, tokunbo or refurbished before you discuss price. The words are used loosely, and the difference is the whole purchase.",
      "Take the VIN or the old part with you. Model names are not enough — the year and the engine code decide fit.",
      "Inspect before paying. Used stock is cleaned up to look better than it is, and a return here is a negotiation rather than a right.",
      "Bring someone who knows the market if you can. The rows are organised by make and brand, and finding the right one is most of the trip.",
      "Cash, weekday morning, and expect to walk. The lanes are narrow and parked cars close them further as the day goes on.",
    ],
    gettingThere:
      "Ladipo Street and Akinwunmi Lane, Papa Ajao, Mushin — between Oshodi and Isolo. Ask any driver for Ladipo; it is the answer they expect.",
    gallery: [],
  },
  sabo: {
    intro:
      "Sabo Market is a large general market in Ikorodu, sitting along the Ikorodu-Epe Road with several entrances. It is a one-stop market in the round: foodstuff — fresh and perishable produce, farm produce, livestock and frozen foods — alongside dry goods such as rice and beans, with textiles, kitchenware and second-hand clothing on the same grounds. It serves Ikorodu and its environs, and it is easy to walk into with a keke and walk out with a full load.",
    sells: [
      { item: "Fresh foodstuff", note: "Vegetables, peppers, tomatoes and other perishables, brought in daily and sold through the day." },
      { item: "Livestock", note: "Cattle, goats, sheep and rams, with a competitive market on market days — the chief selling point for many visitors." },
      { item: "Frozen foods", note: "Frozen fish, poultry and processed meats, sold alongside the fresh produce." },
      { item: "Dry goods — rice and beans", note: "Staples sold by the bag, close to the livestock and produce sections." },
      { item: "Household goods", note: "Kitchenware, textiles and second-hand clothing, spread across the market's lanes." },
    ],
    advice: [
      "Go in the morning. The market gets crowded through the day, and the road through it is narrow.",
      "Agree prices before anything is cut or bagged — the market is organised enough to haggle properly.",
      "Take cash in small notes; cards are not in evidence here.",
      "Watch your bag. A general market of this size attracts the same pickpockets as any Lagos crowd.",
    ],
    gettingThere:
      "Sabo Market, Ikorodu, along the Ikorodu-Epe Road — the Sabo junction puts you at the edge of it.",
    gallery: [],
  },
  "oko-oba": {
    intro:
      "Oko-Oba Abattoir is Lagos's flagship central slaughterhouse, built in 1992 under Governor Jakande and still the city's main link between livestock suppliers and the butchers, restaurants and households that buy from them. It sits in Agege and is divided into sections for live animals, slaughtering and processed meat — slaughter happens daily in front of buyers, and the freshly cut meat is then sent out to smaller markets and butcher shops across the city.",
    sells: [
      { item: "Live cattle", note: "Cows for slaughter, sold to butchers and event planners by the head — the market's core trade." },
      { item: "Live goats and sheep", note: "Goats and rams for slaughter, in the quantities a butcher or household expects to need." },
      { item: "Freshly cut beef", note: "Beef cut to order and bundled for distribution to butcher shops and restaurants across Lagos." },
      { item: "Goat meat and mutton", note: "Cut and bundled, and one of the items that moves fastest out of the abattoir." },
      { item: "Offal and tripes", note: "The parts that go with a proper butcher's cut — ask for what you want before the meat leaves the slab." },
    ],
    advice: [
      "Go early. The day's slaughter is freshest in the morning, and the crowd gets built up by midday.",
      "Confirm whether you are buying live or processed — the two prices are not the same, and the abattoir does both.",
      "Inspect the animal or the cut before you pay. This is where Lagos gets its meat, and the inspection is the whole point.",
      "Raining season makes the place muddy and crowded; if you can, go on a dry morning.",
      "Cash, and bring a driver who will wait — getting out with meat is the hard part of the trip.",
    ],
    gettingThere:
      "Oko-Oba Abattoir, Agege — the Oko-Oba Abattoir Road puts you at the gate; ask any Agege driver for the abattoir.",
    gallery: [],
  },
  "ijora-fish": {
    intro:
      "Ijora Fish Market is one of Lagos's main seafood hubs, set near the Apapa Sea Port. Most of the fish arrives daily straight from the sea, in trucks or kept alive in tanks — the fish still breathing is the stall's selling point for freshness. The traders have been negotiating in the same way for decades, and the stalls hold a wide spread of seafood, from the everyday to the exotic.",
    sells: [
      { item: "Fresh fish", note: "Tilapia, catfish, mackerel and barracuda, brought in daily and sold by the fish or by the basin." },
      { item: "Prawns and crabs", note: "Prawns, crabs and lobsters — the shellfish side of the market, priced by the weight." },
      { item: "Live fish", note: "Fish kept alive in tanks — the stall's guarantee of freshness, and a favourite with buyers who want the freshest possible catch." },
      { item: "Shellfish", note: "Prawns, crabs, lobsters and other shellfish, traded alongside the finfish." },
    ],
    advice: [
      "Come early, when the day's catch is still coming in and the choice is widest.",
      "Ask whether the fish is fresh or alive — the live fish is the freshest option, and it is sold at a premium for it.",
      "Check the gills and the eyes. These are the two signs of a fresh fish, and they are the ones the traders know.",
      "Bring a cold bag or arrange ice — seafood degrades fast in Lagos heat.",
    ],
    gettingThere:
      "Ijora Fish Market, Apapa, near the sea port and the PHCN Ijora depot — the Ijora bus stop is at the edge of it.",
    gallery: [],
  },
  "ounje-eko": {
    intro:
      "Ounje Eko is not a single market but a government initiative: temporary food markets set up across all 57 local government and local council development areas of Lagos, launched on 17 March 2024 to bring staple foods to residents at a 25% discount. It was rolled out in two phases — Phase II beginning 1 September 2024 — and was suspended in October 2024 to sort out operational challenges, with resumption dates announced. These are relief stalls, not permanent markets, so check whether one is running near you before you walk to one.",
    sells: [
      { item: "Rice", note: "Sold at a 25% discount from the market price, as part of the relief programme." },
      { item: "Beans", note: "A staple of the programme, sold in the same discount tier as rice." },
      { item: "Garri", note: "Cassava flakes, one of the cheapest staples, bundled into the relief lots." },
      { item: "Bread, eggs, tomatoes and pepper", note: "The rest of the household staples that the programme is built around." },
    ],
    advice: [
      "Check whether a phase is running near you before you walk to one. The markets were suspended in October 2024, and resumption is announced in phases.",
      "Go early. The discounted stock runs out by the end of the day, and the queues form early.",
      "Take cash in small notes — these are temporary stalls, and card machines are not in evidence.",
      "Know which items are on the discount list. The 25% applies to the staples the programme names, not to everything on the stall.",
    ],
    gettingThere:
      "Ounje Eko markets are set up across all 57 LGAs and LCDAs of Lagos — check the nearest one to you when a phase is running.",
    gallery: [],
  },
  oluwo: {
    intro:
      "Oluwo Fish Market — also called the Epe fish market — is the largest fish market in Lagos State, set in the coastal town of Epe that has been a fishing centre for centuries. Traders here are predominantly women, many of them trading the trade down from previous generations, and the market draws buyers from across the South-West. It holds an extensive spread of fresh seafood, and exotic items such as crocodiles, alligators and bushmeat appear as well.",
    sells: [
      { item: "Fresh fish", note: "A wide range of fresh fish, brought in from the lagoons and the coast, sold by the fish or by the basin." },
      { item: "Exotic seafood", note: "Crocodiles, alligators and bushmeat, available at the market's more specialised stalls." },
      { item: "The day's catch", note: "Fresh seafood from the Lagos Lagoon and the coast, arriving daily and sold while it is still fresh." },
      { item: "Wholesale lots", note: "The market runs on wholesale as well as retail — traders buy in the volumes a city this size needs." },
    ],
    advice: [
      "Go early. The day's catch is freshest in the morning, and the market is busiest then.",
      "Ask for the fish you want by name. The market holds a wide range, and the names are not always the ones you know.",
      "Bring a cold bag or arrange ice — seafood degrades fast in Lagos heat.",
      "Cash, and expect to haggle. The market is a place where prices are a starting point.",
    ],
    gettingThere:
      "Oluwo Fish Market, Epe — set at the seashore in Aiyetoro town, in Epe. Ask any Epe driver for the fish market.",
    gallery: [
      {
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Oluwo_Fish_Market.jpg/960px-Oluwo_Fish_Market.jpg",
        alt: "Fresh fish laid out for sale at Oluwo Fish Market in Epe, Lagos.",
        credit: "Openworks, CC BY-SA 4.0",
        page: "https://commons.wikimedia.org/wiki/File:Oluwo_Fish_Market.jpg",
      },
    ],
  },
  makoko: {
    intro:
      "Makoko seafood market is a seafood market on the edge of the Lagos Lagoon in the waterfront settlement of Makoko, one of Lagos's oldest fishing communities. Fishing canoes pull in daily catches straight from the water, and the market grew over decades from the fishing tradition of Makoko families into a commercial supply line for the wider city. It is a place to buy what the lagoon gave up that morning.",
    sells: [
      { item: "Fresh fish", note: "Different varieties of fresh fish, brought in by canoe from the lagoon — the market's core trade." },
      { item: "Crabs and prawns", note: "Crabs and prawns from the lagoon, sold by the weight or by the piece." },
      { item: "Oysters, snails and periwinkles", note: "The shellfish side of the market, gathered from the lagoon and its shores." },
      { item: "The day's catch", note: "What the canoes brought in that morning — the freshest seafood in the market, and the reason to come early." },
    ],
    advice: [
      "Go early, when the canoes are coming in. The day's catch is freshest then, and the choice is widest.",
      "Ask what came in that morning. The market sells what the lagoon produces, and the day's catch is the best of it.",
      "Bring a cold bag or arrange ice — seafood degrades fast in Lagos heat.",
      "Cash, and expect to haggle. The market is a place where prices are a starting point.",
    ],
    gettingThere:
      "Makoko, Yaba — on the edge of the Lagos Lagoon, in the waterfront settlement. The Makoko bus stop is at the edge of the community.",
    gallery: [
      {
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/A_happy_fishseller_in_makoko,_Lagos_state-Nigeria.jpg/960px-A_happy_fishseller_in_makoko,_Lagos_state-Nigeria.jpg",
        alt: "A fish seller at the Makoko waterfront market, Lagos.",
        credit: "CEE-HOPE Nigeria, CC BY-SA 4.0",
        page: "https://commons.wikimedia.org/wiki/File:A_happy_fishseller_in_makoko,_Lagos_state-Nigeria.jpg",
      },
    ],
  },
  mushin: {
    intro:
      "Mushin holds several markets that together cover most of a food shopper's list. Ajino is the fresh-produce end — vegetables, peppers, onions and other perishables, drawing traders from the North and West. Ojuwoye caters more to provisions and everyday household shopping — grains and general foodstuff. Daleko is the rice market, by most accounts the largest rice market in Lagos, where imported and locally milled rice moves in bulk before being redistributed across the city. The Mushin Fresh Food Agro-Hub at Idi-Oro, launched in 2023, is the state's modern attempt at structuring the trade — dedicated sections for meat, fish, fruit and vegetables, with improved storage.",
    sells: [
      { item: "Fresh produce — Ajino", note: "Vegetables, peppers, onions and other perishables, drawn in large volumes from the North and West." },
      { item: "Provisions — Ojuwoye", note: "Grains and general foodstuff, sold for everyday household shopping at accessible prices." },
      { item: "Rice — Daleko", note: "The largest rice market in Lagos, where imported and locally milled rice moves in bulk — the price of a 50kg bag here is the truest indicator of whether the city will eat comfortably." },
      { item: "Modern hub — Fresh Food Agro-Hub", note: "The Idi-Oro facility, launched in 2023, with dedicated sections for meat, fish, fruit and vegetables and improved storage — the state's attempt to modernise the trade." },
      { item: "Wholesale lots", note: "The markets run on wholesale as well as retail — traders buy in the volumes a city this size needs." },
    ],
    advice: [
      "Go early. The fresh produce is graded and gone by mid-morning, and the best of the rice lots are taken early.",
      "Know which market you are going to. Ajino, Ojuwoye, Daleko and the Agro-Hub are separate places, and each is known for something different.",
      "At Daleko, check the bottom of the sack before you agree a price. The top layer is not always the whole story.",
      "Cash, and expect to haggle. These are traditional markets, and prices are a starting point.",
      "At the Agro-Hub, the structure is newer and the storage is better — but the haggling is still the same.",
    ],
    gettingThere:
      "Mushin — Ajino, Ojuwoye and Daleko are separate markets across Mushin; the Fresh Food Agro-Hub is at Idi-Oro. Ask any Mushin driver for the market by name.",
    gallery: [
      {
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Mushin_Market_in_Lagos_Nigeria.jpg/960px-Mushin_Market_in_Lagos_Nigeria.jpg",
        alt: "Buying and selling in the Mushin Oloosa market, Lagos.",
        credit: "Omoeko Media, CC BY-SA 4.0",
        page: "https://commons.wikimedia.org/wiki/File:Mushin_Market_in_Lagos_Nigeria.jpg",
      },
    ],
  },
};

export const getMarketDetail = (id: string) => marketDetails[id];
