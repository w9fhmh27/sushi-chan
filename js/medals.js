import { TILE_TYPES, getTileType } from './tiles.js';

// Daily Medal System (每日限定寿司勋章簿)
// Every calendar day has a deterministic unique Sushi Medal!
// Tier 1 ('silver'): cleared Stage 1 today (今日打卡银章)
// Tier 2 ('gold'):   cleared Stage 2 today (今日通关金章)

export function formatDateKey(year, month1Based, day) {
  return `${year}-${String(month1Based).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getTodayParts() {
  const d = new Date();
  return {
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate(),
    key: formatDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate()),
  };
}

export function getDaysInMonth(year, month1Based) {
  return new Date(year, month1Based, 0).getDate();
}

/**
 * Deterministic daily sushi medal for any YYYY-MM-DD date
 */
export function getDailyMedalMeta(year, month1Based, day) {
  const key = formatDateKey(year, month1Based, day);
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 37 + key.charCodeAt(i)) >>> 0;
  }
  const tile = TILE_TYPES[hash % TILE_TYPES.length];
  return {
    key,
    year,
    month: month1Based,
    day,
    dateShort: `${month1Based}/${day}`,
    dateFull: `${month1Based}月${day}日`,
    tileId: tile.id,
    tile,
    title: `${month1Based}月${day}日 · ${tile.name}章`,
  };
}

/**
 * Computes consecutive daily medal streak ending today (or yesterday if not earned today yet)
 */
export function computeDailyStreak(dailyMedalsMap) {
  const d = new Date();
  const todayKey = formatDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate());
  if (!dailyMedalsMap[todayKey]) {
    d.setDate(d.getDate() - 1);
  }
  let streak = 0;
  while (true) {
    const k = formatDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate());
    if (dailyMedalsMap[k]) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Renders a circular daily medal stamp badge wrapping the day's sushi SVG
 */
export function buildDailyMedalHtml(meta, tier = null) {
  // tier: null (unearned) | 'silver' | 'gold'
  const cls = tier === 'gold' ? 'tier-gold' : (tier === 'silver' ? 'tier-silver' : 'tier-locked');
  const crown = tier === 'gold' ? '<span class="daily-medal-crown">👑</span>' : '';
  return `
    <div class="daily-medal-coin ${cls}">
      ${crown}
      <div class="daily-medal-art">${meta.tile.svg}</div>
    </div>
  `;
}

export function getMonthCollectionStats(dailyMedalsMap) {
  const { year, month } = getTodayParts();
  const daysTotal = getDaysInMonth(year, month);
  let earned = 0;
  let goldCount = 0;
  for (let day = 1; day <= daysTotal; day++) {
    const k = formatDateKey(year, month, day);
    const rec = dailyMedalsMap[k];
    if (rec) {
      earned++;
      if (rec.tier === 'gold') goldCount++;
    }
  }
  return {
    year,
    month,
    daysTotal,
    earned,
    goldCount,
    streak: computeDailyStreak(dailyMedalsMap),
  };
}

export function getTileSvgById(id) {
  return getTileType(id).svg;
}
