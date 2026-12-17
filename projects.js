/* ==========================================================================
   projects.js — ALLE INHOUD VAN JE PORTFOLIO STAAT HIER
   --------------------------------------------------------------------------
   Je hoeft app.js of style.css niet aan te raken om projecten toe te voegen.

   • SITE      → je naam, about-tekst en contactgegevens
   • CATEGORIES → de tabs bovenaan (bv. Graphic design en Styling)
   • PROJECTS  → één object per project. Met `category` kies je in welke tab het
                 hangt. De volgorde hier = volgorde in de ring.

   Afbeeldingen koppelen:
   1. Zet je foto's in de map /images (bv. images/01/cover.jpg).
   2. Vul het veld `images` met de paden. De EERSTE afbeelding is de kaart
      in de ring; alle afbeeldingen verschijnen als thumbnails in de detailweergave.
         images: ['images/01/cover.jpg', 'images/01/detail-1.jpg']
   Video's mogen ook: zet er een .mp4 tussen, met naast de video een stilstaand
      beeld met dezelfde naam + '-poster.jpg' (bv. 04.mp4 + 04-poster.jpg).
   3. Laat `images` leeg ([]) om een gegenereerde placeholder te tonen.
      `aspect` (breedte / hoogte) wordt dan gebruikt voor de vorm van de
      placeholder. Bij echte foto's wordt de verhouding automatisch gemeten.

   Tip: houd foto's rond 1600–2000 px aan de lange kant (jpg/webp, < 500 kB).
   ========================================================================== */

window.SITE = {
  // Tabs bovenaan. `id` gebruik je bij elk project als `category`; `label` is de tekst op de tab;
  // `layout` kiest de weergave: 'ring' (3D-rek) of 'strip' (rij kleine beelden met hover-tekst).
  // `background` (optioneel) = effen achtergrondkleur voor die tab; zonder = de achtergrondfoto.
  categories: [
    { id: 'graphic-design', label: 'Graphic design', layout: 'strip', background: '#ffffff' }, // 'strip' = rij kleine beelden (wit maken: background: '#ffffff')
    { id: 'styling', label: 'Styling', layout: 'ring' },                // 'ring' = 3D-kledingrek, met achtergrondfoto
  ],

  name: 'LAURENCE BROUCKAERT',
  // Korte tekst voor het ABOUT-paneel
  about:
    'I’m Laurence, and maybe just the designer for your project. ' +
    'I work digitally where I can and by hand where it matters, making images that stick because they feel almost tangible.\n\n' +
    'Driven by curiosity about the stories behind people, materials and everyday forms, ' +
    'I’m always looking for the place where digital and craft meet. A visual concept only convinces me when it holds up down to the smallest texture.\n\n' +
    'That’s why I trade hours behind the computer for hours at the sewing machine or at my desk with silver clay. ' +
    'I bring that hands-on mindset to every project, whether it’s a publication, a brand identity, art direction or styling, ' +
    'and I love playing with colour, typography, animation and photo editing.\n\n' +
    'No fleeting pictures, but images with character and a clear story.',
  // Nederlandse versie van de about-tekst (knop NL rechtsboven)
  about_nl:
    'Ik ben Laurence, en misschien wel de designer voor jouw project. ' +
    'Ik werk digitaal waar het kan en ambachtelijk waar het raakt, en zo maak ik beelden die blijven hangen omdat ze bijna tastbaar worden.\n\n' +
    'Gedreven door nieuwsgierigheid naar de verhalen achter mensen, materialen en alledaagse vormen ' +
    'ben ik altijd op zoek naar het raakvlak tussen het digitale en het ambachtelijke. Een visueel concept overtuigt me pas wanneer het klopt tot in de kleinste textuur.\n\n' +
    'Daarom wissel ik mijn werk achter de computer graag af met uren achter de naaimachine of aan mijn bureau met zilverklei. ' +
    'Die hands-on mentaliteit neem ik mee in elk project, of het nu gaat om een publicatie, een merkidentiteit, art direction of styling, ' +
    'en ik speel graag met kleur, typografie, animatie en fotobewerking.\n\n' +
    'Geen vluchtige plaatjes, maar beeld met karakter en een duidelijk verhaal.',
  email: 'laurence.brouckaert@icloud.com',
  phone: '+32 468 59 34 18',
  instagram: 'laurence_brouckaert', // zonder @
  location: 'Ghent & Ypres, BE',
  location_nl: 'Gent & Ieper, BE',

  // Vertalingen voor korte velden (client, type, role) als de site in het Nederlands staat.
  // Staat een woord hier niet in, dan blijft het Engels. Per project kan ook `description_nl` (of title_nl, client_nl, …).
  nl: {
    'School assignment': 'Schoolopdracht',
    'Personal project': 'Persoonlijk project',
    'Personal': 'Persoonlijk',
    'Design': 'Ontwerp',
    'Animation': 'Animatie',
    'Branding & Packaging': 'Branding & verpakking',
    'Packaging': 'Verpakking',
    'Motion Design': 'Motion design',
    'A placeholder for the project text. Two or three plain lines about the work go here, in the same small type.':
      'Plaats voor de projecttekst. Hier komen twee of drie eenvoudige regels over het werk, in dezelfde kleine letter.',
  },

  // Achtergrondfoto achter de ring. Zet op null voor een effen achtergrond.
  // Wisselen: 'images/background-1.jpg' (muur + vloer) of 'images/background-2.jpg' (lege zaal).
  background: {
    image: 'images/background-1.jpg',
    position: 'center 72%',   // welk stuk van de foto zichtbaar is (horizontaal verticaal)
    fade: '#d2d2d1',          // kleur waarnaar de achterste kaarten vervagen (background-2: '#bbbbbc')
  },
};

window.PROJECTS = [
  /* ---------- GRAPHIC DESIGN ---------- */
  // Beelden staan in images/graphic-design/<map>/. Video's (.mp4) spelen in de detailweergave;
  // naast elke video staat een '-poster.jpg' als stilstaand beeld.
  {
    category: 'graphic-design',
    title: 'AI Portrait',
    color: '#1f4a3c',   // achtergrond als je het project opent (meest opvallende kleur)
    title_nl: 'AI-portret',
    client: 'School assignment',
    type: 'AI / Motion',
    year: '2026',
    role: 'Design',
    description:
      'A digital experiment merging artisanal tactility with artificial intelligence. ' +
      'My fascination with lace, fine stitching, and embroidery forms the foundation for a surreal portrait constructed from woven textures in pastel pink and deep green. ' +
      'From the oversized frames to the skin and hair, every detail is translated into tactile threadwork and brought to life through digital imagery and motion.',
    description_nl:
      'Een digitaal experiment dat ambachtelijke tastbaarheid samenbrengt met artificiële intelligentie. ' +
      'Mijn fascinatie voor kant, fijne stiksels en borduurwerk vormt de basis voor een surrealistisch portret, opgebouwd uit geweven texturen in pastelroze en diepgroen. ' +
      'Van de oversized montuur tot de huid en het haar: elk detail wordt vertaald naar tastbaar draadwerk en tot leven gebracht met digitaal beeld en beweging.',
    // map: ai
    images: [
      'images/graphic-design/ai/01.jpg',
      'images/graphic-design/ai/02.jpg',
      'images/graphic-design/ai/03.jpg',
      'images/graphic-design/ai/04.mp4',
    ],
    aspect: 1.0,
  },
  {
    category: 'graphic-design',
    title: 'Koopverbod',
    color: '#e6b3b8',   // achtergrond als je het project opent (meest opvallende kleur)
    whiteText: true,    // tekst in het wit
    client: 'School assignment',
    type: 'Web',
    year: '2026',
    role: 'Design',
    description:
      'An interactive web project that honestly and confrontingly shows how much I buy, and why a shopping ban is truly necessary. ' +
      'For seven weeks, a new edition appeared every week, each with its own angle and function: from pure typography, photography and a split screen between two screens ' +
      'to a physical action (the receipt), scrolling through time, an interactive map of my purchases and a version that changes with every hour of the day.',
    description_nl:
      'Een interactief webproject waarin ik op een eerlijke en confronterende manier zichtbaar maak hoeveel ik koop, en waarom een koopverbod echt nodig is. ' +
      'Zeven weken lang verscheen er elke week een nieuwe editie met een eigen insteek en functie: van pure typografie, fotografie en een split-screen tussen twee schermen ' +
      'tot een fysieke handeling (het kassabonnetje), scrollen door de tijd, een interactieve kaart van mijn aankopen en een versie die elk uur van de dag verandert.',
    // map: koopverbod
    images: [
      'images/graphic-design/koopverbod/01.mp4',
      'images/graphic-design/koopverbod/02.mp4',   // gewone schermopname
    ],
    aspect: 1.336,
  },
  {
    category: 'graphic-design',
    title: 'Cavalry Video',
    color: '#ee9cc0',   // achtergrond als je het project opent (meest opvallende kleur)
    client: 'School assignment',
    type: 'Motion Design',
    year: '2026',
    role: 'Design',
    description:
      'A visual exploration of rhythm and motion in Cavalry during an intensive playweek. ' +
      'Using nodes and duplicators, a monochrome grid of organic particles morphs into a vibrant, shifting pattern in pink, yellow, and blue.',
    description_nl:
      'Een visuele verkenning van ritme en beweging in Cavalry tijdens een intensieve speelweek. ' +
      'Met nodes en duplicators verandert een monochroom raster van organische deeltjes in een levendig, verschuivend patroon in roze, geel en blauw.',
    // map: caverlry video
    images: [
      'images/graphic-design/caverlry-video/01.mp4',
    ],
    aspect: 1.226,
  },
  {
    category: 'graphic-design',
    title: 'GIF',
    color: '#c8202b',   // achtergrond als je het project opent (meest opvallende kleur)
    client: 'School assignment',
    type: 'Animation',
    year: '2026',
    role: 'Design',
    description:
      'A short experiment in illustration and kinetic typography, where a soft pastel portrait is abruptly interrupted by a bright red typographic flash.',
    description_nl:
      'Een kort experiment met illustratie en kinetische typografie, waarin een zacht pastelportret abrupt wordt onderbroken door een felrode typografische flits.',
    // map: gif
    images: [
      'images/graphic-design/gif/01.mp4',
    ],
    aspect: 1.333,
  },
  {
    category: 'graphic-design',
    title: 'Heritual',
    color: '#c9b59a',   // achtergrond als je het project opent (meest opvallende kleur)
    client: 'BIP Humanature',
    type: 'Branding & Packaging',
    year: '2026',
    role: 'Design',
    description:
      'A brand concept for natural DIY skincare kits designed to transform a daily routine into a mindful ritual. ' +
      'Developed during the international BIP Humanature project in collaboration with Laura, Sofie, and Letizia. ' +
      'From the complete brand identity, tactile wooden packaging, and recipe cards to the social media presence and intimate commercial: ' +
      'a fusion of pure ingredients, craftsmanship, and honest design.',
    description_nl:
      'Een merkconcept voor natuurlijke DIY-huidverzorgingskits, ontworpen om een dagelijkse routine om te vormen tot een bewust ritueel. ' +
      'Ontwikkeld tijdens het internationale BIP-project Humanature, in samenwerking met Laura, Sofie en Letizia. ' +
      'Van de volledige merkidentiteit, de tastbare houten verpakking en de receptkaarten tot de aanwezigheid op sociale media en een intieme commercial: ' +
      'een samensmelting van pure ingrediënten, vakmanschap en eerlijk design.',
    // map: heritual
    images: [
      'images/graphic-design/heritual/07.jpg',
      'images/graphic-design/heritual/01.jpg',
      'images/graphic-design/heritual/02.jpg',
      'images/graphic-design/heritual/03.jpg',
      'images/graphic-design/heritual/04.jpg',
      'images/graphic-design/heritual/05.jpg',
      'images/graphic-design/heritual/06.jpg',
      'images/graphic-design/heritual/08.mp4',
    ],
    aspect: 1.782,
  },
  {
    category: 'graphic-design',
    title: 'Musikalo',
    color: '#8a4b2c',   // achtergrond als je het project opent (meest opvallende kleur)
    client: 'Musikalo',
    type: 'Rebranding',
    year: '2026',
    role: 'Design',
    description:
      'A new chapter for the royal music society Musikalo, developed in celebration of their 160th anniversary. ' +
      'The challenge: creating a recognizable, contemporary brand identity as one cohesive system without losing its musical quality and heritage. ' +
      'Driven by the core idea “music is central, and so are the people behind it,” the identity pairs warm member portraits with a rhythmic, lowercase wordmark, a rich color palette, ' +
      'and a full suite of touchpoints ranging from concert posters and anniversary campaigns to sheet music folders and merchandise.',
    description_nl:
      'Een nieuw hoofdstuk voor de koninklijke muziekvereniging Musikalo, ontwikkeld ter gelegenheid van hun 160-jarig bestaan. ' +
      'De uitdaging: een herkenbare, hedendaagse merkidentiteit creëren als één samenhangend systeem, zonder de muzikale kwaliteit en het erfgoed te verliezen. ' +
      'Vanuit het kernidee “de muziek staat centraal, en de mensen erachter ook” combineert de identiteit warme portretten van de leden met een ritmisch woordmerk in kleine letters, een rijk kleurenpalet ' +
      'en een volledige reeks toepassingen, van concertaffiches en jubileumcampagnes tot partituurmappen en merchandise.',
    // map: musikalo
    images: [
      'images/graphic-design/musikalo/01.jpg',
      'images/graphic-design/musikalo/02.jpg',
      'images/graphic-design/musikalo/03.jpg',
      'images/graphic-design/musikalo/04.jpg',
      'images/graphic-design/musikalo/05.jpg',
      'images/graphic-design/musikalo/06.jpg',
      'images/graphic-design/musikalo/07.jpg',
      'images/graphic-design/musikalo/08.jpg',
      'images/graphic-design/musikalo/09.jpg',
      'images/graphic-design/musikalo/10.jpg',
      'images/graphic-design/musikalo/11.jpg',
      'images/graphic-design/musikalo/12.jpg',
    ],
    aspect: 1.674,
  },
  {
    category: 'graphic-design',
    title: 'Jewellery Collection',
    title_nl: 'Collectie juwelen',
    color: '#43463c',   // achtergrond als je het project opent (grijs van de metalen boxen in de mockup)
    client: 'School assignment',
    type: 'Web',
    year: '2026',
    role: 'Design',
    description:
      'An interactive web project about the daily ritual of wearing multiple rings. ' +
      'Through ASCII art and typography you move through the day: from putting them on in the morning and pulling on a sweater, to taking them off again as night falls.',
    description_nl:
      'Een interactief webproject over het dagelijkse ritueel van het dragen van meerdere ringen. ' +
      'In ASCII-art en typografie doorloop je de dag: van omdoen in de ochtend en het aandoen van een trui tot weer afdoen bij het vallen van de nacht.',
    // map: collectie juwelen
    images: [
      'images/graphic-design/collectie-juwelen/01.mp4',
      'images/graphic-design/collectie-juwelen/02.mp4',   // gewone schermopname
    ],
    aspect: 0.667,
  },
  {
    category: 'graphic-design',
    title: 'Play Time',
    color: '#b4233c',   // achtergrond als je het project opent (meest opvallende kleur)
    client: 'School assignment',
    type: 'Print',
    year: '2026',
    role: 'Design',
    description:
      'A semester of visual research compiled into one tangible archive. ' +
      'This play bundle gathers my typographic and graphic experiments from the second semester, ranging from rough sketches and layered paper formats to vibrant print work, ' +
      'bound in a handmade red folder with a black ornamental print.',
    description_nl:
      'Een semester visueel onderzoek, samengebracht in één tastbaar archief. ' +
      'Deze playbundel verzamelt mijn typografische en grafische experimenten uit het tweede semester, van ruwe schetsen en gelaagde papierformaten tot levendig drukwerk, ' +
      'gebundeld in een handgemaakte rode map met een zwarte ornamentele print.',
    // map: play time
    images: [
      'images/graphic-design/play-time/01.jpg',
      'images/graphic-design/play-time/02.jpg',
      'images/graphic-design/play-time/03.jpg',
      'images/graphic-design/play-time/04.jpg',
      'images/graphic-design/play-time/05.jpg',
      'images/graphic-design/play-time/06.jpg',
      'images/graphic-design/play-time/07.jpg',
    ],
    aspect: 0.75,
  },
  {
    category: 'graphic-design',
    title: 'Rotterdam Fanzine',
    color: '#e07a9a',   // achtergrond als je het project opent (meest opvallende kleur)
    client: 'School assignment',
    type: 'Fanzine',
    year: '2026',
    role: 'Design',
    description:
      'Rotterdam in Riso, a tactile fanzine challenging the cliché of “cold concrete” to capture the colorful, creative energy of the city. ' +
      'A collection of impressions, sketches, and photography from our study trip to Rotterdam design studios, ' +
      'printed in overlapping pink and burgundy ink layers and finished with handmade rose petals on the cover.',
    description_nl:
      'Rotterdam in Riso: een tastbare fanzine die het cliché van “koud beton” uitdaagt en de kleurrijke, creatieve energie van de stad vastlegt. ' +
      'Een verzameling indrukken, schetsen en fotografie van onze studiereis langs Rotterdamse ontwerpstudio’s, ' +
      'gedrukt in overlappende lagen roze en bordeauxrode inkt en afgewerkt met handgemaakte rozenblaadjes op de cover.',
    // map: rdam fan
    images: [
      'images/graphic-design/rdam-fan/05.jpg',
      'images/graphic-design/rdam-fan/01.jpg',
      'images/graphic-design/rdam-fan/02.jpg',
      'images/graphic-design/rdam-fan/03.jpg',
      'images/graphic-design/rdam-fan/04.jpg',
    ],
    aspect: 1.333,
  },
  {
    category: 'graphic-design',
    title: 'Shapes: De Spiraal',
    color: '#123977',   // achtergrond als je het project opent (meest opvallende kleur)
    client: 'School assignment',
    type: 'Magazine',
    year: '2026',
    role: 'Design',
    description:
      'An experimental editorial magazine exploring the form, symbolism, and natural force of the spiral, co-created with Mia Ruberto (@mia.visualdesign). ' +
      'From the golden ratio and climate patterns to ancient symbols, the theme is translated both conceptually and physically through dynamic layouts, spiral-shaped typography, and deep blue graphic accents.',
    description_nl:
      'Een experimenteel editoriaal magazine over de vorm, de symboliek en de natuurlijke kracht van de spiraal, samen gemaakt met Mia Ruberto (@mia.visualdesign). ' +
      'Van de gulden snede en klimaatpatronen tot oude symbolen: het thema wordt zowel conceptueel als fysiek vertaald in dynamische lay-outs, spiraalvormige typografie en diepblauwe grafische accenten.',
    // map: shapes
    images: [
      'images/graphic-design/shapes/01.jpg',
      'images/graphic-design/shapes/02.jpg',
      'images/graphic-design/shapes/03.jpg',
      'images/graphic-design/shapes/04.jpg',
      'images/graphic-design/shapes/05.jpg',
      'images/graphic-design/shapes/06.jpg',
      'images/graphic-design/shapes/07.jpg',
    ],
    aspect: 1.806,
  },
  {
    category: 'graphic-design',
    title: 'Super Serries',
    color: '#d0457f',   // achtergrond als je het project opent (meest opvallende kleur)
    client: 'School assignment',
    type: 'Branding & Packaging',
    year: '2026',
    role: 'Design',
    description:
      'A vibrant packaging redesign for Zara perfumes (Applejuice, Chaotic Berries, and Gardenia), serving as a bold counterweight to their usual minimalist black-and-white boxes. ' +
      'Inspired by pop art and the unfiltered reality of your twenties, each scent is translated into a punchy graphic identity with high-contrast colors, ' +
      'extended into a wheatpaste street poster campaign and short-form video.',
    description_nl:
      'Een levendig verpakkingsontwerp voor Zara-parfums (Applejuice, Chaotic Berries en Gardenia), als gedurfd tegengewicht voor hun gebruikelijke minimalistische zwart-witte doosjes. ' +
      'Geïnspireerd door pop art en de ongefilterde realiteit van je twintiger jaren krijgt elke geur een krachtige grafische identiteit met contrastrijke kleuren, ' +
      'doorgetrokken naar een affichecampagne op straat en korte video’s.',
    // map: super serries
    images: [
      'images/graphic-design/super-serries/01.jpg',
      'images/graphic-design/super-serries/02.jpg',
      'images/graphic-design/super-serries/03.jpg',
      'images/graphic-design/super-serries/04.jpg',
      'images/graphic-design/super-serries/05.jpg',
      'images/graphic-design/super-serries/06.jpg',
      'images/graphic-design/super-serries/07.mp4',
    ],
    aspect: 1.5,
  },
  {
    category: 'graphic-design',
    title: 'Previous Portfolio',
    color: '#e4ff3a',   // achtergrond als je het project opent (meest opvallende kleur)
    client: 'Personal project',
    type: 'Web',
    year: '2026',
    role: 'Design',
    description:
      'My previous digital portfolio, designed and built in Readymag as a playful, interactive web space. ' +
      'Featuring bold color contrasts in red, neon yellow, and black, expressive typography, and scroll-driven animations, ' +
      'the site translates my experimental approach to graphic design onto the web, complete with a toggleable project grid and a cheeky contact page.',
    title_nl: 'Vorig portfolio',
    description_nl:
      'Mijn vorige digitale portfolio, ontworpen en gebouwd in Readymag als een speelse, interactieve webruimte. ' +
      'Met gedurfde kleurcontrasten in rood, neongeel en zwart, expressieve typografie en animaties die meebewegen met het scrollen ' +
      'vertaalt de site mijn experimentele kijk op grafisch ontwerp naar het web, compleet met een projectraster dat je aan en uit kunt zetten en een brutale contactpagina.',
    // map: vorig portfolio 01
    images: [
      'images/graphic-design/vorig-portfolio-01/01.mp4',
    ],
    aspect: 1.499,
  },
  {
    category: 'graphic-design',
    title: 'Yes You Can',
    color: '#e2509b',   // achtergrond als je het project opent (meest opvallende kleur)
    client: 'School assignment',
    type: 'Packaging',
    year: '2024',
    role: 'Design',
    description:
      'A bold brand concept and packaging design for a hangover recovery drink made with vodka and pink guava, created in collaboration with Arthur Procureur. ' +
      'Playing on the cliché of “hair of the dog,” the guava helps soothe hangover symptoms while the vodka delays the inevitable. ' +
      'Translated into a gritty, graphic visual language in neon pink, acid green, and black across a custom six-pack featuring three escalating strengths: ' +
      'Light Buzz (15%), Drunk (25%), and Fucked Up (45%).',
    description_nl:
      'Een gedurfd merkconcept en verpakkingsontwerp voor een katerdrankje met wodka en roze guave, gemaakt in samenwerking met Arthur Procureur. ' +
      'Het speelt in op het cliché van “doordrinken”: de guave helpt de katersymptomen te verzachten, terwijl de wodka het onvermijdelijke uitstelt. ' +
      'Vertaald naar een rauwe, grafische beeldtaal in neonroze, zuurgroen en zwart, op een speciaal ontworpen sixpack met drie oplopende sterktes: ' +
      'Light Buzz (15%), Drunk (25%) en Fucked Up (45%).',
    // map: yes you can
    images: [
      'images/graphic-design/yes-you-can/01.jpg',
      'images/graphic-design/yes-you-can/02.jpg',
      'images/graphic-design/yes-you-can/03.jpg',
      'images/graphic-design/yes-you-can/04.jpg',
    ],
    aspect: 1.473,
  },

  /* ---------- STYLING ---------- */
  // Volgorde = volgorde in de ring: dezelfde naam hangt nooit naast elkaar (ook niet van laatste naar eerste).
  {
    category: 'styling',
    title: 'I Couldn’t Help But Wonder',
    color: '#d98e8c',   // achtergrond als je de look opent (meest opvallende kleur van de outfit)
    client: 'Personal',
    type: 'Portfolio',
    year: '2026',
    role: 'Styling',
    description:
      'A contemporary nod to Carrie Bradshaw’s eclectic mix-and-match aesthetic. ' +
      'Sporty coral pink, zebra print, red mesh layering, and white socks in peep-toe heels collide against a pastel-pink kitchen backdrop, captured with raw direct flash.',
    description_nl:
      'Een hedendaagse knipoog naar de eclectische mix-and-match-esthetiek van Carrie Bradshaw. Sportief koraalroze, zebraprint, rode mesh-lagen en witte sokken in peep-toe hakken botsen tegen de achtergrond van een pastelroze keuken, vastgelegd met rauwe directe flits.',
    // map: shoots/styling/bewerkte beelden/aziza fit 1 (01.jpg = front foto = kaart in de ring)
    images: [
      'images/styling/aziza-fit-1/01.jpg',
      'images/styling/aziza-fit-1/02.jpg',
      'images/styling/aziza-fit-1/03.jpg',
      'images/styling/aziza-fit-1/04.jpg',
      'images/styling/aziza-fit-1/05.jpg',
    ],
    aspect: 0.666,
  },
  {
    category: 'styling',
    title: 'Undone Boho',
    color: '#cfa99c',   // achtergrond als je de look opent (meest opvallende kleur van de outfit)
    client: 'Personal',
    type: 'Portfolio',
    year: '2026',
    role: 'Styling',
    description:
      'An unconventional take on nonchalant boho-chic, bringing together romantic movement and playful layering. ' +
      'A black halter top and an asymmetrical blush-pink ruffled skirt are given an unexpected edge through black fringe detailing, a black-and-white striped knit tied around the hips, and tall black boots. ' +
      'Finished with gold chain necklaces and a sculptural upper-arm cuff, the look balances effortless ease with bold texture.',
    description_nl:
      'Een onconventionele kijk op nonchalante boho-chic, waarin romantische beweging en speelse lagen samenkomen. ' +
      'Een zwarte haltertop en een asymmetrische blushroze rok met volants krijgen een onverwacht randje door zwarte franjes, een zwart-wit gestreepte trui rond de heupen geknoopt en hoge zwarte laarzen. ' +
      'Afgewerkt met gouden kettingen en een sculpturale armband rond de bovenarm balanceert de look tussen moeiteloze losheid en uitgesproken textuur.',
    // map: shoots/styling/bewerkte beelden/linde w fit 1 (01.jpg = front foto = kaart in de ring)
    images: [
      'images/styling/linde-w-fit-1/01.jpg',
      'images/styling/linde-w-fit-1/02.jpg',
      'images/styling/linde-w-fit-1/03.jpg',
      'images/styling/linde-w-fit-1/04.jpg',
      'images/styling/linde-w-fit-1/05.jpg',
      'images/styling/linde-w-fit-1/06.jpg',
    ],
    aspect: 0.667,
  },
  {
    category: 'styling',
    title: 'Belgian Clash',
    color: '#8e1414',   // achtergrond als je de look opent (meest opvallende kleur van de outfit)
    client: 'Personal',
    type: 'Portfolio',
    year: '2026',
    role: 'Styling',
    description:
      'Inspired by the contemporary Belgian eclecticism of Meryll Rogge and Dries Van Noten, this look thrives on a deliberate clash of prints, references, and silhouettes. ' +
      'A sporty camouflage top with black-and-white striped trim and red sleeves contrasts unexpectedly with a floor-length red tartan pleated skirt and pointed heels.',
    description_nl:
      'Geïnspireerd door het hedendaagse Belgische eclecticisme van Meryll Rogge en Dries Van Noten speelt deze look met een bewuste botsing van prints, referenties en silhouetten. Een sportieve camouflagetop met zwart-wit gestreepte boorden en rode mouwen contrasteert onverwacht met een lange rode plooirok in tartan en puntige hakken.',
    // map: shoots/styling/bewerkte beelden/kyana fit 1 (01.jpg = front foto = kaart in de ring)
    images: [
      'images/styling/kyana-fit-1/01.jpg',
      'images/styling/kyana-fit-1/02.jpg',
      'images/styling/kyana-fit-1/03.jpg',
      'images/styling/kyana-fit-1/04.jpg',
    ],
    aspect: 0.666,
  },
  {
    category: 'styling',
    title: 'Off-Duty Ballerina',
    color: '#e4c2ba',   // achtergrond als je de look opent (meest opvallende kleur van de outfit)
    client: 'Personal',
    type: 'Portfolio',
    year: '2026',
    role: 'Styling',
    description:
      'A high-contrast take on the off-duty ballerina aesthetic infused with a raw grunge edge. ' +
      'Delicate ballet codes – a fitted blush-pink top, a mini skirt trimmed with pale pink feathers, and white lace knee-high socks – collide with a structured black leather jacket with contrast stitching and tall black boots. ' +
      'Captured with harsh direct flash inside a narrow, industrial basement corridor, the look balances fragile softness against gritty textures.',
    description_nl:
      'Een contrastrijke kijk op de off-duty ballerina-esthetiek, met een rauw grunge-randje. ' +
      'Delicate balletcodes – een nauwsluitende blushroze top, een minirok afgezet met lichtroze veren en witte kanten kniekousen – botsen met een gestructureerde zwarte leren jas met contraststiksels en hoge zwarte laarzen. ' +
      'Vastgelegd met harde directe flits in een smalle, industriële keldergang balanceert de look tussen breekbare zachtheid en ruwe texturen.',
    // map: shoots/styling/bewerkte beelden/linde c fit 1 (01.jpg = front foto = kaart in de ring)
    images: [
      'images/styling/linde-c-fit-1/01.jpg',
      'images/styling/linde-c-fit-1/02.jpg',
      'images/styling/linde-c-fit-1/03.jpg',
      'images/styling/linde-c-fit-1/04.jpg',
      'images/styling/linde-c-fit-1/05.jpg',
    ],
    aspect: 1.500,
  },
  {
    category: 'styling',
    title: 'Soft Brutalism',
    color: '#ecebe6',   // achtergrond als je de look opent (meest opvallende kleur van de outfit)
    client: 'Personal',
    type: 'Portfolio',
    year: '2026',
    role: 'Styling',
    description:
      'Inspired by brutalist architecture, this look explores the contrast between raw concrete and fluid volume. ' +
      'A draped white cowl-neck top layered over a lace bralette meets wide-leg black trousers and sculptural silver jewelry, captured with harsh flash in an underground parking garage.',
    description_nl:
      'Geïnspireerd door brutalistische architectuur verkent deze look het contrast tussen ruw beton en vloeiend volume. Een gedrapeerde witte top met watervalhals over een kanten bralette ontmoet een wijde zwarte broek en sculpturale zilveren juwelen, vastgelegd met harde flits in een ondergrondse parkeergarage.',
    // map: shoots/styling/bewerkte beelden/mia fit 1 (01.jpg = front foto = kaart in de ring)
    images: [
      'images/styling/mia-fit-1/01.jpg',
      'images/styling/mia-fit-1/02.jpg',
      'images/styling/mia-fit-1/03.jpg',
      'images/styling/mia-fit-1/04.jpg',
      'images/styling/mia-fit-1/05.jpg',
    ],
    aspect: 0.666,
  },
  {
    category: 'styling',
    title: 'Bathtub Glamour',
    color: '#e3de8f',   // achtergrond als je de look opent (meest opvallende kleur van de outfit)
    client: 'Personal',
    type: 'Portfolio',
    year: '2026',
    role: 'Styling',
    description:
      'An ode to early-2000s Roberto Cavalli glamour. ' +
      'Statement leopard-and-floral lace-up trousers are paired with a relaxed pastel-yellow top and chunky bangles, captured with harsh direct flash in a minimalist bathroom.',
    description_nl:
      'Een ode aan de glamour van Roberto Cavalli uit de vroege jaren 2000. Een opvallende broek met luipaard- en bloemenprint en veters wordt gecombineerd met een losse pastelgele top en stevige armbanden, vastgelegd met harde directe flits in een minimalistische badkamer.',
    // map: shoots/styling/bewerkte beelden/aziza fit 2 (01.jpg = front foto = kaart in de ring)
    images: [
      'images/styling/aziza-fit-2/01.jpg',
      'images/styling/aziza-fit-2/02.jpg',
      'images/styling/aziza-fit-2/03.jpg',
      'images/styling/aziza-fit-2/04.jpg',
      'images/styling/aziza-fit-2/05.jpg',
    ],
    aspect: 1.500,
  },
  {
    category: 'styling',
    title: 'Sailor After Dark',
    color: '#5c1424',   // achtergrond als je de look opent (meest opvallende kleur van de outfit)
    client: 'Personal',
    type: 'Portfolio',
    year: '2026',
    role: 'Styling',
    description:
      'A playful, rebellious reinterpretation of classic maritime codes. ' +
      'A white sailor cap with lace-up detailing and a dark striped lurex top set the tone, paired with a black crocheted fringe wrap tied around the hips, burgundy tights, and tall black boots. ' +
      'Captured with harsh direct flash in a narrow concrete stairwell, the look creates a raw, cinematic tension between retro references and nocturnal attitude.',
    description_nl:
      'Een speelse, rebelse herinterpretatie van klassieke maritieme codes. ' +
      'Een witte matrozenpet met veterdetails en een donkere gestreepte lurex-top zetten de toon, gecombineerd met een zwarte gehaakte franjedoek rond de heupen, bordeauxrode panty\'s en hoge zwarte laarzen. ' +
      'Vastgelegd met harde directe flits in een smal betonnen trappenhuis zorgt de look voor een rauwe, filmische spanning tussen retroreferenties en een nachtelijke attitude.',
    // map: shoots/styling/bewerkte beelden/linde w fit 2 (01.jpg = front foto = kaart in de ring)
    images: [
      'images/styling/linde-w-fit-2/01.jpg',
      'images/styling/linde-w-fit-2/02.jpg',
      'images/styling/linde-w-fit-2/03.jpg',
      'images/styling/linde-w-fit-2/04.jpg',
      'images/styling/linde-w-fit-2/05.jpg',
      'images/styling/linde-w-fit-2/06.jpg',
    ],
    aspect: 0.666,
  },
  {
    category: 'styling',
    title: 'After Hours',
    color: '#0e0d0e',   // achtergrond als je de look opent (meest opvallende kleur van de outfit)
    client: 'Personal',
    type: 'Portfolio',
    year: '2026',
    role: 'Styling',
    description:
      'A mysterious, high-contrast evening look inspired by nightlife aesthetics. ' +
      'A fluid, sheer-layered black maxi dress with wide sleeves is anchored by a studded waist belt and pointed black boots. ' +
      'Finished with oversized black shield sunglasses and bold gold jewelry, captured with direct flash for a raw after-hours mood.',
    description_nl:
      'Een mysterieuze avondlook vol contrast, geïnspireerd door de esthetiek van het nachtleven. Een vloeiende, transparant gelaagde zwarte maxi-jurk met wijde mouwen krijgt houvast van een riem met studs en puntige zwarte laarzen. Afgewerkt met een oversized zwarte shield-zonnebril en opvallende gouden juwelen, vastgelegd met directe flits voor een rauwe after-hours-sfeer.',
    // map: shoots/styling/bewerkte beelden/kyana fit 2 (01.jpg = front foto = kaart in de ring)
    images: [
      'images/styling/kyana-fit-2/01.jpg',
      'images/styling/kyana-fit-2/02.jpg',
      'images/styling/kyana-fit-2/03.jpg',
      'images/styling/kyana-fit-2/04.jpg',
    ],
    aspect: 0.666,
  },
  {
    category: 'styling',
    title: 'Satin Silhouette',
    color: '#5b2a86',   // achtergrond als je de look opent (meest opvallende kleur van de outfit)
    client: 'Personal',
    type: 'Portfolio',
    year: '2026',
    role: 'Styling',
    description:
      'A conceptual silhouette study placing full focus on form, volume and construction. ' +
      'Working within a single tonal palette of purple and silver, pairing a fitted basic top with layered, luminous satin fabrics and velvet ballet flats allows drape, material contrasts and proportions to take center stage. ' +
      'Captured with direct flash in a pared-back interior, the sculptural poses highlight the tension between the body, texture and architecture.',
    description_nl:
      'Een conceptuele silhouetstudie met de volle aandacht op vorm, volume en constructie. ' +
      'Binnen één tonaal palet van paars en zilver laat de combinatie van een aansluitende basic top met gelaagde, glanzende satijnen stoffen en fluwelen ballerina’s de val, de materiaalcontrasten en de proporties centraal staan. ' +
      'Vastgelegd met directe flits in een sober interieur leggen de sculpturale poses de spanning bloot tussen lichaam, textuur en architectuur.',
    // map: shoots/styling/bewerkte beelden/mila fit 1 (01.jpg = front foto; zittende foto's afgewisseld met staande)
    images: [
      'images/styling/mila-fit-1/01.jpg',
      'images/styling/mila-fit-1/02.jpg',
      'images/styling/mila-fit-1/03.jpg',
      'images/styling/mila-fit-1/04.jpg',
      'images/styling/mila-fit-1/05.jpg',
      'images/styling/mila-fit-1/06.jpg',
      'images/styling/mila-fit-1/07.jpg',
      'images/styling/mila-fit-1/08.jpg',
    ],
    aspect: 0.667,
  },
  {
    category: 'styling',
    title: 'Sheer Structure',
    color: '#1a1a1a',   // achtergrond als je de look opent (meest opvallende kleur van de outfit)
    client: 'Personal',
    type: 'Portfolio',
    year: '2026',
    role: 'Styling',
    description:
      'A sharper, more architectural translation of brutalism centered around transparency and layered geometry. ' +
      'A sheer black top and an asymmetrical midi skirt with a crisp white pleated insert enter a visual dialogue with the raw lines and concrete structures of the setting.',
    description_nl:
      'Een scherpere, meer architecturale vertaling van brutalisme, opgebouwd rond transparantie en gelaagde geometrie. Een doorschijnende zwarte top en een asymmetrische midirok met een strak wit geplooid inzetstuk gaan een visuele dialoog aan met de ruwe lijnen en betonnen structuren van de locatie.',
    // map: shoots/styling/bewerkte beelden/mia fit 2 (01.jpg = front foto = kaart in de ring)
    images: [
      'images/styling/mia-fit-2/01.jpg',
      'images/styling/mia-fit-2/02.jpg',
      'images/styling/mia-fit-2/03.jpg',
    ],
    aspect: 1.499,
  },
];
