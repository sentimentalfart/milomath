export const DEFAULT_EQUIPPED = {
  themeId: 'midnight_cobalt',
  characterId: 'milo_classic',
  sledId: 'sled_classic',
};

export const SHOP_ITEMS = [
  // Themes
  {
    id: 'midnight_cobalt',
    category: 'theme',
    name: 'Midnight Cobalt',
    cost: 0,
    description: 'Clean studio cobalt dark & crisp daylight mode.',
  },
  {
    id: 'neon_arcade',
    category: 'theme',
    name: 'Neon Cyber Grid',
    cost: 120,
    description: 'Electric cyan & magenta accents inspired by late-night arcade cabinets.',
  },
  {
    id: 'emerald_forest',
    category: 'theme',
    name: 'Emerald Quest',
    cost: 150,
    description: 'Vibrant Duolingo-style emerald & deep pine palette.',
  },
  {
    id: 'sunset_gold',
    category: 'theme',
    name: 'Solar Championship',
    cost: 200,
    description: 'Warm amber-gold highlights for streak champions.',
  },
  {
    id: 'arctic_frost',
    category: 'theme',
    name: 'Glacier Peak',
    cost: 250,
    description: 'Icy glacier blue trim built for Snow Rider 3D runs.',
  },
  {
    id: 'royal_amethyst',
    category: 'theme',
    name: 'Royal Amethyst',
    cost: 300,
    description: 'Deep violet mastery accents with silver trim.',
  },

  // Characters
  {
    id: 'milo_classic',
    category: 'character',
    name: 'Coach Milo',
    cost: 0,
    description: 'Your original red-fox math coach ready for every lesson.',
  },
  {
    id: 'milo_astronaut',
    category: 'character',
    name: 'Astro Milo',
    cost: 180,
    description: 'Orbit-grade visor badge for deep space problem solving.',
  },
  {
    id: 'milo_snow_pro',
    category: 'character',
    name: 'Alpine Racer Milo',
    cost: 220,
    description: 'Powder goggles & winter scarf frame for steep slopes.',
  },
  {
    id: 'milo_cyber',
    category: 'character',
    name: 'Cyber Fox Milo',
    cost: 240,
    description: 'Holographic neon border in multiplayer lobbies & leagues.',
  },
  {
    id: 'milo_wizard',
    category: 'character',
    name: 'Arcane Scholar Milo',
    cost: 300,
    description: 'Mystic star crest earned by persistent learners.',
  },
  {
    id: 'milo_golden',
    category: 'character',
    name: 'Golden Legend Milo',
    cost: 500,
    description: 'Pure championship gold frame across leaderboards & arenas.',
  },

  // Sleds (Snow Rider 3D)
  {
    id: 'sled_classic',
    category: 'sled',
    name: 'Timber Racer',
    cost: 0,
    description: 'Sturdy crimson & pine wooden slope sled.',
  },
  {
    id: 'sled_turbo_blue',
    category: 'sled',
    name: 'Cobalt Jet Sled',
    cost: 150,
    description: 'Aerodynamic racing blue rails with frost runners.',
  },
  {
    id: 'sled_candy_cane',
    category: 'sled',
    name: 'Peppermint Express',
    cost: 200,
    description: 'Festive red-and-white striped winter coaster.',
  },
  {
    id: 'sled_aurora',
    category: 'sled',
    name: 'Northern Lights Cruiser',
    cost: 320,
    description: 'Glowing teal and violet shimmer built for high speeds.',
  },
  {
    id: 'sled_golden_rocket',
    category: 'sled',
    name: 'Golden Rocket Sled',
    cost: 450,
    description: 'Championship gold chassis with twin alpine boosters.',
  },

  // Powerups
  {
    id: 'streak_freeze',
    category: 'powerup',
    name: 'Streak Freeze Shield',
    cost: 100,
    description: 'Protects your daily streak if a busy day slips by (max 2 held).',
  },
];

export const SHOP_ITEM_MAP = new Map(SHOP_ITEMS.map((item) => [item.id, item]));
