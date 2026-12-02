/**
 * @typedef {'Crafts' | 'Knitting & Crochet' | 'Painting & Drawing' | 'Calligraphy & Journaling' | 'Board Games' | 'Photography' | 'Writing' | 'Language Exchange' | "Kids' Corner"} HobbyCategory
 * @typedef {'Beginner' | 'Intermediate' | 'All levels'} SkillLevel
 * @typedef {'In-person' | 'Online'} WorkshopFormat
 * @typedef {'Adults' | 'Teens & Adults' | 'Kids (6–12)' | 'All ages'} AgeGroup
 */

/**
 * @typedef {Object} Workshop
 * @property {string} id
 * @property {string} title
 * @property {HobbyCategory} category
 * @property {string} host
 * @property {string} hostRole
 * @property {string} hostBio
 * @property {string} dateISO
 * @property {string} dateLabel
 * @property {string} time
 * @property {string} duration
 * @property {number} durationHours
 * @property {string} location
 * @property {string} address
 * @property {WorkshopFormat} format
 * @property {number} price
 * @property {number} seatsTotal
 * @property {number} seatsLeft
 * @property {SkillLevel} skillLevel
 * @property {AgeGroup} ageGroup
 * @property {number} popularity
 * @property {boolean} [isNew]
 * @property {string} coverGradient
 * @property {string} coverAccent
 * @property {string} description
 * @property {string[]} whatsIncluded
 * @property {string[]} whatToBring
 * @property {string[]} schedule
 * @property {string} [relatedBookId]
 */

/**
 * @typedef {Object} Meetup
 * @property {string} id
 * @property {string} title
 * @property {string} dateISO
 * @property {string} dateLabel
 * @property {string} time
 * @property {string} location
 * @property {string} topic
 * @property {number} attendees
 */

/**
 * @typedef {Object} ClubAnnouncement
 * @property {string} id
 * @property {string} author
 * @property {string} role
 * @property {string} dateLabel
 * @property {string} message
 */

/**
 * @typedef {Object} Club
 * @property {string} id
 * @property {string} name
 * @property {HobbyCategory} category
 * @property {string} schedule
 * @property {number} memberCount
 * @property {string} nextMeetup
 * @property {string} location
 * @property {string} description
 * @property {string} coverGradient
 * @property {string[]} membersPreview
 * @property {Meetup[]} meetups
 * @property {ClubAnnouncement[]} announcements
 * @property {string[]} sharedBookIds
 * @property {string[]} sharedProjects
 */

/**
 * @typedef {Object} TableBooking
 * @property {string} id
 * @property {string} bookingRef
 * @property {string} tableTypeId
 * @property {string} tableTypeName
 * @property {string} studioName
 * @property {string} dateStr
 * @property {string} dateLabel
 * @property {number} startHour
 * @property {number} duration
 * @property {string} timeRange
 * @property {number} partySize
 * @property {string[]} addOnIds
 * @property {string[]} addOnLabels
 * @property {number} total
 * @property {'Confirmed' | 'Pending' | 'Cancelled'} status
 * @property {string} notes
 * @property {string} createdAt
 */

/**
 * @typedef {Object} ShowcaseProject
 * @property {string} id
 * @property {string} title
 * @property {HobbyCategory} hobbyTag
 * @property {string} author
 * @property {string} description
 * @property {string} [imageUrl]
 * @property {string} coverGradient
 * @property {number} likes
 * @property {'tall' | 'medium' | 'square'} aspect
 * @property {'Published' | 'Pending review'} status
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Supply
 * @property {string} id
 * @property {string} name
 * @property {HobbyCategory} category
 * @property {number} price
 * @property {string} summary
 * @property {string} badge
 * @property {string} coverGradient
 */

export const HOBBY_CATEGORIES = [
  { id: 'Crafts', label: 'Crafts', icon: 'Scissors' },
  { id: 'Knitting & Crochet', label: 'Knitting & Crochet', icon: 'Sparkles' },
  { id: 'Painting & Drawing', label: 'Painting & Drawing', icon: 'Palette' },
  { id: 'Calligraphy & Journaling', label: 'Calligraphy & Journaling', icon: 'PenTool' },
  { id: 'Board Games', label: 'Board Games', icon: 'Puzzle' },
  { id: 'Photography', label: 'Photography', icon: 'Camera' },
  { id: 'Writing', label: 'Writing', icon: 'Feather' },
  { id: 'Language Exchange', label: 'Language Exchange', icon: 'Languages' },
  { id: "Kids' Corner", label: "Kids' Corner", icon: 'Sun' },
];

function offsetIsoDate(daysFromToday) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateFromIso(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function makeDatePair(daysOffset) {
  const iso = offsetIsoDate(daysOffset);
  return { dateISO: iso, dateLabel: formatDateFromIso(iso) };
}

const d1 = makeDatePair(2);
const d2 = makeDatePair(4);
const d3 = makeDatePair(5);
const d4 = makeDatePair(7);
const d5 = makeDatePair(9);
const d6 = makeDatePair(11);
const d7 = makeDatePair(14);
const d8 = makeDatePair(16);
const d9 = makeDatePair(19);
const d10 = makeDatePair(22);

/** @type {Workshop[]} */
export const WORKSHOPS = [
  {
    id: 'ws-botanical-watercolor',
    title: 'Botanical Watercolor & Pressed Leaves',
    category: 'Painting & Drawing',
    host: 'Hannah Okafor',
    hostRole: 'Botanical Illustrator & Resident Artist',
    hostBio:
      'Hannah has taught slow watercolor sketching across Oakwood community studios for eight years and authored Modern Watercolor Studies.',
    ...d1,
    time: '10:30 AM',
    duration: '2.5 hrs',
    durationHours: 2.5,
    location: 'Willow Stitch & Watercolor Atelier',
    address: '52 Maple Court, Oakwood',
    format: 'In-person',
    price: 28,
    seatsTotal: 12,
    seatsLeft: 2,
    skillLevel: 'Beginner',
    ageGroup: 'Adults',
    popularity: 96,
    isNew: true,
    coverGradient: 'var(--area-gradient-sage)',
    coverAccent: '#FCF9F4',
    description:
      'Learn wet-on-wet botanical washes, natural earth mixing, and delicate ink-line detailing around seasonal woodland specimens.',
    whatsIncluded: [
      'Cold-pressed cotton paper sheets (300gsm)',
      'Shared natural mineral watercolor palette',
      'Two sable-blend round brushes to use during class',
      'Herbal chamomile tea & oat biscuits',
    ],
    whatToBring: ['An apron or comfortable studio sleeves', 'A favorite small notebook if you keep color swatches'],
    schedule: [
      '10:30 AM — Mixing warm earth & sage washes',
      '11:15 AM — Wet-on-wet leaf layering',
      '12:15 PM — Fine ink veins & group table showcase',
    ],
    relatedBookId: 'book-watercolor',
  },
  {
    id: 'ws-slow-stitch-mend',
    title: 'Visible Mending & Linen Embroidery',
    category: 'Crafts',
    host: 'Leila Mansour',
    hostRole: 'Textile Maker & Storyteller',
    hostBio:
      'Leila hosts neighborhood mending circles and writes short fiction inspired by heirloom linen motifs.',
    ...d2,
    time: '6:00 PM',
    duration: '2 hrs',
    durationHours: 2,
    location: 'Hearthside Yarn & Stitch House',
    address: '119 Orchard Street, Riverside',
    format: 'In-person',
    price: 22,
    seatsTotal: 10,
    seatsLeft: 5,
    skillLevel: 'All levels',
    ageGroup: 'Teens & Adults',
    popularity: 89,
    coverGradient: 'var(--area-gradient-brown)',
    coverAccent: '#FCF9F4',
    description:
      'Transform worn elbows, cuffs, and canvas totes using Japanese sashiko stitches and botanical darning patterns.',
    whatsIncluded: [
      'Bamboo embroidery hoop & sashiko needles',
      'Six skeins of naturally dyed flax & cotton thread',
      'Practice linen patches',
    ],
    whatToBring: ['One clean garment, denim jacket, or tote you would love to mend'],
    schedule: [
      '6:00 PM — Pattern transfer & hoop tension',
      '6:30 PM — Running stitch grids & leaf motifs',
      '7:30 PM — Finishing knots & care tips',
    ],
    relatedBookId: 'book-stitch',
  },
  {
    id: 'ws-crochet-granny-tote',
    title: 'Cozy Granny-Square Book Tote',
    category: 'Knitting & Crochet',
    host: 'Marta Lindqvist',
    hostRole: 'Fiber Guild Lead',
    hostBio:
      'Marta runs the Tuesday Hearthside Knit & Sip circle and specializes in heirloom cotton yarns and beginner-friendly stitch geometry.',
    ...d3,
    time: '2:00 PM',
    duration: '2.5 hrs',
    durationHours: 2.5,
    location: 'Hearthside Yarn & Stitch House',
    address: '119 Orchard Street, Riverside',
    format: 'In-person',
    price: 24,
    seatsTotal: 8,
    seatsLeft: 0,
    skillLevel: 'Beginner',
    ageGroup: 'All ages',
    popularity: 99,
    coverGradient: 'var(--area-gradient-amber-soft)',
    coverAccent: '#3B2418',
    description:
      'Crochet your first sun-burst granny squares and learn clean join-as-you-go seams sized for two hardcover library books.',
    whatsIncluded: [
      '4mm ergonomic bamboo crochet hook (yours to keep)',
      'Three balls of combed cotton yarn in cream, sage, and amber',
      'Printed stitch chart & tote layout guide',
    ],
    whatToBring: ['Nothing at all — all yarn and hooks are ready at the oak table'],
    schedule: [
      '2:00 PM — Magic ring & double crochet clusters',
      '3:00 PM — Color changes & square blocking',
      '3:50 PM — Whip-stitch seaming & strap planning',
    ],
    relatedBookId: 'book-craft-q14',
  },
  {
    id: 'ws-fountain-pen-journal',
    title: 'Walnut Ink Calligraphy & Commonplace Books',
    category: 'Calligraphy & Journaling',
    host: 'Kenji Sato',
    hostRole: 'Bookbinder & Lettering Instructor',
    hostBio:
      'Trained in Kyoto and Oakwood, Kenji teaches architectural lettering, stab binding, and quiet daily journaling.',
    ...d4,
    time: '5:30 PM',
    duration: '2 hrs',
    durationHours: 2,
    location: 'Marigold Paper & Pigment Loft',
    address: '74 Linden Blvd, Northside',
    format: 'In-person',
    price: 30,
    seatsTotal: 14,
    seatsLeft: 6,
    skillLevel: 'Intermediate',
    ageGroup: 'Adults',
    popularity: 84,
    coverGradient: 'var(--area-gradient-cream)',
    coverAccent: '#3B2418',
    description:
      'Explore pointed nib rhythm, natural walnut crystal ink, and hand-stitched commonplace book spreads for quotes and sketches.',
    whatsIncluded: [
      'Glass jar of hand-brewed walnut ink',
      'Brass oblique pen holder & two flexible nibs',
      '16-page hand-sewn cotton rag booklet',
    ],
    whatToBring: ['Optional favorite fountain pen or fountain-friendly notebook'],
    schedule: [
      '5:30 PM — Nib prep & posture drills',
      '6:15 PM — Minuscule rhythms & margin layouts',
      '7:00 PM — Designing a personal title page',
    ],
    relatedBookId: 'book-architecture',
  },
  {
    id: 'ws-cozy-board-games',
    title: 'Sunday Strategy & Tea: Cozy Engine Builders',
    category: 'Board Games',
    host: 'Samir Patel',
    hostRole: 'Tabletop Curator',
    hostBio:
      'Samir curates AREA’s lending library of tactile wooden board games and hosts welcoming teach-and-play afternoons.',
    ...d5,
    time: '3:00 PM',
    duration: '3 hrs',
    durationHours: 3,
    location: 'Central Oakwood Library · Hearth Room',
    address: '214 Elmwood Ave, Oakwood',
    format: 'In-person',
    price: 0,
    seatsTotal: 16,
    seatsLeft: 7,
    skillLevel: 'All levels',
    ageGroup: 'Teens & Adults',
    popularity: 91,
    coverGradient: 'var(--area-gradient-blue)',
    coverAccent: '#22548A',
    description:
      'Drop in solo or with a friend for guided rounds of Wingspan, Cascadia, and Azul. No rules reading needed beforehand.',
    whatsIncluded: [
      'Full rules teach by host',
      'Access to 15+ wooden & nature-themed tabletop games',
      'Bottomless mint tea & spiced shortbread',
    ],
    whatToBring: ['Just yourself and curiosity'],
    schedule: [
      '3:00 PM — Table matching & tea pour',
      '3:20 PM — Guided 10-minute rules walkthrough',
      '3:30 PM — Two relaxed rounds with friendly tips',
    ],
    relatedBookId: 'book-cosmos',
  },
  {
    id: 'ws-analog-walk',
    title: 'Golden Hour 35mm & Mirrorless Street Walk',
    category: 'Photography',
    host: 'Elena Rostova',
    hostRole: 'Documentary Photographer',
    hostBio:
      'Elena teaches patient, natural-light street and architectural framing around Old Town’s lantern alleys and canal bridges.',
    ...d6,
    time: '4:30 PM',
    duration: '2 hrs',
    durationHours: 2,
    location: 'Old Town Heritage Archive Courtyard',
    address: '17 Lantern Square, Old Town',
    format: 'In-person',
    price: 18,
    seatsTotal: 10,
    seatsLeft: 4,
    skillLevel: 'All levels',
    ageGroup: 'Teens & Adults',
    popularity: 82,
    isNew: true,
    coverGradient: 'var(--area-gradient-brown)',
    coverAccent: '#FCF9F4',
    description:
      'Practice slow composition, framing warm window light, and reading shadows during a gentle 1.5km neighborhood walk.',
    whatsIncluded: [
      'Printed composition pocket zine',
      'Post-walk print review over espresso at the Archive',
    ],
    whatToBring: ['Any camera — 35mm film, mirrorless, DSLR, or smartphone'],
    schedule: [
      '4:30 PM — Metering for warm evening light',
      '4:50 PM — Guided canal & archway walk',
      '6:00 PM — Warm table critique & tea',
    ],
    relatedBookId: 'book-architecture',
  },
  {
    id: 'ws-epistolary-writing',
    title: 'Writing Quiet Scenes: Evening Fiction Salon',
    category: 'Writing',
    host: 'Tomasz Kowalski',
    hostRole: 'Novelist & Writing Mentor',
    hostBio:
      'Author of Letters to a Young Novelist, Tomasz leads calm, constructive writing salons focused on atmosphere and dialogue.',
    ...d7,
    time: '7:00 PM',
    duration: '1.5 hrs',
    durationHours: 1.5,
    location: 'Online · AREA Video Salon',
    address: 'Live link sent upon reservation',
    format: 'Online',
    price: 12,
    seatsTotal: 20,
    seatsLeft: 9,
    skillLevel: 'All levels',
    ageGroup: 'Adults',
    popularity: 87,
    coverGradient: 'var(--area-gradient-blue)',
    coverAccent: '#22548A',
    description:
      'Three timed atmospheric writing prompts, close reading of a short passage, and optional supportive table sharing from home.',
    whatsIncluded: [
      'Downloadable prompt workbook PDF',
      '7-day replay recording access',
    ],
    whatToBring: ['A favorite pen, notebook, or quiet laptop', 'A mug of evening tea'],
    schedule: [
      '7:00 PM — Close reading: pacing a quiet room',
      '7:20 PM — Two 15-minute sensory writing sprints',
      '7:55 PM — Optional 2-minute readings & warm feedback',
    ],
    relatedBookId: 'book-novelist',
  },
  {
    id: 'ws-kids-storybook-crafts',
    title: "Kids' Corner: Accordion Fold Storybooks",
    category: "Kids' Corner",
    host: 'Clara Lindholm',
    hostRole: 'Children’s Book Illustrator',
    hostBio:
      'Clara draws woodland creatures and helps young makers fold, stamp, and illustrate their very own take-home storybooks.',
    ...d8,
    time: '10:00 AM',
    duration: '1.5 hrs',
    durationHours: 1.5,
    location: 'Cedar Lane Community Study · Garden Room',
    address: '402 Cedar Lane, Northside',
    format: 'In-person',
    price: 15,
    seatsTotal: 12,
    seatsLeft: 3,
    skillLevel: 'Beginner',
    ageGroup: 'Kids (6–12)',
    popularity: 93,
    isNew: true,
    coverGradient: 'var(--area-gradient-sage)',
    coverAccent: '#FCF9F4',
    description:
      'Young storytellers fold sturdy cream cardstock into mini concertina books, carve foam leaf stamps, and paint their own animal tales.',
    whatsIncluded: [
      'Pre-scored accordion cards & ribbon ties',
      'Washable tempera paints, crayons & wooden stamps',
      'Apple slices & oat milk boxes',
    ],
    whatToBring: ['Play clothes or an art smock; grown-ups welcome to stay nearby with a coffee'],
    schedule: [
      '10:00 AM — Story spark & folding covers',
      '10:25 AM — Leaf stamping & character sketches',
      '11:10 AM — Mini author reading circle',
    ],
    relatedBookId: 'book-botanical',
  },
  {
    id: 'ws-language-tea-table',
    title: 'Polyglot Tea Table: French & Spanish Storytelling',
    category: 'Language Exchange',
    host: 'Amélie Laurent & Mateo Vega',
    hostRole: 'Community Language Hosts',
    hostBio:
      'Amélie and Mateo facilitate friendly bilingual conversations anchored around short poems, recipes, and neighborhood stories.',
    ...d9,
    time: '6:30 PM',
    duration: '1.5 hrs',
    durationHours: 1.5,
    location: 'Online · AREA Language Lounge',
    address: 'Interactive breakout tables via link',
    format: 'Online',
    price: 0,
    seatsTotal: 24,
    seatsLeft: 11,
    skillLevel: 'All levels',
    ageGroup: 'Teens & Adults',
    popularity: 85,
    coverGradient: 'var(--area-gradient-amber-soft)',
    coverAccent: '#3B2418',
    description:
      'Practice speaking French or Spanish without classroom pressure using illustrated conversation cards and short bilingual folktales.',
    whatsIncluded: [
      'Bilingual vocabulary & story card PDF',
      'Small 4-person guided tables matched by comfort level',
    ],
    whatToBring: ['Headphones and a willingness to make friendly mistakes'],
    schedule: [
      '6:30 PM — Warm welcome & icebreaker cards',
      '6:45 PM — Round 1 (Beginner & Intermediate tables)',
      '7:25 PM — Shared short poem & wrap-up',
    ],
    relatedBookId: 'book-orchard',
  },
  {
    id: 'ws-japanese-stab-binding',
    title: 'Japanese Stab-Bound Sketchbook Workshop',
    category: 'Crafts',
    host: 'Kenji Sato',
    hostRole: 'Bookbinder & Lettering Instructor',
    hostBio:
      'Kenji returns to share his signature hemp-leaf (asanoha) four-hole binding method for sturdy lie-flat travel journals.',
    ...d10,
    time: '1:00 PM',
    duration: '3 hrs',
    durationHours: 3,
    location: 'Marigold Paper & Pigment Loft',
    address: '74 Linden Blvd, Northside',
    format: 'In-person',
    price: 34,
    seatsTotal: 10,
    seatsLeft: 3,
    skillLevel: 'Intermediate',
    ageGroup: 'Adults',
    popularity: 90,
    coverGradient: 'var(--area-gradient-cream)',
    coverAccent: '#3B2418',
    description:
      'Bind a 60-page cotton-linen sketchbook from raw bookboard, Japanese mulberry endpapers, and waxed linen thread.',
    whatsIncluded: [
      'Pre-cut bookboard, mulberry paper & 60 folded pages',
      'Awls, bone folders, and waxed linen thread to use',
    ],
    whatToBring: ['Optional decorative paper scrap if you want a custom cover motif'],
    schedule: [
      '1:00 PM — Grain direction & cover wrapping',
      '2:00 PM — Awl punching & hemp-leaf stitching',
      '3:30 PM — Pressing & custom spine label',
    ],
    relatedBookId: 'book-craft-q14',
  },
];

/** @type {Club[]} */
export const CLUBS = [
  {
    id: 'club-hearthside-stitch',
    name: 'Hearthside Knit & Stitch Circle',
    category: 'Knitting & Crochet',
    schedule: 'Every Tuesday · 6:00 PM – 8:00 PM',
    memberCount: 38,
    nextMeetup: 'Tue · 6:00 PM at Hearthside Yarn House',
    location: 'Hearthside Yarn & Stitch House',
    description:
      'Bring any work-in-progress sweater, sock, embroidery hoop, or mending basket. Tea is always steeping and beginners get gentle help.',
    coverGradient: 'var(--area-gradient-sage)',
    membersPreview: ['Clara V.', 'Marta L.', 'Leila M.', 'Nora K.', 'Sonia R.'],
    meetups: [
      {
        id: 'mp-stitch-1',
        title: 'Socks, Sweaters & Chamomile',
        ...makeDatePair(3),
        time: '6:00 PM – 8:00 PM',
        location: 'Hearthside Yarn House · Oak Table',
        topic: 'Heel turns, visible darning, and pattern swaps',
        attendees: 14,
      },
      {
        id: 'mp-stitch-2',
        title: 'Natural Indigo Dye Show & Tell',
        ...makeDatePair(10),
        time: '6:00 PM – 8:00 PM',
        location: 'Hearthside Yarn House · Courtyard',
        topic: 'Bring finished linen or cotton pieces to share',
        attendees: 19,
      },
    ],
    announcements: [
      {
        id: 'ann-1',
        author: 'Marta Lindqvist',
        role: 'Club Host',
        dateLabel: '2 days ago',
        message:
          'We added a community yarn swap basket by the front window! Bring leftover skeins you will not use and take a fresh color home.',
      },
      {
        id: 'ann-2',
        author: 'Leila Mansour',
        role: 'Co-host',
        dateLabel: 'Last week',
        message:
          'Next Tuesday we are pairing our stitch session with short excerpts from Slow Stitch & Linen Motifs.',
      },
    ],
    sharedBookIds: ['book-stitch', 'book-craft-q14'],
    sharedProjects: [
      'Autumn Scrap Blanket (Community Granny Squares)',
      'Oakwood Library Bookmark Exchange',
    ],
  },
  {
    id: 'club-sketchbook-sunday',
    name: 'Oakwood Plein-Air & Sketchbook Club',
    category: 'Painting & Drawing',
    schedule: 'Saturdays · 10:00 AM – 12:00 PM',
    memberCount: 44,
    nextMeetup: 'Sat · 10:00 AM at Central Oakwood Patio',
    location: 'Willow Atelier & Oakwood Gardens',
    description:
      'A no-critique-pressure sketchbook gathering for watercolorists, ink sketchers, and pencil diarists.',
    coverGradient: 'var(--area-gradient-amber-soft)',
    membersPreview: ['Hannah O.', 'Clara L.', 'Devon P.', 'Mei C.', 'Tariq H.'],
    meetups: [
      {
        id: 'mp-sketch-1',
        title: 'Arched Windows & Morning Shadows',
        ...makeDatePair(5),
        time: '10:00 AM – 12:00 PM',
        location: 'Central Oakwood Library · South Terrace',
        topic: '15-minute gesture ink studies followed by watercolor wash',
        attendees: 18,
      },
      {
        id: 'mp-sketch-2',
        title: 'Botanical Herbarium Pages',
        ...makeDatePair(12),
        time: '10:00 AM – 12:00 PM',
        location: 'Willow Atelier',
        topic: 'Drawing dried seed pods & pressed ferns',
        attendees: 15,
      },
    ],
    announcements: [
      {
        id: 'ann-3',
        author: 'Hannah Okafor',
        role: 'Club Host',
        dateLabel: 'Yesterday',
        message:
          'If it drizzles on Saturday morning, we will move inside the arched window bay with hot cider and ceramic water jars.',
      },
    ],
    sharedBookIds: ['book-watercolor', 'book-botanical'],
    sharedProjects: [
      'Neighborhood Trees Illustrated Zine',
      'Four Seasons Window Study',
    ],
  },
  {
    id: 'club-ink-paper',
    name: 'Ink, Nib & Commonplace Society',
    category: 'Calligraphy & Journaling',
    schedule: '1st & 3rd Thursdays · 6:30 PM',
    memberCount: 27,
    nextMeetup: 'Thu · 6:30 PM at Marigold Loft',
    location: 'Marigold Paper & Pigment Loft',
    description:
      'For fountain pen enthusiasts, wax seal collectors, and notebook keepers who love quiet lettering and paper testing.',
    coverGradient: 'var(--area-gradient-brown)',
    membersPreview: ['Kenji S.', 'Clara V.', 'Arthur B.', 'Nadia F.'],
    meetups: [
      {
        id: 'mp-ink-1',
        title: 'Fountain Pen Ink Tasting & Swatch Cards',
        ...makeDatePair(6),
        time: '6:30 PM – 8:00 PM',
        location: 'Marigold Loft · Long Maple Table',
        topic: 'Test 24 sepia, moss, and slate inks on Tomoe River paper',
        attendees: 12,
      },
    ],
    announcements: [
      {
        id: 'ann-4',
        author: 'Kenji Sato',
        role: 'Club Host',
        dateLabel: '3 days ago',
        message:
          'Remember to bring empty 2ml sample vials if you want to swap your favorite autumn ink blends.',
      },
    ],
    sharedBookIds: ['book-craft-q14', 'book-architecture'],
    sharedProjects: ['Shared Oakwood Ink Swatch Binder'],
  },
  {
    id: 'club-tabletop-guild',
    name: 'Lantern Square Tabletop Guild',
    category: 'Board Games',
    schedule: 'Fridays · 6:00 PM – 9:30 PM',
    memberCount: 52,
    nextMeetup: 'Fri · 6:00 PM at Oakwood Hearth Room',
    location: 'Central Oakwood Library · Hearth Room',
    description:
      'Friendly weekly game nights focused on cozy strategy, cooperative adventures, and zero gatekeeping.',
    coverGradient: 'var(--area-gradient-blue)',
    membersPreview: ['Samir P.', 'Jonas W.', 'Priya N.', 'Eli M.'],
    meetups: [
      {
        id: 'mp-board-1',
        title: 'Cooperative Mystery & Meadow Night',
        ...makeDatePair(4),
        time: '6:00 PM – 9:30 PM',
        location: 'Oakwood Hearth Room',
        topic: 'Featured tables: Meadow, Sherlock Holmes Consulting Detective, Parks',
        attendees: 22,
      },
    ],
    announcements: [
      {
        id: 'ann-5',
        author: 'Samir Patel',
        role: 'Tabletop Host',
        dateLabel: '4 days ago',
        message:
          'New arrivals on the lending shelf: Forest Shuffle and Harmonies! Come try them out this Friday.',
      },
    ],
    sharedBookIds: ['book-cosmos'],
    sharedProjects: ['Wooden Token Organizers Build Day'],
  },
  {
    id: 'club-quiet-pages-writers',
    name: 'Quiet Pages Writers’ Room',
    category: 'Writing',
    schedule: 'Wednesdays · 7:00 PM – 8:30 PM',
    memberCount: 31,
    nextMeetup: 'Wed · 7:00 PM · Hybrid (Riverside + Online)',
    location: 'Riverside Mezzanine / Online',
    description:
      '45 minutes of silent timed drafting together followed by warm tea and optional constructive story circles.',
    coverGradient: 'var(--area-gradient-cream)',
    membersPreview: ['Tomasz K.', 'Maren S.', 'Clara V.', 'Owen D.'],
    meetups: [
      {
        id: 'mp-write-1',
        title: 'Silent Sprint & Character Voice',
        ...makeDatePair(1),
        time: '7:00 PM – 8:30 PM',
        location: 'Riverside Mezzanine + Online Stream',
        topic: 'Writing places from memory & sensory anchors',
        attendees: 16,
      },
    ],
    announcements: [
      {
        id: 'ann-6',
        author: 'Tomasz Kowalski',
        role: 'Moderator',
        dateLabel: '5 days ago',
        message:
          'Submissions for our winter neighborhood chapbook close at the end of next month. Up to 1,200 words per member.',
      },
    ],
    sharedBookIds: ['book-novelist', 'book-orchard'],
    sharedProjects: ['AREA Winter Neighborhood Anthology Vol. 3'],
  },
  {
    id: 'club-analog-darkroom',
    name: 'Old Town Camera & Zine Collective',
    category: 'Photography',
    schedule: 'Bi-weekly Sundays · 2:00 PM',
    memberCount: 23,
    nextMeetup: 'Sun · 2:00 PM at Old Town Archive',
    location: 'Old Town Heritage Archive',
    description:
      'Photo walks, contact sheet reviews, and saddle-stitched seasonal photo zines made by neighborhood photographers.',
    coverGradient: 'var(--area-gradient-sage)',
    membersPreview: ['Elena R.', 'Marcus T.', 'Yuki O.', 'Liam G.'],
    meetups: [
      {
        id: 'mp-photo-1',
        title: 'Contact Sheet Review & Zine Folding',
        ...makeDatePair(8),
        time: '2:00 PM – 4:00 PM',
        location: 'Old Town Heritage Archive',
        topic: 'Sequencing 12 frames into a one-sheet pocket zine',
        attendees: 11,
      },
    ],
    announcements: [
      {
        id: 'ann-7',
        author: 'Elena Rostova',
        role: 'Lead Curator',
        dateLabel: '1 week ago',
        message:
          'Our Risograph print test proofs came back warm and crisp — pick up a preview copy at the Archive desk.',
      },
    ],
    sharedBookIds: ['book-architecture'],
    sharedProjects: ['Lantern Square Dusk Series'],
  },
  {
    id: 'club-storytime-makers',
    name: 'Little Hands Saturday Makers',
    category: "Kids' Corner",
    schedule: 'Saturdays · 10:30 AM – 12:00 PM',
    memberCount: 29,
    nextMeetup: 'Sat · 10:30 AM at Cedar Lane Garden Room',
    location: 'Cedar Lane Community Study',
    description:
      'Storybook read-alouds paired with gentle paper crafts, clay creatures, and leaf rubbings for ages 6–12.',
    coverGradient: 'var(--area-gradient-amber-soft)',
    membersPreview: ['Clara L.', 'Ben & Maya', 'Priya & Leo', 'Samir'],
    meetups: [
      {
        id: 'mp-kids-1',
        title: 'Air-Dry Clay Woodland Friends',
        ...makeDatePair(5),
        time: '10:30 AM – 12:00 PM',
        location: 'Cedar Lane Garden Room',
        topic: 'Sculpting hedgehogs, owls, and tiny reading lamps',
        attendees: 13,
      },
    ],
    announcements: [
      {
        id: 'ann-8',
        author: 'Clara Lindholm',
        role: 'Club Host',
        dateLabel: '3 days ago',
        message:
          'All clay and tempera paints are washable and nut-free. Parents can enjoy coffee at the adjacent sunlit bench.',
      },
    ],
    sharedBookIds: ['book-botanical'],
    sharedProjects: ['Garden Room Paper Lantern Garland'],
  },
];

export const HOBBY_TABLE_TYPES = [
  {
    id: 'craft-table',
    name: 'Craft Table',
    studioName: 'Hearthside Yarn & Stitch House',
    address: '119 Orchard Street, Riverside',
    hourlyPrice: 11,
    maxSeats: 4,
    startHour: 10,
    endHour: 21,
    closedWeekdays: [],
    description:
      'Solid oak surface with cutting mats, task lamps, power strips, and easy access to embroidery & yarn drawers.',
    highlights: ['Self-healing cutting mat', 'Warm task lamp', 'Tool caddy'],
  },
  {
    id: 'art-nook',
    name: 'Art Studio Nook',
    studioName: 'Willow Stitch & Watercolor Atelier',
    address: '52 Maple Court, Oakwood',
    hourlyPrice: 14,
    maxSeats: 2,
    startHour: 9,
    endHour: 20,
    closedWeekdays: [1],
    description:
      'North-facing arched window nook with tilted drafting table, ceramic wash jars, and drying rack space.',
    highlights: ['North window daylight', 'Tilted easel', 'Sink access'],
  },
  {
    id: 'game-table',
    name: 'Game Table',
    studioName: 'Central Oakwood Library · Hearth Room',
    address: '214 Elmwood Ave, Oakwood',
    hourlyPrice: 9,
    maxSeats: 6,
    startHour: 9,
    endHour: 21,
    closedWeekdays: [],
    description:
      'Felt-lined walnut gaming table stocked with wooden dice trays, card holders, and our lending board game wall.',
    highlights: ['Felt playing surface', 'Lending game access', 'Up to 6 players'],
  },
  {
    id: 'group-table',
    name: 'Group Table',
    studioName: 'Marigold Paper & Pigment Loft',
    address: '74 Linden Blvd, Northside',
    hourlyPrice: 16,
    maxSeats: 8,
    startHour: 10,
    endHour: 20,
    closedWeekdays: [0],
    description:
      'Generous 8-seat maple worktable ideal for zine collectives, book clubs, study-craft meetups, or family projects.',
    highlights: ['Seats up to 8', 'Bookbinding press access', 'Skylight loft'],
  },
];

export const TABLE_ADDONS = [
  {
    id: 'supply-kit',
    label: 'Starter Supply Kit',
    description: 'Brushes, linen scraps, archival pens & paper pad',
    price: 8,
  },
  {
    id: 'coffee-tea',
    label: 'Pot of Herbal Tea & Biscuits',
    description: 'Freshly brewed chamomile or mint pot with oat cookies',
    price: 5,
  },
];

/** @type {Supply[]} */
export const HOBBY_SUPPLIES = [
  {
    id: 'sup-watercolor-tin',
    name: 'Pocket Botanical Watercolor Tin (12 Half-Pans)',
    category: 'Painting & Drawing',
    price: 26,
    badge: 'Studio favorite',
    summary: 'Earth ochre, sage, burnt umber, and cobalt pans with a brass water brush.',
    coverGradient: 'var(--area-gradient-sage)',
  },
  {
    id: 'sup-linen-embroidery',
    name: 'Linen & Wildflower Embroidery Kit',
    category: 'Crafts',
    price: 19,
    badge: 'Beginner friendly',
    summary: '6-inch beech hoop, pre-stamped natural linen, needles, and 8 floss skeins.',
    coverGradient: 'var(--area-gradient-amber-soft)',
  },
  {
    id: 'sup-bamboo-crochet',
    name: 'Bamboo Crochet Hook Roll & Cotton Skeins',
    category: 'Knitting & Crochet',
    price: 24,
    badge: 'New arrival',
    summary: 'Three smooth bamboo hooks (3.5–5mm) rolled in canvas with organic cream yarn.',
    coverGradient: 'var(--area-gradient-brown)',
  },
  {
    id: 'sup-walnut-ink',
    name: 'Walnut Crystal Ink & Brass Nib Set',
    category: 'Calligraphy & Journaling',
    price: 22,
    badge: 'Staff pick',
    summary: '30ml glass inkwell, turned walnut nib holder, two flexible nibs, and swatch cards.',
    coverGradient: 'var(--area-gradient-cream)',
  },
  {
    id: 'sup-sketchbook-duo',
    name: 'Lay-Flat Cotton Sketchbook Duo',
    category: 'Painting & Drawing',
    price: 17,
    badge: '2-pack',
    summary: 'Hand-sewn A5 notebooks with 250gsm cold-pressed pages for ink and wash.',
    coverGradient: 'var(--area-gradient-blue)',
  },
  {
    id: 'sup-stamp-kit',
    name: 'Carve-Your-Own Bookplate Stamp Kit',
    category: 'Crafts',
    price: 21,
    badge: 'Gift ready',
    summary: 'Soft carving blocks, linocut gouge, sepia ink pad, and 20 archival bookplates.',
    coverGradient: 'var(--area-gradient-sage)',
  },
];

/** @type {ShowcaseProject[]} */
export const SHOWCASE_ITEMS = [
  {
    id: 'sc-01',
    title: 'Pressed Oak Leaves in Mineral Wash',
    hobbyTag: 'Painting & Drawing',
    author: 'Clara Vance',
    description: 'Painted during Saturday Plein-Air morning on 300gsm cold-pressed cotton.',
    coverGradient: 'linear-gradient(155deg, #526B40 0%, #A8BF8D 55%, #DCE7CE 100%)',
    likes: 34,
    aspect: 'tall',
    status: 'Published',
    createdAt: '2026-11-24T10:15:00Z',
  },
  {
    id: 'sc-02',
    title: 'Sashiko Denim Elbow Mend',
    hobbyTag: 'Crafts',
    author: 'Leila Mansour',
    description: 'Cross-hatch indigo linen patch stitched over a favorite corduroy reading jacket.',
    coverGradient: 'linear-gradient(145deg, #3B2418 0%, #795640 52%, #D9B99A 100%)',
    likes: 41,
    aspect: 'medium',
    status: 'Published',
    createdAt: '2026-11-22T17:40:00Z',
  },
  {
    id: 'sc-03',
    title: 'Sunburst Granny Book Tote',
    hobbyTag: 'Knitting & Crochet',
    author: 'Marta Lindqvist',
    description: 'Twelve cotton squares joined with sage border — holds three hardcovers comfortably.',
    coverGradient: 'linear-gradient(150deg, #B86C17 0%, #E9A14B 55%, #F6D1A2 100%)',
    likes: 52,
    aspect: 'square',
    status: 'Published',
    createdAt: '2026-11-21T14:10:00Z',
  },
  {
    id: 'sc-04',
    title: 'Hemp-Leaf Stab-Bound Field Journal',
    hobbyTag: 'Calligraphy & Journaling',
    author: 'Kenji Sato',
    description: 'Waxed linen thread binding on mulberry deckle paper with brass corner protectors.',
    coverGradient: 'linear-gradient(160deg, #5A3E2B 0%, #A17A5C 55%, #E9DCCB 100%)',
    likes: 29,
    aspect: 'tall',
    status: 'Published',
    createdAt: '2026-11-20T09:20:00Z',
  },
  {
    id: 'sc-05',
    title: 'Twilight Over Canal Walk (35mm)',
    hobbyTag: 'Photography',
    author: 'Elena Rostova',
    description: 'Shot on Portra 400 outside the Riverside Mezzanine right as the reading lamps clicked on.',
    coverGradient: 'linear-gradient(145deg, #22548A 0%, #6BADEB 58%, #E3F3FF 100%)',
    likes: 47,
    aspect: 'medium',
    status: 'Published',
    createdAt: '2026-11-18T19:00:00Z',
  },
  {
    id: 'sc-06',
    title: 'Walnut Wooden Dice Tray',
    hobbyTag: 'Board Games',
    author: 'Samir Patel',
    description: 'Lined with olive wool felt for quiet Friday tabletop sessions.',
    coverGradient: 'linear-gradient(145deg, #526B40 0%, #795640 60%, #D9B99A 100%)',
    likes: 23,
    aspect: 'square',
    status: 'Published',
    createdAt: '2026-11-16T15:30:00Z',
  },
  {
    id: 'sc-07',
    title: 'Oakwood Winter Chapbook Layout',
    hobbyTag: 'Writing',
    author: 'Tomasz Kowalski',
    description: 'Hand-typeset poem spread drafted during Wednesday Quiet Pages sprints.',
    coverGradient: 'linear-gradient(155deg, #DCCBB5 0%, #E9DCCB 50%, #FCF9F4 100%)',
    likes: 19,
    aspect: 'medium',
    status: 'Published',
    createdAt: '2026-11-15T20:10:00Z',
  },
  {
    id: 'sc-08',
    title: 'Accordion Woodland Story Map',
    hobbyTag: "Kids' Corner",
    author: 'Maya (Age 9)',
    description: 'Stamped fern forest and tiny paper owl pockets tucked into each fold.',
    coverGradient: 'linear-gradient(150deg, #6F8F56 0%, #DCE7CE 65%, #F6D1A2 100%)',
    likes: 61,
    aspect: 'tall',
    status: 'Published',
    createdAt: '2026-11-14T11:45:00Z',
  },
  {
    id: 'sc-09',
    title: 'Bilingual Recipe & Idiom Cards',
    hobbyTag: 'Language Exchange',
    author: 'Amélie Laurent',
    description: 'Illustrated French-English illustrated flashcards for evening tea tables.',
    coverGradient: 'linear-gradient(145deg, #4D91DB 0%, #B6DCFF 60%, #FCF9F4 100%)',
    likes: 26,
    aspect: 'square',
    status: 'Published',
    createdAt: '2026-11-12T18:20:00Z',
  },
  {
    id: 'sc-10',
    title: 'Botanical Bookplate Linocut',
    hobbyTag: 'Crafts',
    author: 'Nora Klein',
    description: 'Hand-carved fern arch stamp printed in warm sepia ink on cotton stickers.',
    coverGradient: 'linear-gradient(160deg, #9B5B12 0%, #D5851F 55%, #F6D1A2 100%)',
    likes: 38,
    aspect: 'medium',
    status: 'Published',
    createdAt: '2026-11-10T16:05:00Z',
  },
  {
    id: 'sc-11',
    title: 'Moss & Terracotta Cable Scarf',
    hobbyTag: 'Knitting & Crochet',
    author: 'Owen Diaz',
    description: 'First cable-knit project finished after four Tuesday sessions by the hearth.',
    coverGradient: 'linear-gradient(150deg, #526B40 0%, #87A96B 60%, #F2E8DA 100%)',
    likes: 31,
    aspect: 'tall',
    status: 'Published',
    createdAt: '2026-11-08T13:20:00Z',
  },
  {
    id: 'sc-12',
    title: 'Cedar Lane Sunlit Bench Study',
    hobbyTag: 'Painting & Drawing',
    author: 'Mei Chen',
    description: 'Gouache and colored pencil sketch from the Northside garden window.',
    coverGradient: 'linear-gradient(155deg, #D5851F 0%, #F6D1A2 55%, #E3F3FF 100%)',
    likes: 27,
    aspect: 'square',
    status: 'Published',
    createdAt: '2026-11-05T12:00:00Z',
  },
  {
    id: 'sc-13',
    title: 'Pressed Lavender Stationery Folio',
    hobbyTag: 'Calligraphy & Journaling',
    author: 'Clara Vance',
    description: 'Tri-fold handmade envelope set awaiting curator showcase approval.',
    coverGradient: 'linear-gradient(145deg, #795640 0%, #D9B99A 55%, #F7F1E8 100%)',
    likes: 4,
    aspect: 'medium',
    status: 'Pending review',
    createdAt: '2026-12-01T15:00:00Z',
  },
];

export const BOOK_LOVERS_PICKS = [
  {
    hobby: 'Painting & Drawing',
    bookId: 'book-watercolor',
    pairingNote: 'Pairs with Botanical Watercolor & Pressed Leaves',
    workshopId: 'ws-botanical-watercolor',
  },
  {
    hobby: 'Knitting & Crochet & Crafts',
    bookId: 'book-stitch',
    pairingNote: 'Pairs with Visible Mending & Linen Embroidery',
    workshopId: 'ws-slow-stitch-mend',
  },
  {
    hobby: 'Calligraphy & Bookbinding',
    bookId: 'book-craft-q14',
    pairingNote: 'Pairs with Japanese Stab-Bound Sketchbook Workshop',
    workshopId: 'ws-japanese-stab-binding',
  },
  {
    hobby: 'Writing & Salons',
    bookId: 'book-novelist',
    pairingNote: 'Pairs with Writing Quiet Scenes: Evening Fiction Salon',
    workshopId: 'ws-epistolary-writing',
  },
];
