import { useState } from 'react';
import { Check, Fish, Gem, Palette, Shield, Sparkles, User } from 'lucide-react';
import { SHOP_CATALOG, type ShopCategory } from '../engine/shopCatalog';
import { CHARACTER_FRAMES, miloImgUrl } from '../components/MiloAvatar';
import { FishAvatarSvg } from '../components/games/DeepReefGame';
import type { UserProgressSnapshot } from '../types/models';

const CATEGORY_TABS: { id: ShopCategory; label: string; Icon: typeof Palette }[] = [
  { id: 'theme', label: 'Themes', Icon: Palette },
  { id: 'character', label: 'Characters', Icon: User },
  { id: 'fish', label: 'Fish Skins', Icon: Fish },
  { id: 'powerup', label: 'Power-Ups', Icon: Shield },
];

export function ShopPage({
  progress,
  isSignedIn,
  isDemoMode,
  onPurchaseItem,
  onEquipItem,
}: {
  progress: UserProgressSnapshot;
  isSignedIn: boolean;
  isDemoMode: boolean;
  onPurchaseItem: (itemId: string) => Promise<void>;
  onEquipItem: (category: 'theme' | 'character' | 'fish', itemId: string) => Promise<void>;
}) {
  const [category, setCategory] = useState<ShopCategory>('theme');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  const filtered = SHOP_CATALOG.filter((item) => item.category === category);

  const isEquipped = (itemId: string, cat: ShopCategory) => {
    if (cat === 'theme') return progress.equippedThemeId === itemId;
    if (cat === 'character') return progress.equippedCharacterId === itemId;
    if (cat === 'fish') return progress.equippedFishId === itemId;
    return false;
  };

  const handleBuy = async (itemId: string, name: string) => {
    setBusyId(itemId);
    setNotice(null);
    try {
      await onPurchaseItem(itemId);
      setNotice({ text: `Unlocked & equipped ${name}!`, ok: true });
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : 'Purchase failed.',
        ok: false,
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleEquip = async (cat: 'theme' | 'character' | 'fish', itemId: string, name: string) => {
    setBusyId(itemId);
    setNotice(null);
    try {
      await onEquipItem(cat, itemId);
      setNotice({ text: `Equipped ${name}!`, ok: true });
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : 'Could not equip item.',
        ok: false,
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Gem Vault Banner */}
      <div className="milo-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border-cyan-500/40 p-5 sm:p-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-cyan-400 uppercase">
            <Sparkles className="h-4 w-4" />
            MiloMath Gem Shop
          </div>
          <h1 className="text-xl font-extrabold sm:text-2xl">
            Unlock Themes, Characters &amp; Fish Skins
          </h1>
          <p className="text-xs text-[var(--milo-text-secondary)]">
            Earn Gems from lessons, Path treasure chests, and 5-question game revives!{' '}
            {isSignedIn && !isDemoMode
              ? 'Unlocks sync straight to your cloud account.'
              : 'Sign in to save unlocks across all your devices.'}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border-2 border-cyan-500/40 bg-cyan-500/15 px-4 py-2.5 shadow">
          <Gem className="h-5 w-5 text-cyan-400" />
          <span className="font-mono-math text-lg font-extrabold text-cyan-300">
            {progress.gems}
          </span>
          <span className="text-xs font-bold text-cyan-200">Gems</span>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_TABS.map(({ id, label, Icon }) => {
          const active = category === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setCategory(id);
                setNotice(null);
              }}
              className={`milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 px-4 py-2.5 text-xs font-extrabold ${
                active
                  ? 'border-[#1D4ED8] bg-[#2563EB] text-white'
                  : 'border-[var(--milo-border)] bg-[var(--milo-surface)] text-[var(--milo-text-secondary)] hover:border-[#38BDF8]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>

      {notice && (
        <div
          className={`rounded-2xl border px-4 py-2.5 text-xs font-extrabold ${
            notice.ok
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Items Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((item) => {
          const owned = item.cost === 0 || progress.ownedItems.includes(item.id);
          const equipped = isEquipped(item.id, item.category);
          const isFreezeMaxed = item.id === 'streak_freeze' && progress.streakFreezes >= 2;
          const canAfford = progress.gems >= item.cost;
          const frame = CHARACTER_FRAMES[item.id];

          return (
            <div
              key={item.id}
              className={`milo-card flex flex-col justify-between gap-4 rounded-3xl p-5 ${
                equipped ? 'border-emerald-400 ring-2 ring-emerald-500/30' : ''
              }`}
            >
              <div className="flex items-start gap-3.5">
                {item.category === 'character' ? (
                  <div className="relative shrink-0">
                    <img
                      src={miloImgUrl(item.id === 'milo_snow_pro' ? 'TRIP' : 'CELEBRATING')}
                      alt={item.name}
                      className={`h-14 w-14 rounded-2xl border-2 object-cover ${
                        frame?.borderClass || 'border-blue-400'
                      }`}
                    />
                    {frame?.badge && (
                      <span className="absolute -right-1.5 -bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-900 bg-slate-950 text-xs">
                        {frame.badge}
                      </span>
                    )}
                  </div>
                ) : item.category === 'fish' ? (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-500/40 bg-cyan-950/60">
                    <FishAvatarSvg fishId={item.id} size={44} />
                  </div>
                ) : (
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-white/20 shadow-inner"
                    style={{
                      background: `linear-gradient(135deg, ${item.previewPrimary}, ${item.previewSecondary})`,
                    }}
                  >
                    {item.category === 'powerup' ? (
                      <Shield className="h-6 w-6 text-white drop-shadow" />
                    ) : (
                      <Palette className="h-6 w-6 text-white drop-shadow" />
                    )}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-extrabold">{item.name}</h2>
                    {item.badgeText && (
                      <span className="rounded-full bg-[var(--milo-surface-elevated)] px-2 py-0.5 text-[10px] font-extrabold text-[#38BDF8]">
                        {item.badgeText}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--milo-text-secondary)]">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[var(--milo-border)] pt-3">
                {item.category === 'powerup' ? (
                  <span className="text-xs font-extrabold text-cyan-300">
                    Held: {progress.streakFreezes}/2 Shields
                  </span>
                ) : (
                  <span className="text-xs font-extrabold text-[var(--milo-text-muted)]">
                    {equipped ? 'Active Now' : owned ? 'Unlocked' : 'Locked'}
                  </span>
                )}

                {item.category === 'powerup' ? (
                  <button
                    type="button"
                    disabled={busyId === item.id || isFreezeMaxed || !canAfford}
                    onClick={() => handleBuy(item.id, item.name)}
                    className={`milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 px-4 py-2 text-xs font-extrabold text-white disabled:opacity-45 ${
                      isFreezeMaxed
                        ? 'border-slate-700 bg-slate-600'
                        : 'border-[#0284C7] bg-[#0EA5E9]'
                    }`}
                  >
                    <Gem className="h-3.5 w-3.5" />
                    {isFreezeMaxed ? 'Maxed (2/2)' : `Buy (${item.cost})`}
                  </button>
                ) : equipped ? (
                  <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-extrabold text-emerald-300">
                    <Check className="h-3.5 w-3.5" />
                    Equipped
                  </span>
                ) : owned ? (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() =>
                      handleEquip(
                        item.category as 'theme' | 'character' | 'fish',
                        item.id,
                        item.name
                      )
                    }
                    className="milo-tactile-btn rounded-xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2 text-xs font-extrabold text-white"
                  >
                    Equip
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === item.id || !canAfford}
                    onClick={() => handleBuy(item.id, item.name)}
                    className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 border-[#B45309] bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-45"
                  >
                    <Gem className="h-3.5 w-3.5" />
                    Unlock ({item.cost})
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
