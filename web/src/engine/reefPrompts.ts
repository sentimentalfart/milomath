export interface ReefPromptCategory {
  id: string;
  title: string;
  hintLabel: string;
  // Answers sorted/grouped by rarity tiers (common -> uncommon -> rare -> abyssal)
  common: string[];
  uncommon: string[];
  rare: string[];
  abyssal: string[];
}

export function normalizeReefAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, ' ');
}

function singularize(word: string): string {
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && word.length > 3) return word.slice(0, -1);
  return word;
}

export const REEF_CATEGORIES: ReefPromptCategory[] = [
  {
    id: 'planets_space',
    title: 'Name a Planet, Dwarf Planet, or Major Moon',
    hintLabel: 'Solar system bodies big and icy',
    common: ['earth', 'mars', 'jupiter', 'saturn', 'venus', 'mercury', 'neptune', 'uranus', 'moon'],
    uncommon: ['pluto', 'europa', 'titan', 'io', 'ganymede', 'callisto', 'phobos', 'deimos'],
    rare: ['triton', 'enceladus', 'ceres', 'eris', 'haumea', 'makemake', 'charon', 'mimas'],
    abyssal: ['oberon', 'miranda', 'iapetus', 'rhea', 'tethys', 'dione', 'sedna', 'gonggong'],
  },
  {
    id: 'us_states',
    title: 'Name a U.S. State',
    hintLabel: 'All 50 states — rarer ones go deeper!',
    common: [
      'california',
      'texas',
      'florida',
      'new york',
      'georgia',
      'illinois',
      'ohio',
      'pennsylvania',
      'michigan',
    ],
    uncommon: [
      'colorado',
      'arizona',
      'oregon',
      'virginia',
      'tennessee',
      'alabama',
      'alaska',
      'hawaii',
      'washington',
      'nevada',
      'utah',
    ],
    rare: [
      'vermont',
      'maine',
      'montana',
      'idaho',
      'wyoming',
      'delaware',
      'rhode island',
      'nebraska',
      'kansas',
      'iowa',
      'arkansas',
    ],
    abyssal: [
      'north dakota',
      'south dakota',
      'new hampshire',
      'connecticut',
      'massachusetts',
      'mississippi',
      'west virginia',
    ],
  },
  {
    id: 'elements',
    title: 'Name an Element on the Periodic Table',
    hintLabel: 'From Hydrogen to rare Lanthanides',
    common: [
      'oxygen',
      'hydrogen',
      'gold',
      'silver',
      'iron',
      'carbon',
      'helium',
      'copper',
      'neon',
      'sodium',
      'nitrogen',
    ],
    uncommon: [
      'calcium',
      'potassium',
      'aluminum',
      'zinc',
      'nickel',
      'titanium',
      'mercury',
      'lead',
      'uranium',
      'chlorine',
      'silicon',
    ],
    rare: [
      'cobalt',
      'argon',
      'krypton',
      'xenon',
      'tungsten',
      'platinum',
      'boron',
      'lithium',
      'magnesium',
      'phosphorus',
    ],
    abyssal: [
      'bismuth',
      'gallium',
      'iridium',
      'osmium',
      'yttrium',
      'niobium',
      'strontium',
      'selenium',
      'vanadium',
      'zirconium',
    ],
  },
  {
    id: 'ocean_life',
    title: 'Name a Sea Creature',
    hintLabel: 'From dolphins to deep-sea giants',
    common: [
      'shark',
      'dolphin',
      'whale',
      'octopus',
      'crab',
      'turtle',
      'jellyfish',
      'starfish',
      'clownfish',
      'salmon',
      'tuna',
    ],
    uncommon: [
      'stingray',
      'seahorse',
      'lobster',
      'squid',
      'eel',
      'orca',
      'manatee',
      'walrus',
      'seal',
      'barracuda',
      'swordfish',
    ],
    rare: [
      'narwhal',
      'beluga',
      'manta ray',
      'nautilus',
      'cuttlefish',
      'anglerfish',
      'axolotl',
      'urchin',
      'moray',
    ],
    abyssal: [
      'coelacanth',
      'oarfish',
      'vampire squid',
      'sea dragon',
      'blobfish',
      'krill',
      'isopod',
      'chimaera',
    ],
  },
  {
    id: 'math_terms',
    title: 'Name a Math or Geometry Word',
    hintLabel: 'Shapes, operations, and algebra terms',
    common: [
      'triangle',
      'circle',
      'square',
      'fraction',
      'angle',
      'algebra',
      'equation',
      'ratio',
      'percent',
      'decimal',
      'addition',
    ],
    uncommon: [
      'polygon',
      'rhombus',
      'trapezoid',
      'pentagon',
      'hexagon',
      'exponent',
      'variable',
      'integer',
      'median',
      'slope',
    ],
    rare: [
      'hypotenuse',
      'coefficient',
      'binomial',
      'quadrant',
      'perimeter',
      'circumference',
      'isometry',
      'tangent',
      'vertex',
    ],
    abyssal: [
      'dodecahedron',
      'icosahedron',
      'asymptote',
      'discriminant',
      'polyhedron',
      'tessellation',
      'apothegm',
      'secant',
    ],
  },
  {
    id: 'countries',
    title: 'Name a Country in the World',
    hintLabel: 'Think beyond the biggest nations',
    common: [
      'usa',
      'united states',
      'canada',
      'mexico',
      'france',
      'japan',
      'china',
      'brazil',
      'italy',
      'spain',
      'germany',
      'india',
      'uk',
    ],
    uncommon: [
      'australia',
      'egypt',
      'greece',
      'korea',
      'south korea',
      'argentina',
      'thailand',
      'vietnam',
      'sweden',
      'norway',
      'poland',
    ],
    rare: [
      'iceland',
      'morocco',
      'croatia',
      'chile',
      'peru',
      'finland',
      'belgium',
      'portugal',
      'kenya',
      'nepal',
      'jordan',
    ],
    abyssal: [
      'bhutan',
      'andorra',
      'estonia',
      'slovenia',
      'uruguay',
      'madagascar',
      'fiji',
      'malta',
      'monaco',
      'liechtenstein',
      'palau',
    ],
  },
  {
    id: 'instruments',
    title: 'Name a Musical Instrument',
    hintLabel: 'Strings, brass, woodwinds & percussion',
    common: ['piano', 'guitar', 'drums', 'violin', 'flute', 'trumpet', 'saxophone', 'clarinet'],
    uncommon: ['cello', 'trombone', 'harp', 'tuba', 'banjo', 'ukulele', 'xylophone', 'tambourine'],
    rare: [
      'oboe',
      'bassoon',
      'viola',
      'mandolin',
      'accordion',
      'marimba',
      'french horn',
      'bagpipes',
    ],
    abyssal: [
      'harpsichord',
      'theremin',
      'dulcimer',
      'sitar',
      'didgeridoo',
      'glockenspiel',
      'ocarina',
      'balalaika',
    ],
  },
  {
    id: 'gems_minerals',
    title: 'Name a Gem, Rock, or Mineral',
    hintLabel: 'Precious stones and Earth science rocks',
    common: ['diamond', 'ruby', 'emerald', 'sapphire', 'gold', 'quartz', 'granite', 'marble'],
    uncommon: [
      'amethyst',
      'topaz',
      'opal',
      'pearl',
      'jade',
      'obsidian',
      'basalt',
      'limestone',
      'sandstone',
    ],
    rare: ['garnet', 'turquoise', 'onyx', 'peridot', 'slate', 'pumice', 'shale', 'aquamarine'],
    abyssal: [
      'lapis lazuli',
      'alexandrite',
      'feldspar',
      'malachite',
      'calcite',
      'gypsum',
      'pyrite',
      'tanzanite',
    ],
  },
  {
    id: 'fruits',
    title: 'Name a Fruit',
    hintLabel: 'From backyard berries to tropical picks',
    common: [
      'apple',
      'banana',
      'orange',
      'strawberry',
      'grape',
      'watermelon',
      'blueberry',
      'mango',
      'pineapple',
      'peach',
    ],
    uncommon: [
      'kiwi',
      'plum',
      'cherry',
      'pear',
      'lemon',
      'lime',
      'coconut',
      'raspberry',
      'blackberry',
      'cantaloupe',
    ],
    rare: [
      'papaya',
      'pomegranate',
      'apricot',
      'fig',
      'guava',
      'nectarine',
      'grapefruit',
      'cranberry',
    ],
    abyssal: [
      'dragonfruit',
      'starfruit',
      'lychee',
      'persimmon',
      'kumquat',
      'durian',
      'passionfruit',
      'boysenberry',
    ],
  },
  {
    id: 'olympic_sports',
    title: 'Name an Olympic Sport or Event',
    hintLabel: 'Summer & Winter games sports',
    common: [
      'swimming',
      'basketball',
      'soccer',
      'track',
      'gymnastics',
      'tennis',
      'volleyball',
      'running',
    ],
    uncommon: [
      'archery',
      'fencing',
      'rowing',
      'diving',
      'skiing',
      'snowboarding',
      'cycling',
      'wrestling',
      'boxing',
    ],
    rare: [
      'badminton',
      'taekwondo',
      'judo',
      'curling',
      'bobsled',
      'triathlon',
      'kayaking',
      'handball',
    ],
    abyssal: [
      'biathlon',
      'pentathlon',
      'steeplechase',
      'luge',
      'skeleton',
      'dressage',
      'synchronized swimming',
      'water polo',
    ],
  },
  {
    id: 'weather',
    title: 'Name a Weather Event or Cloud Type',
    hintLabel: 'Atmosphere, storms & clouds',
    common: [
      'rain',
      'snow',
      'thunderstorm',
      'tornado',
      'hurricane',
      'lightning',
      'hail',
      'fog',
      'wind',
    ],
    uncommon: ['blizzard', 'drought', 'rainbow', 'sleet', 'monsoon', 'cyclone', 'frost', 'dew'],
    rare: ['cumulus', 'stratus', 'cirrus', 'typhoon', 'squall', 'heatwave', 'microburst'],
    abyssal: ['cumulonimbus', 'haboob', 'derecho', 'graupel', 'virga', 'waterspout', 'petrichor'],
  },
  {
    id: 'birds',
    title: 'Name a Bird Species',
    hintLabel: 'Feathered flyers & flightless birds',
    common: [
      'eagle',
      'owl',
      'hawk',
      'robin',
      'crow',
      'penguin',
      'duck',
      'flamingo',
      'parrot',
      'pigeon',
    ],
    uncommon: [
      'falcon',
      'sparrow',
      'bluejay',
      'cardinal',
      'pelican',
      'seagull',
      'ostrich',
      'peacock',
      'swan',
      'toucan',
    ],
    rare: [
      'hummingbird',
      'woodpecker',
      'heron',
      'kingfisher',
      'albatross',
      'puffin',
      'stork',
      'kiwi',
    ],
    abyssal: [
      'cassowary',
      'shoebill',
      'kestrel',
      'macaw',
      'osprey',
      'cockatoo',
      'quail',
      'peregrine',
    ],
  },
];

export interface ReefEvaluation {
  valid: boolean;
  tier: 'common' | 'uncommon' | 'rare' | 'abyssal' | 'invalid';
  depthMeters: number;
  meterGain: number;
  label: string;
}

export function evaluateReefAnswer(cat: ReefPromptCategory, rawInput: string): ReefEvaluation {
  const norm = normalizeReefAnswer(rawInput);
  if (!norm) {
    return { valid: false, tier: 'invalid', depthMeters: 0, meterGain: 0, label: 'Empty' };
  }
  const alt = singularize(norm);
  const matchesList = (list: string[]) =>
    list.some((item) => {
      const nItem = normalizeReefAnswer(item);
      return nItem === norm || nItem === alt || singularize(nItem) === alt;
    });

  if (matchesList(cat.abyssal)) {
    return {
      valid: true,
      tier: 'abyssal',
      depthMeters: 2200,
      meterGain: 55,
      label: 'ABYSSAL RARE!! +2,200m',
    };
  }
  if (matchesList(cat.rare)) {
    return {
      valid: true,
      tier: 'rare',
      depthMeters: 1350,
      meterGain: 40,
      label: 'RARE FIND! +1,350m',
    };
  }
  if (matchesList(cat.uncommon)) {
    return {
      valid: true,
      tier: 'uncommon',
      depthMeters: 750,
      meterGain: 25,
      label: 'UNCOMMON +750m',
    };
  }
  if (matchesList(cat.common)) {
    return {
      valid: true,
      tier: 'common',
      depthMeters: 350,
      meterGain: 15,
      label: 'COMMON +350m',
    };
  }
  return {
    valid: false,
    tier: 'invalid',
    depthMeters: 0,
    meterGain: 0,
    label: 'Not recognized in Reef Dictionary',
  };
}

export interface DiveRoundItem {
  roundNumber: number;
  kind: 'trivia' | 'math';
  category?: ReefPromptCategory;
}

export function buildDiveSchedule(seedEpochDay: number, includeSeedOffset = 0): DiveRoundItem[] {
  const n = REEF_CATEGORIES.length;
  const pickCat = (step: number) =>
    REEF_CATEGORIES[Math.abs(seedEpochDay * 7 + step * 5 + includeSeedOffset * 3) % n];
  return [
    { roundNumber: 1, kind: 'trivia', category: pickCat(0) },
    { roundNumber: 2, kind: 'trivia', category: pickCat(1) },
    { roundNumber: 3, kind: 'math' },
    { roundNumber: 4, kind: 'trivia', category: pickCat(2) },
    { roundNumber: 5, kind: 'trivia', category: pickCat(3) },
    { roundNumber: 6, kind: 'math' },
    { roundNumber: 7, kind: 'trivia', category: pickCat(4) },
  ];
}
