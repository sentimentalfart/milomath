export type ShopCategory = 'theme' | 'character' | 'fish' | 'powerup';

export interface ShopCatalogItem {
  id: string;
  category: ShopCategory;
  name: string;
  cost: number;
  description: string;
  previewPrimary: string;
  previewSecondary: string;
  badgeText?: string;
}

export const DEFAULT_OWNED_ITEMS = ['midnight_cobalt', 'milo_classic', 'fish_clown'];

export const SHOP_CATALOG: ShopCatalogItem[] = [
  // Unlockable Themes
  {
    id: 'midnight_cobalt',
    category: 'theme',
    name: 'Midnight Cobalt',
    cost: 0,
    description: 'Studio cobalt dark & crisp daylight workspace.',
    previewPrimary: '#2563EB',
    previewSecondary: '#38BDF8',
    badgeText: 'Default',
  },
  {
    id: 'neon_arcade',
    category: 'theme',
    name: 'Neon Cyber Grid',
    cost: 120,
    description: 'Electric cyan & magenta accents built for arcade champions.',
    previewPrimary: '#06B6D4',
    previewSecondary: '#EC4899',
    badgeText: 'Arcade',
  },
  {
    id: 'emerald_forest',
    category: 'theme',
    name: 'Emerald Quest',
    cost: 150,
    description: 'Vibrant emerald & deep pine quest styling.',
    previewPrimary: '#10B981',
    previewSecondary: '#34D399',
    badgeText: 'Quest',
  },
  {
    id: 'sunset_gold',
    category: 'theme',
    name: 'Solar Championship',
    cost: 200,
    description: 'Warm amber-gold highlights for daily streak leaders.',
    previewPrimary: '#F59E0B',
    previewSecondary: '#FB7185',
    badgeText: 'Champ',
  },
  {
    id: 'arctic_frost',
    category: 'theme',
    name: 'Glacier Peak',
    cost: 250,
    description: 'Alpine ice-blue glow matching Snow Rider 3D.',
    previewPrimary: '#0EA5E9',
    previewSecondary: '#E0F2FE',
    badgeText: 'Snow',
  },
  {
    id: 'royal_amethyst',
    category: 'theme',
    name: 'Royal Amethyst',
    cost: 300,
    description: 'Deep violet mastery accents with silver trim.',
    previewPrimary: '#8B5CF6',
    previewSecondary: '#C084FC',
    badgeText: 'Master',
  },

  // Unlockable Characters (Milo Skins & Frames)
  {
    id: 'milo_classic',
    category: 'character',
    name: 'Coach Milo',
    cost: 0,
    description: 'Your original red-fox math coach ready for every lesson.',
    previewPrimary: '#3B82F6',
    previewSecondary: '#1D4ED8',
    badgeText: '🦊 Coach',
  },
  {
    id: 'milo_astronaut',
    category: 'character',
    name: 'Astro Milo',
    cost: 180,
    description: 'Orbit-grade visor badge for deep space problem solving.',
    previewPrimary: '#38BDF8',
    previewSecondary: '#1E293B',
    badgeText: '🚀 Astro',
  },
  {
    id: 'milo_snow_pro',
    category: 'character',
    name: 'Alpine Racer Milo',
    cost: 220,
    description: 'Powder goggles & winter scarf frame for steep slopes.',
    previewPrimary: '#0EA5E9',
    previewSecondary: '#BAE6FD',
    badgeText: '⛷️ Alpine',
  },
  {
    id: 'milo_cyber',
    category: 'character',
    name: 'Cyber Fox Milo',
    cost: 240,
    description: 'Holographic neon border in multiplayer lobbies & leagues.',
    previewPrimary: '#EC4899',
    previewSecondary: '#06B6D4',
    badgeText: '⚡ Cyber',
  },
  {
    id: 'milo_wizard',
    category: 'character',
    name: 'Arcane Scholar Milo',
    cost: 300,
    description: 'Mystic star crest earned by persistent learners.',
    previewPrimary: '#8B5CF6',
    previewSecondary: '#F59E0B',
    badgeText: '✨ Scholar',
  },
  {
    id: 'milo_golden',
    category: 'character',
    name: 'Golden Legend Milo',
    cost: 500,
    description: 'Championship gold frame across leaderboards & arenas.',
    previewPrimary: '#F59E0B',
    previewSecondary: '#FDE047',
    badgeText: '👑 Legend',
  },

  // Unlockable Deep Reef Fish Skins
  {
    id: 'fish_clown',
    category: 'fish',
    name: 'Coral Clownfish',
    cost: 0,
    description: 'Vibrant orange-and-white reef diver built for Daily Dives.',
    previewPrimary: '#F97316',
    previewSecondary: '#FFFFFF',
    badgeText: 'Default',
  },
  {
    id: 'fish_puffer',
    category: 'fish',
    name: 'Neon Puffer',
    cost: 140,
    description: 'Spiky glowing turquoise pufferfish with party flair.',
    previewPrimary: '#06B6D4',
    previewSecondary: '#FDE047',
    badgeText: 'Party',
  },
  {
    id: 'fish_jelly',
    category: 'fish',
    name: 'Electric Jellyfish',
    cost: 180,
    description: 'Translucent magenta moon-jelly gliding through twilight depths.',
    previewPrimary: '#EC4899',
    previewSecondary: '#C084FC',
    badgeText: 'Glow',
  },
  {
    id: 'fish_angler',
    category: 'fish',
    name: 'Abyssal Angler',
    cost: 220,
    description: 'Bioluminescent lantern diver made for the deep trench.',
    previewPrimary: '#1E3A8A',
    previewSecondary: '#38BDF8',
    badgeText: 'Deep',
  },
  {
    id: 'fish_orca',
    category: 'fish',
    name: 'Glacier Orca',
    cost: 280,
    description: 'Sleek ocean sprinter from northern waters.',
    previewPrimary: '#0F172A',
    previewSecondary: '#E0F2FE',
    badgeText: 'Speed',
  },
  {
    id: 'fish_dragon',
    category: 'fish',
    name: 'Bioluminescent Sea Dragon',
    cost: 420,
    description: 'Mythic emerald-gold reef guardian of Puffer Party.',
    previewPrimary: '#10B981',
    previewSecondary: '#F59E0B',
    badgeText: 'Mythic',
  },

  // Powerups
  {
    id: 'streak_freeze',
    category: 'powerup',
    name: 'Streak Freeze Shield',
    cost: 100,
    description: 'Protects your daily streak if a busy day slips by (max 2 held).',
    previewPrimary: '#38BDF8',
    previewSecondary: '#0284C7',
    badgeText: '❄️ Max 2',
  },
];

export function getShopItem(id: string): ShopCatalogItem | undefined {
  return SHOP_CATALOG.find((i) => i.id === id);
}
