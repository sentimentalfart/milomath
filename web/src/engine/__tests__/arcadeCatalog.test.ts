import { describe, expect, it } from 'vitest';
import { ARCADE_CATALOG, TOTAL_ARCADE_GAMES, getCatalogEntry } from '../arcadeCatalog';

describe('arcadeCatalog', () => {
  it('contains at least 116 total playable games with valid unique slugs and iframe paths', () => {
    expect(TOTAL_ARCADE_GAMES).toBeGreaterThanOrEqual(116);
    expect(ARCADE_CATALOG.length).toBeGreaterThanOrEqual(114);

    const seenIds = new Set<string>();
    const seenSrc = new Set<string>();

    for (const game of ARCADE_CATALOG) {
      expect(game.id).toMatch(/^[a-z0-9_]{2,40}$/);
      expect(seenIds.has(game.id)).toBe(false);
      seenIds.add(game.id);

      expect(game.iframeSrc.startsWith('./games/')).toBe(true);
      expect(seenSrc.has(game.iframeSrc)).toBe(false);
      seenSrc.add(game.iframeSrc);

      expect(getCatalogEntry(game.id)?.title).toBe(game.title);
    }
  });
});
