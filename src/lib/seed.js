// Famous bakeries to discover, by city. Read-only reference data.
// Each entry is { name, area } plus, where one exists, a `photo` and exact
// `lat`/`lng`. These ride through the log flow so ranking one from Discover
// auto-fills its photo + map pin — no manual photo, no geocode round-trip. The
// rest keep the emoji fallback.
//
// Every photo is either Sara's own (`own: true`) or someone else's under a free
// licence, and then it MUST carry `credit: { by, license, url }` — the licence
// requires the credit to be shown (see lib/credits.js; a test enforces it).
//
// ⚠️ CURATED FROM PUBLIC "best bakery" LISTS + GOOGLE MAPS — names and
// neighborhoods should be spot-checked by Sara before treating as canonical.
// Princeton is the home turf (starts at 10); the rest start at ~15–20 each and
// can grow to 30/city later.

// Photos shipped with the app (public/seed/). A full URL, not a relative
// path: the photo is copied onto a ranked bakery and synced, and
// anything without a scheme would be read as a private storage path.
const OWN = 'https://bready723.github.io/bready/seed/'

export const SEED_CITIES = [
  {
    city: 'Princeton, NJ',
    bakeries: [
      { name: 'Terra Momo Bread Company', area: 'Witherspoon St', photo: OWN + 'terra-momo-bread-company.jpg', own: true },
      { name: 'Olives', area: 'Witherspoon St' },
      { name: 'The Bent Spoon', area: 'Palmer Square' },
      { name: 'Small World Coffee', area: 'Witherspoon St' },
      { name: 'Jammin’ Crepes', area: 'Nassau St' },
      { name: 'Chez Alice Café & Bakery', area: 'Palmer Square' },
      { name: 'House of Cupcakes', area: 'Nassau St', photo: OWN + 'house-of-cupcakes.jpg', credit: { by: 'slgckgc', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/slgc/6849641833/' } },
      { name: 'Bon Appétit Fine Foods', area: 'Palmer Square' },
      { name: 'Main Street Bistro & Bakery', area: 'Kingston, NJ' },
      { name: 'Boro Bean', area: 'Hopewell, NJ' },
      { name: 'Gingered Peach', area: 'Lawrenceville, NJ', photo: OWN + 'gingered-peach.jpg', lat: 40.29843, lng: -74.729653, own: true },
      { name: 'Lily Pies', area: 'Princeton Shopping Center', photo: OWN + 'lily-pies.jpg', lat: 40.363419, lng: -74.650594, own: true },
      { name: 'Bagel Nook', area: 'Princeton Shopping Center', photo: OWN + 'bagel-nook.jpg', lat: 40.36362, lng: -74.65176, own: true },
    ],
  },
  {
    city: 'New York City',
    bakeries: [
      { name: 'Levain Bakery', area: 'Upper West Side', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Storefrontny.jpg?width=1024', credit: { by: 'Julie Skarratt', license: 'Public domain', url: 'https://commons.wikimedia.org/wiki/File:Storefrontny.jpg' } },
      { name: 'Dominique Ansel Bakery', area: 'SoHo', photo: OWN + 'dominique-ansel-bakery.jpg', credit: { by: 'LittleT889', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Dominique_Ansel_Bakery.jpg' } },
      { name: 'Balthazar Bakery', area: 'SoHo', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Balthazar_on_Spring_Street.jpg?width=1024', lat: 40.722712, lng: -73.998159, credit: { by: 'Ralph Daily', license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Balthazar_on_Spring_Street.jpg' } },
      { name: 'Breads Bakery', area: 'Union Square', photo: OWN + 'breads-bakery.jpg', credit: { by: 'Yallayallaletsgo', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Chocolate_Babka.jpg' } },
      { name: 'Sullivan Street Bakery', area: 'Hell’s Kitchen', photo: OWN + 'sullivan-street-bakery.jpg', credit: { by: 'Transpoman', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Sullivan_Street_Bakery_Hell%27s_Kitchen.jpg' } },
      { name: 'Ess-a-Bagel', area: 'Midtown East', photo: OWN + 'ess-a-bagel.jpg', credit: { by: 'ajay_suresh', license: 'CC BY 4.0', url: 'https://commons.wikimedia.org/wiki/File:Ess-a-Bagel_(55273670883).jpg' } },
      { name: 'Russ & Daughters', area: 'Lower East Side', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Russ_%26_Daughters_%2851624125108%29.jpg?width=1024', lat: 40.72259, lng: -73.98832, credit: { by: 'ajay_suresh', license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Russ_%26_Daughters_(51624125108).jpg' } },
      { name: 'Magnolia Bakery', area: 'West Village', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Magnolia_Bakery%2C_401_Bleecker_Street%2C_New_York%2C_NY_10014%2C_USA_-_Jan_2013_O.jpg?width=1024', lat: 40.7359, lng: -74.005, credit: { by: 'WestportWiki', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Magnolia_Bakery,_401_Bleecker_Street,_New_York,_NY_10014,_USA_-_Jan_2013_O.jpg' } },
      { name: 'Bouchon Bakery', area: 'Columbus Circle' },
      { name: 'Maman', area: 'SoHo' },
      { name: 'L’Appartement 4F', area: 'Brooklyn Heights', photo: OWN + 'lappartement-4f.jpg', credit: { by: 'Bex.Walton', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/bexwalton/53345430154/' } },
      { name: 'She Wolf Bakery', area: 'Brooklyn' },
      { name: 'Peter Pan Donut & Pastry', area: 'Greenpoint' },
      { name: 'Bien Cuit', area: 'Boerum Hill, Brooklyn', photo: OWN + 'bien-cuit.jpg', credit: { by: 'goodiesfirst', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/scaredykat/8616642710/' } },
      { name: 'Orwashers Bakery', area: 'Upper East Side', photo: OWN + 'orwashers-bakery.jpg', credit: { by: 'milst1', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/milst1/54546254077/' } },
      { name: 'Lafayette Grand Café & Bakery', area: 'NoHo' },
      { name: 'Fabrique Bakery', area: 'NoMad' },
      { name: 'Radio Bakery', area: 'Greenpoint' },
      { name: 'Le Parisien Bakery', area: 'Times Square', photo: OWN + 'le-parisien-bakery.jpg', lat: 40.75956, lng: -73.98707, own: true },
    ],
  },
  {
    city: 'Chicago',
    bakeries: [
      { name: 'Lost Larson', area: 'Andersonville' },
      { name: 'Publican Quality Bread', area: 'West Loop' },
      { name: 'Floriole Café & Bakery', area: 'Lincoln Park', photo: OWN + 'floriole-cafe-bakery.jpg', credit: { by: 'whitneyinchicago', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/whitneyinchicago/4529298734/' } },
      { name: 'Bang Bang Pie & Biscuits', area: 'Logan Square' },
      { name: 'Sweet Mandy B’s', area: 'Lincoln Park' },
      { name: 'Vanille Patisserie', area: 'Lincoln Park', photo: OWN + 'vanille-patisserie.jpg', credit: { by: 'kurmanstaff', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/kurmanphotos/49493817396/' } },
      { name: 'La Fournette', area: 'Old Town' },
      { name: 'Hendrickx Belgian Bread Crafter', area: 'Gold Coast' },
      { name: 'Baker Miller', area: 'Lincoln Square' },
      { name: 'Middle East Bakery & Grocery', area: 'Andersonville' },
      { name: 'Roeser’s Bakery', area: 'Humboldt Park', photo: OWN + 'roesers-bakery.jpg', credit: { by: 'chaircrusher', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/chaircrusher/10464045876/' } },
      { name: 'Pierrot Gourmet', area: 'River North', photo: OWN + 'pierrot-gourmet.jpg', credit: { by: 'wagnertamanaha', license: 'CC BY-SA 2.0', url: 'https://www.flickr.com/photos/wagnertamanaha/10008639146/' } },
      { name: 'Bombobar', area: 'River North' },
      { name: 'Cellar Door Provisions', area: 'Logan Square' },
      { name: 'Beurrage Bakehouse', area: 'West Town' },
    ],
  },
  {
    city: 'Los Angeles',
    bakeries: [
      { name: 'République', area: 'Mid-City', photo: OWN + 'republique.jpg', credit: { by: 'Eric Polk', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:R%C3%A9publique_Restaurant.jpg' } },
      { name: 'Bub and Grandma’s', area: 'Glassell Park' },
      { name: 'Clark Street Bakery', area: 'Grand Central Market' },
      { name: 'Gjusta', area: 'Venice', photo: OWN + 'gjusta.jpg', credit: { by: 'T.Tseng', license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Smoked_fish_sampler_Smoked_trout,_herbed_gravlax,_kippered_salmon,_oil_cured_sardine,_salt_cured_anchovies_(26906944214).jpg' } },
      { name: 'Bottega Louie', area: 'Downtown', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/BottegaLouieExterior_2009-04-12.jpg?width=1024', credit: { by: 'Alonzo from West Compton, Lil Mexico', license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:BottegaLouieExterior_2009-04-12.jpg' } },
      { name: 'Proof Bakery', area: 'Atwater Village', photo: OWN + 'proof-bakery.jpg', credit: { by: 'Bellichose', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Proof_Bakery_March_2017.jpg' } },
      { name: 'Lodge Bread Co.', area: 'Culver City', photo: OWN + 'lodge-bread-co.jpg', credit: { by: 'T.Tseng', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/68147320@N02/26274013151/' } },
      { name: 'Sqirl', area: 'Silver Lake', photo: OWN + 'sqirl.jpg', credit: { by: 'T.Tseng', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/68147320@N02/16572569497/' } },
      { name: 'La Monarca Bakery', area: 'Santa Monica' },
      { name: 'Cake Monkey Bakery', area: 'Fairfax' },
      { name: 'Maury’s Bagels', area: 'Silver Lake' },
      { name: 'Superba Food + Bread', area: 'Venice', photo: OWN + 'superba-food-bread.jpg', credit: { by: 'T.Tseng', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/68147320@N02/15388797245/' } },
      { name: 'Tartine', area: 'Downtown (Manufactory)' },
      { name: 'Bakers Bench', area: 'Chinatown' },
      { name: 'Frog Hollow / Semi Sweet Bakery', area: 'Downtown' },
    ],
  },
  {
    city: 'San Francisco',
    bakeries: [
      { name: 'Tartine Bakery', area: 'Mission', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tartine_bakery_exterior_in_2006.jpg?width=1024', lat: 37.761656, lng: -122.423681, credit: { by: 'Carl Collins from Brooklyn, NY, USA', license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Tartine_bakery_exterior_in_2006.jpg' } },
      { name: 'Tartine Manufactory', area: 'Mission', photo: OWN + 'tartine-manufactory.jpg', credit: { by: 'T.Tseng', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/68147320@N02/32096958688/' } },
      { name: 'Arsicault Bakery', area: 'Richmond', photo: OWN + 'arsicault-bakery.jpg', credit: { by: 'Willis Lam', license: 'CC BY-SA 2.0', url: 'https://commons.wikimedia.org/wiki/File:Arsicault_Bakery_croissants_(24690473276).jpg' } },
      { name: 'b. patisserie', area: 'Lower Pacific Heights', photo: OWN + 'b-patisserie.jpg', credit: { by: 'Fuzheado', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Kouign_amann_pastry_from_B._Patisserie_in_San_Francisco.JPG' } },
      { name: 'Boudin Bakery', area: 'Fisherman’s Wharf', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bread_in_Boudin.jpg?width=1024', credit: { by: 'Edward Z. Yang', license: 'Public domain', url: 'https://commons.wikimedia.org/wiki/File:Bread_in_Boudin.jpg' } },
      { name: 'Craftsman and Wolves', area: 'Mission', photo: OWN + 'craftsman-and-wolves.jpg', credit: { by: 'BitBoy', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/bitboy/8404422596/' } },
      { name: 'Neighbor Bakehouse', area: 'Dogpatch' },
      { name: 'Acme Bread', area: 'Ferry Building', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Acme_Bread_Shop_Front_2010.JPG?width=1024', credit: { by: 'Beccasull', license: 'CC BY 3.0', url: 'https://commons.wikimedia.org/wiki/File:Acme_Bread_Shop_Front_2010.JPG' } },
      { name: 'Le Marais Bakery', area: 'Marina', photo: OWN + 'le-marais-bakery.jpg', credit: { by: 'lamblukas', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/dnevill/53128644528/' } },
      { name: 'Devil’s Teeth Baking Company', area: 'Outer Sunset' },
      { name: 'Mr. Holmes Bakehouse', area: 'Tenderloin', photo: OWN + 'mr-holmes-bakehouse.jpg', credit: { by: 'Tobias Kleinlercher / Wikipedia', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Mr._Holmes_Bakehouse_(TK5).JPG' } },
      { name: 'Thorough Bread and Pastry', area: 'Castro', photo: OWN + 'thorough-bread-and-pastry.jpg', credit: { by: 'Max Kiesler', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/maxkiesler/4056957395/' } },
      { name: 'The Mill', area: 'NoPa' },
      { name: 'Noe Valley Bakery', area: 'Noe Valley' },
      { name: 'Jane the Bakery', area: 'Lower Nob Hill' },
    ],
  },
  {
    city: 'Paris',
    bakeries: [
      { name: 'Du Pain et des Idées', area: '10e', photo: OWN + 'du-pain-et-des-idees.jpg', credit: { by: 'bslax28', license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Du_Pain_et_des_Id%C3%A9es,_34_rue_Yves_Toudic,_75010_Paris,_September_2017.jpg' } },
      { name: 'Poilâne', area: '6e', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pain_Po%C3%AElane-_Paris_15e.jpg?width=1024', credit: { by: 'Gilbert Bochenek', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Pain_Po%C3%AElane-_Paris_15e.jpg' } },
      { name: 'Cédric Grolet Opéra', area: '2e' },
      { name: 'Boulangerie Utopie', area: '11e' },
      { name: 'Mamiche', area: '9e' },
      { name: 'Pierre Hermé', area: '6e', photo: OWN + 'pierre-herme.jpg', credit: { by: 'Vincent Bourdon', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Boutique_Macarons_%26_Chocolats_Pierre_Herm%C3%A9_Paris,_4_rue_cambon,_1er_ar._(interieur)_-_2009.jpg' } },
      { name: 'Maison Landemaine', area: 'Montmartre', photo: OWN + 'maison-landemaine.jpg', credit: { by: 'Tahar.univ1', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Maison_Landemaine_(Artisan_Boulanger_P%C3%A2tissier).jpg' } },
      { name: 'Le Grenier à Pain', area: 'Montmartre', photo: OWN + 'le-grenier-a-pain.jpg', credit: { by: 'GodeNehler', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Paris_Boulangerie_Le_Grenier_%C3%A0_pain_-_Djibril_Bodian_-_2015_-_2010-8037.jpg' } },
      { name: 'Blé Sucré', area: '12e' },
      { name: 'La Maison d’Isabelle', area: '5e' },
      { name: 'Circus Bakery', area: '6e' },
      { name: 'BO&MIE', area: '1er' },
      { name: 'Liberté', area: '10e' },
      { name: 'Stohrer', area: '2e', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Patisserie_Stohrer_%28Paris%29.jpg?width=1024', credit: { by: 'Tangopaso', license: 'Public domain', url: 'https://commons.wikimedia.org/wiki/File:Patisserie_Stohrer_(Paris).jpg' } },
      { name: 'Des Gâteaux et du Pain', area: '15e' },
      { name: 'Mokonuts', area: '11e' },
      { name: 'Ten Belles Bread', area: '11e' },
      { name: 'Land&Monkeys', area: 'Le Marais' },
    ],
  },
  {
    city: 'Seoul',
    bakeries: [
      { name: 'Nudake', area: 'Seongsu', photo: OWN + 'nudake.jpg', credit: { by: 'lazy fri13th', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/fri13th/52930112373/' } },
      { name: 'Onion', area: 'Anguk' },
      { name: 'London Bagel Museum', area: 'Anguk', photo: OWN + 'london-bagel-museum.jpg', credit: { by: '찐요미', license: 'CC BY 2.0 kr', url: 'https://commons.wikimedia.org/wiki/File:%EB%9F%B0%EB%8D%98%EB%B2%A0%EC%9D%B4%EA%B8%80%EB%AE%A4%EC%A7%80%EC%97%84_%EC%9E%A0%EC%8B%A4%EC%A0%90_%EA%B0%88%EB%A6%AD_%EB%B2%A0%EC%9D%B4%EA%B8%80.jpg' } },
      { name: 'Layered', area: 'Yeonnam-dong' },
      { name: 'OUR Bakery', area: 'Apgujeong' },
      { name: 'Publique', area: 'Haebangchon' },
      { name: 'Tartine', area: 'Itaewon', photo: OWN + 'tartine-seoul.jpg', credit: { by: 'lazy fri13th', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/fri13th/40577540245/' } },
      { name: 'Le Alaska', area: 'Yeonnam-dong' },
      { name: 'Peter Pan 1978', area: 'Bangbae' },
      { name: 'Sungsimdang', area: 'Daejeon (flagship)', photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sungsimdang_2019.jpg?width=1024', credit: { by: 'Trainholic', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Sungsimdang_2019.jpg' } },
      { name: 'Millac Bakery', area: 'Seongsu' },
      { name: 'Coffee Nap Roasters', area: 'Yangjae' },
      { name: 'Café Onion Gwangjang', area: 'Jongno' },
      { name: 'Bread05', area: 'Seongsu' },
      { name: 'Artisan Bakers', area: 'Hannam-dong' },
    ],
  },
]
