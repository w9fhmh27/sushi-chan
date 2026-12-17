import { buildPersonalRanking } from './ranking.js';
import { TILE_TYPES, WILD_TYPE_ID, isWildType, getTileType } from './tiles.js';
import { sound } from './audio.js';
import {
  formatDateKey,
  getTodayParts,
  getDaysInMonth,
  getDailyMedalMeta,
  buildDailyMedalHtml,
  getMonthCollectionStats,
} from './medals.js';
import {
  BOARD_UNITS_W,
  BOARD_UNITS_H,
  getTodayShape,
  generateStage1,
  generateStage2,
} from './levelGen.js';

const DOCK_CAPACITY = 6;
const BELT_SPEED_NORMAL = 50; // px/sec smooth kaiten-zushi glide
const BELT_SPEED_HOVER = 16;  // gentle slow-down when pointer hovers over the belt
const SERVE_INTERVAL_SEC = 60; // Every 60s in Stage 2, adds +6 fresh sushi behind upper stack!
const GACHA_PLATES_NEEDED = 5; // Authentic Bikkura-Pon: every 5 empty plates -> 1 Gachapon capsule!
const CARD_PLATE_TYPE = 'card_plate';

const CUSTOMERS = [
  { avatar: '🐶', name: '柴犬上班族' },
  { avatar: '🐱', name: '招财猫婆婆' },
  { avatar: '🐼', name: '大胃王熊猫' },
  { avatar: '🦊', name: '狐狸小姐' },
  { avatar: '🐻', name: '小熊学生' },
  { avatar: '🐰', name: '兔兔甜品控' },
];

function isCardPlate(type) {
  return type === CARD_PLATE_TYPE;
}

// ================= CHINESE COPY (Dev Phase — Localize to JP Later) =================
const TEXT = {
  stage1Badge: '第1关',
  stage1Shape: '开店热身',
  stage2Badge: '第2关',
  praise: ['漂亮！', '绝了！', '好顺手！', '神操作！', '大将风范！'],
  toastNoWildSpace: '寿司盘已满，无法放入万能卡',
  toastNoUndo: '没有可撤回的寿司',
  toastNoBoard: '场上没有可洗的寿司了',
  toastAlreadyRecharged: '这张道具卡本局已经补给过了',
  toastRecharged: '🎋 抽到大吉！道具卡 +1！',
  toastRevived: '🔥 原地复活！已退回 3 盘到滚动带！',
  toastWildUsed: '✨ 万能寿司驾到！',
};

// ================= PERSISTENT STORAGE =================
const STORAGE_KEY = 'sushichan_match_save_v1';

function loadSave() {
  let parsed = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) parsed = JSON.parse(raw);
  } catch (_) {}

  const base = {
    profile: {
      name: '小寿司',
      avatar: '🍣',
    },
    stats: {
      highScore: 0,
      totalRuns: 0,
      totalMatches: 0,
      stage1Clears: 0,
      stage2Clears: 0,
      speedClears: 0,
      bestCombo: 0,
      revivesUsed: 0,
      omikujiUsed: 0,
    },
    dailyMedals: {}, // { '2026-12-17': { tier: 'silver'|'gold', earnedAt: ts } }
    unseenDaily: false,
  };

  if (!parsed) return base;
  return {
    ...base,
    ...parsed,
    profile: { ...base.profile, ...(parsed.profile || {}) },
    stats: { ...base.stats, ...(parsed.stats || {}) },
    dailyMedals: parsed.dailyMedals || {},
    unseenDaily: Boolean(parsed.unseenDaily),
  };
}

function writeSave() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch (_) {}
}

const save = loadSave();

// ================= GAME STATE =================
const state = {
  stage: 1,
  shape: getTodayShape(),
  runScore: 0,
  tiles: [],
  dock: [], // ordered array of tile IDs in the 6-slot tray
  matchingIds: new Set(),
  history: [], // undo stack: { tileId, from: 'board' | 'belt' }
  items: { undo: 1, shuffle: 1, wild: 1 },
  itemRecharged: { undo: false, shuffle: false, wild: false },
  reviveUsed: false,
  activeCardPlateId: null,
  stageMatches: 0,
  currentOrder: null, // { customer: { avatar, name }, items: [type1, type2, type3] }
  gachaPlates: 0,     // 0..4 plates collected toward next Gachapon capsule
  gachaReady: 0,      // unopened Gachapon capsules ready to crack open!
  ordersCompleted: 0,
  combo: 0,
  maxCombo: 0,
  lastMatchTime: 0,
  startTime: 0,
  gameOver: false,
  boardDomMap: new Map(),
  beltDomMap: new Map(), // tileId -> { el, pos }
  inFlightIds: new Set(),
  beltHovering: false,
  beltSlatsOffset: 0,
  beltRafId: null,
  beltLastTs: 0,
  plateSizePx: 68,
  serveTimerSec: SERVE_INTERVAL_SEC,
  serveWaveCount: 0,
  lastRenderedServeSec: SERVE_INTERVAL_SEC,
};

// ================= DOM REFERENCES =================
const $ = (id) => document.getElementById(id);

const els = {
  viewHome: $('view-home'),
  viewGame: $('view-game'),
  heroMascot: $('hero-mascot'),
  homeBestScore: $('home-best-score'),
  homePlayerRank: $('home-player-rank'),
  homeCollectionCount: $('home-collection-count'),
  homeCollectionNew: $('home-collection-new'),
  medalBanner: $('medal-banner'),
  medalBannerIcon: $('medal-banner-icon'),
  medalBannerTitle: $('medal-banner-title'),
  medalBannerRarity: $('medal-banner-rarity'),
  hudStageBadge: $('hud-stage-badge'),
  hudServePill: $('hud-serve-pill'),
  hudServeTimer: $('hud-serve-timer'),
  hudScore: $('hud-score'),
  hudRemain: $('hud-remain'),
  orderTicket: $('order-ticket'),
  customerAvatar: $('customer-avatar'),
  orderDishes: $('order-dishes'),
  btnGachaMachine: $('btn-gacha-machine'),
  gachaPips: $('gacha-pips'),
  gachaStatus: $('gacha-status'),
  gachaReadyBadge: $('gacha-ready-badge'),
  gachaBigCapsule: $('gacha-big-capsule'),
  board: $('board'),
  fxLayer: $('fx-layer'),
  conveyorTrack: $('conveyor-track'),
  conveyorSlats: $('conveyor-slats'),
  conveyorItems: $('conveyor-items'),
  dock: $('dock'),
  dockWrapper: document.querySelector('.dock-wrapper'),
  toast: $('toast'),
};

// ================= SAKURA AMBIENT BACKGROUND =================
function initSakuraPetals() {
  const container = $('sakura-bg');
  for (let i = 0; i < 16; i++) {
    const petal = document.createElement('div');
    petal.className = 'sakura-petal';
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDuration = `${8 + Math.random() * 8}s`;
    petal.style.animationDelay = `${-Math.random() * 14}s`;
    petal.style.transform = `scale(${0.7 + Math.random() * 0.7})`;
    container.appendChild(petal);
  }
}

// ================= TOAST & MODALS =================
let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2100);
}

function openModal(id) {
  $(id)?.classList.add('open');
}
function closeModal(id) {
  $(id)?.classList.remove('open');
}
function closeAllModals() {
  document.querySelectorAll('.modal-overlay.open').forEach(el => el.classList.remove('open'));
}

// ================= MEDAL BANNER QUEUE & CHECKER =================
const medalBannerQueue = [];
let medalBannerBusy = false;

function enqueueMedalBanner(icon, title, rarityLabel) {
  medalBannerQueue.push({ icon, title, rarityLabel });
  if (!medalBannerBusy) flushMedalBannerQueue();
}

function flushMedalBannerQueue() {
  if (medalBannerQueue.length === 0) {
    medalBannerBusy = false;
    return;
  }
  medalBannerBusy = true;
  const item = medalBannerQueue.shift();
  els.medalBannerIcon.textContent = item.icon;
  els.medalBannerTitle.textContent = item.title;
  els.medalBannerRarity.textContent = item.rarityLabel;
  els.medalBanner.classList.add('show');

  setTimeout(() => {
    els.medalBanner.classList.remove('show');
    setTimeout(() => flushMedalBannerQueue(), 340);
  }, 2400);
}

function awardTodayMedal(tier) {
  const { year, month, day, key } = getTodayParts();
  const existing = save.dailyMedals[key];
  const rankVal = (t) => (t === 'gold' ? 2 : (t === 'silver' ? 1 : 0));
  if (rankVal(tier) <= rankVal(existing?.tier)) return;

  save.dailyMedals[key] = { tier, earnedAt: Date.now() };
  save.unseenDaily = true;
  writeSave();
  updateHomeUI();

  const meta = getDailyMedalMeta(year, month, day);
  const label = tier === 'gold' ? '金章' : '银章';
  const icon = tier === 'gold' ? '👑' : '🏅';
  enqueueMedalBanner(icon, meta.title, label);
}

// ================= PERSONAL SCORE & RIVAL CHASE =================
function addRunScore(points) {
  state.runScore += points;
  if (state.runScore > (save.stats.highScore || 0)) {
    save.stats.highScore = state.runScore;
  }
  updateRivalTicker();
}

function updateRivalTicker() {
  // Replaced by live Customer Order + 5-Plate Gachapon Machine bar
}

// ================= CUSTOMER ORDER & 5-PLATE GACHAPON MACHINE =================
function isOrderStillFulfillable(order) {
  if (!order || !order.items || order.items.length !== 3) return false;
  const availCounts = {};
  for (const t of state.tiles) {
    if (t.status === 'cleared' || isWildType(t.type) || isCardPlate(t.type)) continue;
    availCounts[t.type] = (availCounts[t.type] || 0) + 1;
  }
  const need = {};
  for (const type of order.items) {
    need[type] = (need[type] || 0) + 1;
    if ((availCounts[type] || 0) < need[type]) return false;
  }
  return true;
}

function generateNextOrder(avoidAvatar = null) {
  const remainingNormal = state.tiles.filter(
    t => t.status !== 'cleared' && !isWildType(t.type) && !isCardPlate(t.type)
  );
  if (remainingNormal.length < 3) {
    state.currentOrder = null;
    renderOrderBar();
    return;
  }

  let pickedTiles = [];
  if (remainingNormal.length === 3) {
    // Final 3 plates -> exact final customer order so the stage always closes cleanly!
    pickedTiles = remainingNormal.slice();
  } else {
    // Prioritize immediately reachable tiles (dock + unblocked board + belt) so orders feel super fair & huntable!
    const dockNormal = state.dock
      .filter(id => !state.matchingIds.has(id))
      .map(id => getTileById(id))
      .filter(t => t && !isWildType(t.type));
    const unblockedBoard = remainingNormal.filter(t => t.status === 'board' && !isTileBlocked(t));
    const beltNormal = remainingNormal.filter(t => t.status === 'belt');

    const reachable = [...dockNormal, ...unblockedBoard, ...beltNormal];
    const pool = reachable.length >= 3 ? reachable : remainingNormal;

    const shuffled = pool.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Seed up to 1 dish already sitting in the player's dock so keeping useful plates feels rewarding!
    if (dockNormal.length > 0) {
      const seed = dockNormal[Math.floor(Math.random() * dockNormal.length)];
      pickedTiles.push(seed);
    }

    // Fill remaining order slots preferring distinct types first (real 3-dish meal combo!)
    for (const cand of shuffled) {
      if (pickedTiles.length >= 3) break;
      if (pickedTiles.some(p => p.id === cand.id)) continue;
      if (!pickedTiles.some(p => p.type === cand.type)) {
        pickedTiles.push(cand);
      }
    }
    for (const cand of shuffled) {
      if (pickedTiles.length >= 3) break;
      if (pickedTiles.some(p => p.id === cand.id)) continue;
      pickedTiles.push(cand);
    }
    for (const cand of remainingNormal) {
      if (pickedTiles.length >= 3) break;
      if (pickedTiles.some(p => p.id === cand.id)) continue;
      pickedTiles.push(cand);
    }
  }

  const custPool = CUSTOMERS.filter(c => c.avatar !== avoidAvatar);
  const customer = custPool[Math.floor(Math.random() * custPool.length)] || CUSTOMERS[0];
  state.currentOrder = {
    customer,
    items: pickedTiles.slice(0, 3).map(t => t.type),
  };
  renderOrderBar();
}

function renderOrderBar() {
  if (!els.orderDishes || !els.customerAvatar) return;
  if (!state.currentOrder) {
    els.customerAvatar.textContent = '🎉';
    els.orderDishes.innerHTML = '';
    return;
  }

  els.customerAvatar.textContent = state.currentOrder.customer.avatar;

  const dockAvailable = {};
  for (const id of state.dock) {
    if (state.matchingIds.has(id)) continue;
    const t = getTileById(id);
    if (t && !isWildType(t.type)) {
      dockAvailable[t.type] = (dockAvailable[t.type] || 0) + 1;
    }
  }

  els.orderDishes.innerHTML = state.currentOrder.items
    .map((type) => {
      const info = getTileType(type);
      const isMatched = (dockAvailable[type] || 0) > 0;
      if (isMatched) dockAvailable[type]--;
      return `
        <div class="order-dish-slot${isMatched ? ' matched' : ''}" title="${info.name}">
          ${info.svg}
          ${isMatched ? '<span class="order-dish-check">✓</span>' : ''}
        </div>
      `;
    })
    .join('');
}

function renderGachaUI() {
  if (!els.btnGachaMachine || !els.gachaPips || !els.gachaStatus) return;
  const pips = els.gachaPips.querySelectorAll('.gacha-pip');
  pips.forEach((pip, i) => {
    pip.classList.toggle('filled', state.gachaReady > 0 || i < state.gachaPlates);
  });

  const hasReady = state.gachaReady > 0;
  els.btnGachaMachine.classList.toggle('has-ready', hasReady);
  if (els.gachaReadyBadge) {
    els.gachaReadyBadge.textContent = String(state.gachaReady);
  }
  els.gachaStatus.textContent = hasReady ? '点开扭蛋!' : `${state.gachaPlates}/${GACHA_PLATES_NEEDED} 盘`;
}

function addGachaPlates(amount = 1) {
  if (state.gameOver) return;
  state.gachaPlates += amount;
  let unlocked = 0;
  while (state.gachaPlates >= GACHA_PLATES_NEEDED) {
    state.gachaPlates -= GACHA_PLATES_NEEDED;
    state.gachaReady += 1;
    unlocked++;
  }
  renderGachaUI();
  if (unlocked > 0) {
    sound.playWin();
    showToast(`🎰 满 5 盘！掉出 ${unlocked} 颗扭蛋，点右上扭蛋机抽卡！`);
  }
}

function openGachaModal() {
  if (state.gameOver) return;
  if (state.gachaReady <= 0) {
    sound.playBlocked();
    const need = GACHA_PLATES_NEEDED - state.gachaPlates;
    showToast(`🍽️ 再攒 ${need} 个空盘就能摇出扭蛋啦！`);
    return;
  }

  sound.playItem();
  const canUndo = state.history.some(m => state.dock.includes(m.tileId) && !state.matchingIds.has(m.tileId));
  const canWild = getActiveDockCount() < DOCK_CAPACITY;
  const btnUndo = $('btn-flow-undo');
  const btnWild = $('btn-flow-wild');
  if (btnUndo) btnUndo.disabled = !canUndo;
  if (btnWild) btnWild.disabled = !canWild;

  if (els.gachaBigCapsule) {
    els.gachaBigCapsule.classList.remove('shaking', 'opened');
    void els.gachaBigCapsule.offsetWidth;
    els.gachaBigCapsule.classList.add('shaking');
    setTimeout(() => {
      if (els.gachaBigCapsule) {
        els.gachaBigCapsule.classList.remove('shaking');
        els.gachaBigCapsule.classList.add('opened');
      }
    }, 420);
  }

  openModal('modal-card-pick');
}

// ================= HOME UI =================
function updateHomeUI() {
  const { rank } = buildPersonalRanking(save.profile, save.stats);

  els.heroMascot.innerHTML = getTileType(WILD_TYPE_ID).svg;
  els.homeBestScore.textContent = `最高分 ${(save.stats.highScore || 0).toLocaleString()} 分`;
  els.homePlayerRank.textContent = `第${rank}名`;

  const monthStats = getMonthCollectionStats(save.dailyMedals);
  els.homeCollectionCount.textContent = `${monthStats.earned}/${monthStats.daysTotal}`;
  els.homeCollectionNew.classList.toggle('show', Boolean(save.unseenDaily));
}

// ================= PERSONAL RANKING MODAL =================
function renderRankingModal() {
  const { list, rank, totalPlayers, me, above } = buildPersonalRanking(save.profile, save.stats);
  const topScore = Math.max(1, list[0].score);

  const gapText = above
    ? `🔥 再得 ${(above.score - me.score + 1).toLocaleString()} 分就能超越「${above.name}」（第${rank - 1}名）！`
    : `👑 你目前高居个人榜第 1 名！继续刷新纪录吧！`;

  $('rank-my-summary').innerHTML = `
    <div>${me.avatar} <strong>${me.name}（我）</strong> — 第${rank}名 / ${totalPlayers}人</div>
    <div>✨ 最高分：${me.score.toLocaleString()} 分（通关 ${me.clears} 次・最高 ${me.bestCombo} 连消）</div>
    <div class="rank-gap-hint">${gapText}</div>
  `;

  const order = [
    { item: list[1], crown: '🥈 第2名', cls: '' },
    { item: list[0], crown: '👑 第1名', cls: 'first' },
    { item: list[2], crown: '🥉 第3名', cls: '' },
  ];
  $('rank-podium').innerHTML = order.map(({ item, crown, cls }) => `
    <div class="podium-col ${cls} ${item.isMe ? 'is-mine' : ''}">
      <div class="podium-crown">${crown}</div>
      <div style="font-size:22px">${item.avatar}</div>
      <div class="podium-name">${item.name}</div>
      <div class="podium-count">${item.score.toLocaleString()} 分</div>
    </div>
  `).join('');

  const medals = ['🥇', '🥈', '🥉'];
  $('rank-list').innerHTML = list.map((p, idx) => {
    const pct = Math.max(6, Math.round((p.score / topScore) * 100));
    return `
      <div class="rank-row ${p.isMe ? 'is-mine' : ''}">
        <div class="rank-num ${idx < 3 ? 'top3' : ''}">${idx < 3 ? medals[idx] : idx + 1}</div>
        <div class="rank-pref-icon">${p.avatar}</div>
        <div class="rank-info">
          <div class="rank-pref-name">
            <span>${p.name}${p.isMe ? '（我）' : ''}</span>
            <span style="font-size:10px;color:#8a6a4a;font-weight:700">通关${p.clears}次</span>
          </div>
          <div class="rank-bar-bg">
            <div class="rank-bar-fill" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="rank-score">${p.score.toLocaleString()} 分</div>
      </div>
    `;
  }).join('');

  setTimeout(() => {
    const myRow = $('rank-list').querySelector('.is-mine');
    if (myRow && rank > 5) {
      myRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 150);
}

// ================= DAILY MEDAL COLLECTION MODAL (当日勋章簿) =================
function renderCollectionModal() {
  const { year, month, day: todayDay, key: todayKey } = getTodayParts();
  const monthStats = getMonthCollectionStats(save.dailyMedals);
  const todayMeta = getDailyMedalMeta(year, month, todayDay);
  const todayRec = save.dailyMedals[todayKey];
  const todayTier = todayRec?.tier || null;

  $('collection-modal-title').textContent = `🏅 ${year}年${month}月 每日勋章`;

  const statusText = todayTier === 'gold'
    ? '<span class="today-status-badge gold">👑 今日金章已获</span>'
    : (todayTier === 'silver'
        ? '<span class="today-status-badge silver">🥈 今日银章 · 通关第2关升金</span>'
        : '<span class="today-status-badge none">待解锁 · 过第1关得银 / 第2关得金</span>');

  $('today-medal-hero').innerHTML = `
    ${buildDailyMedalHtml(todayMeta, todayTier)}
    <div class="today-medal-hero-info">
      <div class="today-medal-date">📅 今日限定 · ${todayMeta.dateFull}</div>
      <div class="today-medal-name">${todayMeta.tile.name}章</div>
      <div class="today-medal-status">${statusText}</div>
      <div class="today-medal-stats">本月已收 ${monthStats.earned}/${monthStats.daysTotal} 枚（金章 ${monthStats.goldCount}）· 连续 ${monthStats.streak} 天</div>
    </div>
  `;

  const daysTotal = getDaysInMonth(year, month);
  const gridEl = $('daily-calendar-grid');
  const cells = [];
  for (let d = 1; d <= daysTotal; d++) {
    const k = formatDateKey(year, month, d);
    const meta = getDailyMedalMeta(year, month, d);
    const rec = save.dailyMedals[k];
    const tier = rec?.tier || null;
    const isToday = d === todayDay;
    const isFuture = d > todayDay;
    const cellCls = [
      'daily-cell',
      isToday ? 'is-today' : '',
      isFuture ? 'is-future' : '',
      tier === 'gold' ? 'has-gold' : (tier === 'silver' ? 'has-silver' : ''),
    ].filter(Boolean).join(' ');

    cells.push(`
      <div class="${cellCls}">
        ${isToday ? '<span class="daily-today-dot">今日</span>' : ''}
        ${buildDailyMedalHtml(meta, tier)}
        <div class="daily-cell-day">${month}/${d}</div>
      </div>
    `);
  }
  gridEl.innerHTML = cells.join('');

  if (save.unseenDaily) {
    save.unseenDaily = false;
    writeSave();
    updateHomeUI();
  }

  setTimeout(() => {
    const todayCell = gridEl.querySelector('.is-today');
    if (todayCell) todayCell.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 120);
}

// ================= UNIFIED SUSHI PLATE SIZE SYNC =================
function syncUnifiedPlateSize() {
  if (!els.viewGame.classList.contains('active')) return;
  const boardW = els.board.clientWidth;
  const dockWrapW = els.dockWrapper.clientWidth;
  if (!boardW || !dockWrapW) return;

  // Exact tile size matching #board (2 / 12.6 of boardW), capped safely so 6 plates always fit inside dock!
  const fromBoard = (boardW * 2) / BOARD_UNITS_W;
  const maxFromDock = (dockWrapW - 14 - 5 * 6 - 6) / DOCK_CAPACITY;
  const size = Math.max(44, Math.floor(Math.min(fromBoard, maxFromDock)));

  if (size !== state.plateSizePx) {
    state.plateSizePx = size;
    els.viewGame.style.setProperty('--plate-size', `${size}px`);
    // Re-space belt items proportionally so plates never overlap after resize
    const spacing = getBeltSpacing();
    let idx = 0;
    for (const entry of state.beltDomMap.values()) {
      entry.pos = 24 + idx * spacing;
      entry.el.style.transform = `translate3d(${entry.pos}px, 0, 0)`;
      idx++;
    }
    syncBoardStates();
  }
}

function getBeltSpacing() {
  return Math.round(state.plateSizePx * 1.24);
}

// ================= LIVE CONVEYOR BELT ENGINE =================
function getBeltLoopLength() {
  const trackW = els.conveyorTrack ? (els.conveyorTrack.clientWidth || 500) : 500;
  const count = state.beltDomMap.size;
  return Math.max(trackW + state.plateSizePx + 24, count * getBeltSpacing());
}

function createBeltPlateElement(tile) {
  const el = document.createElement('div');
  if (isCardPlate(tile.type)) {
    el.className = 'belt-plate is-card-plate';
    el.dataset.id = tile.id;
    el.innerHTML = `<div class="tile-inner"><div class="card-plate-art"><span class="card-plate-emoji">🃏</span><span class="card-plate-tag">选卡</span></div></div>`;
  } else {
    const typeInfo = getTileType(tile.type);
    el.className = `belt-plate${isWildType(tile.type) ? ' is-wild' : ''}`;
    el.dataset.id = tile.id;
    el.innerHTML = `<div class="tile-inner">${typeInfo.svg}</div>`;
  }
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    handleBeltTileClick(tile.id, el);
  });
  return el;
}

/**
 * Spawns a gleaming golden In-Flow Card Plate onto the rolling conveyor belt (Stage 2).
 * Loops gently until the player taps it to pick 1 of 3 power-up cards!
 */
function spawnBeltCardPlate() {
  if (state.gameOver || state.stage !== 2) return;
  const alreadyHasCard = state.tiles.some(t => t.status === 'belt' && isCardPlate(t.type));
  if (alreadyHasCard) return;

  const cardTile = {
    id: `card_plate_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    type: CARD_PLATE_TYPE,
    gx: 0,
    gy: 0,
    layer: 0,
    rot: 0,
    deck: 'belt',
    status: 'belt',
  };
  state.tiles.push(cardTile);
  addTileToBeltDom(cardTile, true);
  sound.playItem();
  showToast('🃏 滚动带出现道具选卡盘！点击选卡');
}

function rebuildBeltDom() {
  els.conveyorItems.innerHTML = '';
  state.beltDomMap.clear();
  const beltTiles = state.tiles.filter(t => t.status === 'belt');
  const frag = document.createDocumentFragment();

  const spacing = getBeltSpacing();
  beltTiles.forEach((tile, idx) => {
    const el = createBeltPlateElement(tile);
    const pos = 24 + idx * spacing;
    el.style.transform = `translate3d(${pos}px, 0, 0)`;
    state.beltDomMap.set(tile.id, { el, pos });
    frag.appendChild(el);
  });

  els.conveyorItems.appendChild(frag);
  updateBeltCountUI();
}

function addTileToBeltDom(tile, isNewlyServed = false) {
  if (state.beltDomMap.has(tile.id)) return;
  const trackW = els.conveyorTrack ? (els.conveyorTrack.clientWidth || 500) : 500;
  const spacing = getBeltSpacing();
  let pos = trackW - state.plateSizePx;
  const loopLen = Math.max(trackW + state.plateSizePx + 24, (state.beltDomMap.size + 1) * spacing);
  const occupied = Array.from(state.beltDomMap.values()).map(v => v.pos);
  for (let tries = 0; tries < 48; tries++) {
    const candidate = (pos + tries * spacing) % loopLen;
    const tooClose = occupied.some(p => {
      const d = Math.abs(p - candidate);
      return Math.min(d, loopLen - d) < spacing * 0.72;
    });
    if (!tooClose) {
      pos = candidate;
      break;
    }
  }
  const el = createBeltPlateElement(tile);
  if (isNewlyServed) {
    el.classList.add('newly-served');
    el.addEventListener('animationend', () => el.classList.remove('newly-served'), { once: true });
  }
  el.style.transform = `translate3d(${pos}px, 0, 0)`;
  els.conveyorItems.appendChild(el);
  state.beltDomMap.set(tile.id, { el, pos });
  updateBeltCountUI();
}

function removeTileFromBeltDom(tileId) {
  const entry = state.beltDomMap.get(tileId);
  if (entry) {
    entry.el.remove();
    state.beltDomMap.delete(tileId);
  }
  updateBeltCountUI();
}

function updateBeltCountUI() {
  // Clean visual conveyor belt — no redundant status text labels
}

function isAnyModalOpen() {
  return Boolean(document.querySelector('.modal-overlay.open'));
}

function updateServeTimerUI(force = false) {
  if (els.hudServePill) {
    els.hudServePill.style.display = state.stage === 2 ? 'inline-flex' : 'none';
  }
  if (state.stage !== 2) return;
  const sec = Math.max(0, Math.ceil(state.serveTimerSec));
  if (!force && sec === state.lastRenderedServeSec) return;
  state.lastRenderedServeSec = sec;
  if (els.hudServeTimer) {
    els.hudServeTimer.textContent = `${sec}s`;
  }
  if (els.hudServePill) {
    els.hudServePill.classList.toggle('urgent', sec > 0 && sec <= 10);
  }
}

/**
 * Stage 2 ONLY: Every 60 seconds, adds +6 fresh sushi/dessert plates (2 complete triplets)
 * to the BACK / UNDERNEATH the upper permanent stack (layer = minLayer - 1)!
 * Never blocks or interrupts top playable plates, silently deepening the stack from behind.
 */
function serveFreshSushiWave() {
  if (state.gameOver || state.stage !== 2) return;
  const activeBoardTiles = state.tiles.filter(t => t.status === 'board');
  if (activeBoardTiles.length >= 280) {
    showToast('🍣 牌堆已堆满，快消几组吧！');
    return;
  }

  state.serveWaveCount++;
  const tripletCount = 2; // +6 plates (2 exact triplets -> 100% solvable!)
  const allTypeIds = TILE_TYPES.map(t => t.id);

  // Pick smartly: prioritize 1 type currently in dock or remaining on board + 1 fresh type
  const chosenTypes = [];
  const dockTypes = state.dock
    .map(id => getTileById(id))
    .filter(t => t && !isWildType(t.type))
    .map(t => t.type);
  const activeTypes = state.tiles
    .filter(t => (t.status === 'board' || t.status === 'belt') && !isWildType(t.type) && !isCardPlate(t.type))
    .map(t => t.type);

  const preferredPool = dockTypes.length > 0 ? dockTypes : activeTypes;
  if (preferredPool.length > 0) {
    chosenTypes.push(preferredPool[Math.floor(Math.random() * preferredPool.length)]);
  }
  while (chosenTypes.length < tripletCount) {
    const candidates = allTypeIds.filter(id => !chosenTypes.includes(id));
    const pool = candidates.length > 0 ? candidates : allTypeIds;
    chosenTypes.push(pool[Math.floor(Math.random() * pool.length)]);
  }

  const batch = [];
  chosenTypes.forEach(type => batch.push(type, type, type));
  for (let i = batch.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [batch[i], batch[j]] = [batch[j], batch[i]];
  }

  // Tuck the 6 new plates strictly BEHIND every existing board plate (minLayer - 1)
  const mainTiles = state.tiles.filter(t => t.deck === 'main');
  const minLayer = mainTiles.reduce((min, t) => Math.min(min, t.layer), 0);
  const backLayer = minLayer - 1;

  // 6-phase Peek-a-Boo woven 3x2 / 2x3 footprint so new back plates peek cleanly around the stack
  const weaveOffsets = [
    [ 0.00,  0.00],
    [ 0.65, -0.52],
    [-0.65, -0.48],
    [ 0.58,  0.55],
    [-0.62,  0.50],
    [ 0.05, -0.68],
  ];
  const [wx, wy] = weaveOffsets[(state.serveWaveCount - 1) % weaveOffsets.length];
  const cols = state.serveWaveCount % 2 === 1 ? 3 : 2;
  const rows = state.serveWaveCount % 2 === 1 ? 2 : 3;
  const stepX = 2.18;
  const stepY = 2.12;
  const cx = 4.4 + wx;
  const cy = 4.05 + wy;
  const startX = cx - ((cols - 1) * stepX) / 2;
  const startY = cy - ((rows - 1) * stepY) / 2;

  const positions = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const gx = Math.max(0.18, Math.min(BOARD_UNITS_W - 2.18, startX + c * stepX));
      const gy = Math.max(0.65, Math.min(BOARD_UNITS_H - 2.15, startY + r * stepY));
      positions.push([gx, gy]);
    }
  }

  const stamp = Date.now();
  batch.forEach((type, idx) => {
    const [gx, gy] = positions[idx];
    state.tiles.push({
      id: `serve_back_w${state.serveWaveCount}_${idx}_${stamp}`,
      type,
      gx,
      gy,
      layer: backLayer,
      rot: 0,
      deck: 'main',
      status: 'board',
    });
  });

  // Recompute strict paint order & occlusion so new back plates sit strictly behind existing stack
  assignBoardRenderOrder();
  syncBoardStates();
  sound.playItem();
  updateGameHUD();
  if (els.hudServePill) {
    els.hudServePill.classList.remove('just-served');
    void els.hudServePill.offsetWidth;
    els.hudServePill.classList.add('just-served');
  }
  showToast(`🍣 牌堆后面新增 +${batch.length} 盘寿司！`);
}

function startBeltLoop() {
  if (state.beltRafId) cancelAnimationFrame(state.beltRafId);
  state.beltLastTs = performance.now();

  const tick = (now) => {
    const dt = Math.min(0.05, Math.max(0, (now - state.beltLastTs) / 1000));
    state.beltLastTs = now;

    const isGameActive = els.viewGame.classList.contains('active') && !state.gameOver;
    const modalOpen = isAnyModalOpen();

    if (isGameActive && !modalOpen && state.stage === 2) {
      state.serveTimerSec -= dt;
      if (state.serveTimerSec <= 0) {
        state.serveTimerSec = SERVE_INTERVAL_SEC;
        serveFreshSushiWave();
      }
      updateServeTimerUI(false);
    }

    if (isGameActive && state.beltDomMap.size > 0) {
      const speed = state.beltHovering ? BELT_SPEED_HOVER : BELT_SPEED_NORMAL;
      const movePx = speed * dt;
      const loopLen = getBeltLoopLength();

      state.beltSlatsOffset = (state.beltSlatsOffset - movePx) % 32;
      els.conveyorSlats.style.backgroundPositionX = `${state.beltSlatsOffset}px`;

      for (const entry of state.beltDomMap.values()) {
        entry.pos -= movePx;
        if (entry.pos < -(state.plateSizePx + 14)) {
          entry.pos += loopLen;
        }
        entry.el.style.transform = `translate3d(${entry.pos.toFixed(1)}px, 0, 0)`;
      }
    }

    state.beltRafId = requestAnimationFrame(tick);
  };

  state.beltRafId = requestAnimationFrame(tick);
}

// ================= CORE GAMEPLAY LOGIC =================
function switchView(viewName) {
  els.viewHome.classList.toggle('active', viewName === 'home');
  els.viewGame.classList.toggle('active', viewName === 'game');
}

function startRun(stageNum = 1, keepScore = false) {
  closeAllModals();
  state.stage = stageNum;
  if (!keepScore) {
    state.runScore = 0;
    state.maxCombo = 0;
  }
  state.dock = [];
  state.matchingIds.clear();
  state.history = [];
  state.combo = 0;
  state.lastMatchTime = 0;
  state.stageMatches = 0;
  state.activeCardPlateId = null;
  state.currentOrder = null;
  state.gachaPlates = 0;
  state.gachaReady = 0;
  state.ordersCompleted = 0;
  state.gameOver = false;
  state.startTime = Date.now();
  state.serveTimerSec = SERVE_INTERVAL_SEC;
  state.serveWaveCount = 0;
  updateServeTimerUI(true);

  if (stageNum === 1) {
    save.stats.totalRuns = (save.stats.totalRuns || 0) + 1;
    writeSave();

    state.items = { undo: 1, shuffle: 1, wild: 1 };
    state.itemRecharged = { undo: false, shuffle: false, wild: false };
    state.reviveUsed = false;
    state.tiles = generateStage1();
  } else {
    state.items = { undo: 1, shuffle: 1, wild: 1 };
    state.itemRecharged = { undo: false, shuffle: false, wild: false };
    state.reviveUsed = false;
    const gen = generateStage2();
    state.tiles = gen.tiles;
    state.shape = gen.shape;
  }

  switchView('game');
  state.inFlightIds.clear();
  assignBoardRenderOrder();
  syncUnifiedPlateSize();
  renderAll(true);
  generateNextOrder();
  renderGachaUI();
  requestAnimationFrame(() => {
    syncUnifiedPlateSize();
    syncBoardStates();
    if (!state.currentOrder || !isOrderStillFulfillable(state.currentOrder)) {
      generateNextOrder();
    }
    renderOrderBar();
  });
}

function getTileById(id) {
  return state.tiles.find(t => t.id === id);
}

/**
 * Assigns a strict total paint order (renderOrder) to every board tile
 * matching its exact z-index & DOM paint order (layer -> gy -> gx -> idx).
 * Guarantees even same-layer overlapping plates have an unambiguous front/back!
 */
function assignBoardRenderOrder() {
  const boardTiles = state.tiles
    .filter(t => t.deck === 'main')
    .sort((a, b) => a.layer - b.layer || a.gy - b.gy || a.gx - b.gx || a.id.localeCompare(b.id));
  boardTiles.forEach((tile, idx) => {
    tile.renderOrder = idx + 1;
  });
}

function getTileVisualCenterPx(tile, boardW, boardH, platePx) {
  const cx = (tile.gx / BOARD_UNITS_W) * boardW + platePx / 2;
  const cy = (tile.gy / BOARD_UNITS_H) * boardH + getTileElevationPx(tile) + platePx / 2;
  return { cx, cy };
}

/**
 * Exact visual pixel-accurate circular occlusion check!
 * Uses strict `renderOrder` (handles both cross-layer AND same-layer overlaps)
 * and exact rendered pixel centers (including 3D `--elev` vertical lift).
 * If ANY plate painted in front overlaps this plate's circle, it is guaranteed blocked!
 */
function getTileOcclusionDepth(tile) {
  if (tile.status !== 'board') return 0;

  const boardW = els.board?.clientWidth || (state.plateSizePx * (BOARD_UNITS_W / 2));
  const boardH = els.board?.clientHeight || (boardW * (BOARD_UNITS_H / BOARD_UNITS_W));
  const platePx = state.plateSizePx || ((boardW * 2) / BOARD_UNITS_W);
  const overlapDistPx = platePx * 0.96;

  const me = getTileVisualCenterPx(tile, boardW, boardH, platePx);
  let coverCount = 0;

  for (let i = 0; i < state.tiles.length; i++) {
    const other = state.tiles[i];
    if (other.status !== 'board' || other.id === tile.id) continue;
    if ((other.renderOrder || 0) > (tile.renderOrder || 0)) {
      const o = getTileVisualCenterPx(other, boardW, boardH, platePx);
      if (Math.hypot(o.cx - me.cx, o.cy - me.cy) < overlapDistPx) {
        coverCount++;
        if (coverCount >= 3) return 3;
      }
    }
  }
  return coverCount;
}

function isTileBlocked(tile) {
  return getTileOcclusionDepth(tile) > 0;
}

function getActiveDockCount() {
  return state.dock.filter(id => !state.matchingIds.has(id)).length;
}

function updateGameHUD() {
  els.hudStageBadge.textContent = state.stage === 1 ? TEXT.stage1Badge : TEXT.stage2Badge;

  els.hudScore.textContent = state.runScore.toLocaleString();
  const remaining = state.tiles.filter(t => t.status !== 'cleared' && !isCardPlate(t.type)).length;
  els.hudRemain.textContent = remaining;

  const activeDock = getActiveDockCount();
  const isDanger = activeDock >= DOCK_CAPACITY - 1 && !state.gameOver;
  els.dockWrapper.classList.toggle('danger', isDanger);
  const appEl = $('app');
  if (appEl) appEl.classList.toggle('danger-vignette', isDanger);
  renderOrderBar();
  renderGachaUI();
  updateBeltCountUI();
}

function renderAll(withDealAnim = false) {
  rebuildBoardDom(withDealAnim);
  rebuildBeltDom();
  renderDock(false);
  updateGameHUD();
}

function getTileElevationPx(tile) {
  if (tile.deck !== 'main') return 0;
  return Math.max(-30, Math.min(8, -(tile.layer * 1.25)));
}

function createBoardTileElement(tile, dealDelayMs = -1) {
  const depth = getTileOcclusionDepth(tile);
  const blocked = depth > 0;
  const typeInfo = getTileType(tile.type);

  const el = document.createElement('div');
  el.className = `tile${blocked ? ` blocked depth-${depth}` : ''}${isWildType(tile.type) ? ' is-wild' : ''}${dealDelayMs >= 0 ? ' deal-in' : ''}`;
  el.dataset.id = tile.id;
  el.style.left = `${(tile.gx / BOARD_UNITS_W) * 100}%`;
  el.style.top = `${(tile.gy / BOARD_UNITS_H) * 100}%`;
  el.style.zIndex = String(10 + (tile.renderOrder || tile.layer));
  el.style.setProperty('--rot', `${(tile.rot || 0).toFixed(2)}deg`);
  el.style.setProperty('--elev', `${getTileElevationPx(tile).toFixed(1)}px`);
  if (dealDelayMs >= 0) {
    el.style.animationDelay = `${dealDelayMs}ms`;
    el.addEventListener('animationend', () => el.classList.remove('deal-in'), { once: true });
  }

  el.innerHTML = `<div class="tile-inner" style="background:${typeInfo.bg}">${typeInfo.svg}</div>`;

  el.addEventListener('click', (e) => {
    e.stopPropagation();
    handleTileClick(tile.id, el);
  });
  return el;
}

function rebuildBoardDom(withDealAnim = false) {
  const boardTiles = state.tiles
    .filter(t => t.status === 'board')
    .sort((a, b) => (a.renderOrder || 0) - (b.renderOrder || 0));

  els.board.innerHTML = '';
  state.boardDomMap.clear();
  const frag = document.createDocumentFragment();

  boardTiles.forEach((tile, idx) => {
    const delayMs = withDealAnim ? Math.min(460, tile.layer * 14 + (idx % 8) * 8) : -1;
    const el = createBoardTileElement(tile, delayMs);
    state.boardDomMap.set(tile.id, el);
    frag.appendChild(el);
  });

  els.board.appendChild(frag);
}

function syncBoardStates() {
  for (const tile of state.tiles) {
    const existingEl = state.boardDomMap.get(tile.id);

    if (tile.status !== 'board') {
      if (existingEl) {
        existingEl.remove();
        state.boardDomMap.delete(tile.id);
      }
      continue;
    }

    if (!existingEl) {
      const el = createBoardTileElement(tile, 0);
      state.boardDomMap.set(tile.id, el);
      els.board.appendChild(el);
      continue;
    }

    existingEl.style.zIndex = String(10 + (tile.renderOrder || tile.layer));
    existingEl.style.setProperty('--elev', `${getTileElevationPx(tile).toFixed(1)}px`);

    const wasBlocked = existingEl.classList.contains('blocked');
    const depth = getTileOcclusionDepth(tile);
    const nowBlocked = depth > 0;

    existingEl.classList.remove('depth-1', 'depth-2', 'depth-3');
    existingEl.classList.toggle('blocked', nowBlocked);
    if (nowBlocked) {
      existingEl.classList.add(`depth-${depth}`);
    } else if (wasBlocked) {
      existingEl.classList.remove('just-unblocked');
      void existingEl.offsetWidth;
      existingEl.classList.add('just-unblocked');
    }
  }
}

function renderDock(useFlip = true) {
  const prevRects = new Map();
  if (useFlip) {
    els.dock.querySelectorAll('.dock-tile').forEach(el => {
      prevRects.set(el.dataset.id, el.getBoundingClientRect());
    });
  }

  const slotEls = els.dock.querySelectorAll('.dock-slot');
  const newEls = [];
  slotEls.forEach((slotEl, i) => {
    slotEl.innerHTML = '';
    const tileId = state.dock[i];
    if (!tileId) return;
    const tile = getTileById(tileId);
    if (!tile) return;
    const typeInfo = getTileType(tile.type);
    const isMatching = state.matchingIds.has(tileId);
    const isInFlight = state.inFlightIds.has(tileId);

    const el = document.createElement('div');
    el.className = `tile dock-tile${isMatching ? ' matching' : ''}${isInFlight ? ' in-flight' : ''}${isWildType(tile.type) ? ' is-wild' : ''}`;
    el.dataset.id = tileId;
    el.innerHTML = `<div class="tile-inner" style="background:${typeInfo.bg}">${typeInfo.svg}</div>`;
    slotEl.appendChild(el);
    newEls.push({ id: tileId, el });
  });

  if (useFlip) {
    newEls.forEach(({ id, el }) => {
      const prev = prevRects.get(id);
      if (!prev) return;
      const next = el.getBoundingClientRect();
      const dx = prev.left - next.left;
      if (Math.abs(dx) > 1 && typeof el.animate === 'function') {
        el.animate(
          [
            { transform: `translateX(${dx}px)` },
            { transform: 'translateX(0px)' },
          ],
          { duration: 240, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)' }
        );
      }
    });
  }
}

// ================= FLYING ARC & PARTICLE JUICE =================
function animateFlyToDock(fromEl, tileId, tileType, startRot, targetSlotIdx) {
  const slotEls = els.dock.querySelectorAll('.dock-slot');
  const toEl = slotEls[targetSlotIdx];
  if (!fromEl || !toEl) return;

  const fromRect = fromEl.getBoundingClientRect();
  const toRect = toEl.getBoundingClientRect();
  const typeInfo = getTileType(tileType);

  state.inFlightIds.add(tileId);

  const ghost = document.createElement('div');
  ghost.className = `tile flying-tile${isWildType(tileType) ? ' is-wild' : ''}`;
  ghost.style.left = `${fromRect.left}px`;
  ghost.style.top = `${fromRect.top}px`;
  ghost.style.width = `${fromRect.width}px`;
  ghost.style.height = `${fromRect.height}px`;
  ghost.innerHTML = `<div class="tile-inner" style="background:${typeInfo.bg}">${typeInfo.svg}</div>`;
  document.body.appendChild(ghost);

  const dx = (toRect.left + toRect.width / 2) - (fromRect.left + fromRect.width / 2);
  const dy = (toRect.top + toRect.height / 2) - (fromRect.top + fromRect.height / 2);
  const scaleX = toRect.width / fromRect.width;
  const scaleY = toRect.height / fromRect.height;
  const midX = dx * 0.48;
  const midY = Math.min(0, dy) * 0.5 - 42;
  const tilt = dx >= 0 ? 11 : -11;

  const duration = 220;
  if (typeof ghost.animate === 'function') {
    const anim = ghost.animate(
      [
        { transform: `translate(0px, 0px) scale(1.06) rotate(${startRot}deg)` },
        { transform: `translate(${midX}px, ${midY}px) scale(1.18) rotate(${tilt}deg)`, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scaleX * 1.12}, ${scaleY * 0.88}) rotate(0deg)`, offset: 0.9 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY}) rotate(0deg)` },
      ],
      { duration, easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => {
      ghost.remove();
      state.inFlightIds.delete(tileId);
      const dockEl = els.dock.querySelector(`.dock-tile[data-id="${tileId}"]`);
      if (dockEl) {
        dockEl.classList.remove('in-flight');
        dockEl.classList.add('just-landed');
      }
    };
  } else {
    ghost.remove();
    state.inFlightIds.delete(tileId);
  }
}

function triggerScreenShake(isBig = false) {
  const appEl = $('app');
  if (!appEl) return;
  const cls = isBig ? 'screen-shake-big' : 'screen-shake';
  appEl.classList.remove('screen-shake', 'screen-shake-big');
  void appEl.offsetWidth;
  appEl.classList.add(cls);
  setTimeout(() => appEl.classList.remove(cls), 340);
}

function spawnMatchParticles(slotIdx, accentColor, combo, gainedPts, customLabel = null) {
  const slotEls = els.dock.querySelectorAll('.dock-slot');
  const slotEl = slotEls[slotIdx] || els.dock;
  const rect = slotEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  triggerScreenShake(combo >= 2);

  // Double expanding shockwave rings
  const ring = document.createElement('div');
  ring.className = 'match-ring';
  ring.style.left = `${cx}px`;
  ring.style.top = `${cy}px`;
  ring.style.borderColor = accentColor;
  document.body.appendChild(ring);
  setTimeout(() => ring.remove(), 480);

  const ringOuter = document.createElement('div');
  ringOuter.className = 'match-ring';
  ringOuter.style.left = `${cx}px`;
  ringOuter.style.top = `${cy}px`;
  ringOuter.style.borderColor = '#ffe066';
  ringOuter.style.animationDelay = '65ms';
  document.body.appendChild(ringOuter);
  setTimeout(() => ringOuter.remove(), 540);

  // 22 radial sparkles + spinning golden diamond shards
  const colors = [accentColor, '#ffe066', '#ff9ebb', '#7be090', '#ffffff', '#ffad42'];
  const count = combo >= 2 ? 24 : 18;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = i % 3 === 0 ? 'spark-particle is-star' : 'spark-particle';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.32;
    const dist = (combo >= 2 ? 48 : 36) + Math.random() * 64;
    const sz = 7 + Math.random() * 7;
    p.style.width = `${sz}px`;
    p.style.height = `${sz}px`;
    p.style.left = `${cx - sz / 2}px`;
    p.style.top = `${cy - sz / 2}px`;
    p.style.background = colors[i % colors.length];
    p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(angle) * dist - 22}px`);
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 700);
  }

  const praises = TEXT.praise;
  const praiseWord = praises[Math.min(combo, praises.length - 1)] || praises[0];
  const label = customLabel || (
    combo >= 4
      ? `🔥 FEVER ×${combo}!! +${gainedPts}`
      : combo >= 2
        ? `✨ ${combo}连消！ +${gainedPts}`
        : `${praiseWord} +${gainedPts}`
  );
  const floatEl = document.createElement('div');
  floatEl.className = `combo-float${combo >= 3 ? ' is-fever' : ''}`;
  floatEl.textContent = label;
  floatEl.style.left = `${cx}px`;
  floatEl.style.top = `${cy - 26}px`;
  document.body.appendChild(floatEl);
  setTimeout(() => floatEl.remove(), 940);
}

// ================= TILE INTERACTION (PERMANENT ZONE + CONVEYOR BELT) =================
function handleTileClick(tileId, domEl) {
  if (state.gameOver) return;
  const tile = getTileById(tileId);
  if (!tile || tile.status !== 'board') return;

  if (isTileBlocked(tile)) {
    sound.playBlocked();
    domEl.classList.remove('shake');
    void domEl.offsetWidth;
    domEl.classList.add('shake');
    return;
  }

  if (getActiveDockCount() >= DOCK_CAPACITY) return;

  sound.playTap();
  tile.status = 'dock';
  state.history.push({ tileId: tile.id, from: 'board' });
  const insertIdx = insertIntoDock(tile.id);

  animateFlyToDock(domEl, tile.id, tile.type, 0, insertIdx);
  syncBoardStates();
  renderDock(true);
  updateGameHUD();

  processDockMatches(tile.type);
}

function handleBeltTileClick(tileId, domEl) {
  if (state.gameOver) return;
  const tile = getTileById(tileId);
  if (!tile || tile.status !== 'belt') return;

  // Gleaming In-Flow Card Plate on belt -> open 3-Card Picker!
  if (isCardPlate(tile.type)) {
    sound.playTap();
    state.activeCardPlateId = tile.id;
    const canUndo = state.history.some(m => state.dock.includes(m.tileId) && !state.matchingIds.has(m.tileId));
    const canWild = getActiveDockCount() < DOCK_CAPACITY;
    const btnUndo = $('btn-flow-undo');
    const btnWild = $('btn-flow-wild');
    if (btnUndo) btnUndo.disabled = !canUndo;
    if (btnWild) btnWild.disabled = !canWild;
    openModal('modal-card-pick');
    return;
  }

  if (getActiveDockCount() >= DOCK_CAPACITY) return;

  sound.playTap();
  tile.status = 'dock';
  state.history.push({ tileId: tile.id, from: 'belt' });
  const insertIdx = insertIntoDock(tile.id);

  const innerEl = domEl.querySelector('.tile-inner') || domEl;
  animateFlyToDock(innerEl, tile.id, tile.type, 0, insertIdx);
  removeTileFromBeltDom(tile.id);
  renderDock(true);
  updateGameHUD();

  processDockMatches(tile.type);
}

function insertIntoDock(tileId) {
  const tile = getTileById(tileId);
  if (isWildType(tile.type)) {
    const counts = {};
    for (const id of state.dock) {
      if (state.matchingIds.has(id)) continue;
      const o = getTileById(id);
      if (o && !isWildType(o.type)) counts[o.type] = (counts[o.type] || 0) + 1;
    }
    const pairType = Object.keys(counts).find(k => counts[k] >= 2);
    if (pairType) {
      for (let i = state.dock.length - 1; i >= 0; i--) {
        const o = getTileById(state.dock[i]);
        if (o && o.type === pairType && !state.matchingIds.has(o.id)) {
          state.dock.splice(i + 1, 0, tileId);
          return i + 1;
        }
      }
    }
  }

  let insertIdx = state.dock.length;
  for (let i = state.dock.length - 1; i >= 0; i--) {
    const otherId = state.dock[i];
    if (state.matchingIds.has(otherId)) continue;
    const other = getTileById(otherId);
    if (other && other.type === tile.type) {
      insertIdx = i + 1;
      break;
    }
  }
  state.dock.splice(insertIdx, 0, tileId);
  return insertIdx;
}

/**
 * Pulls 1 hidden matching partner of `normalType` from board or conveyor belt
 * when a Wild card completes a pair (keeps exact multiple-of-3 parity — zero orphans!).
 */
function pullHiddenPartnerForWild(normalType, targetSlotIdx) {
  const boardCandidates = state.tiles
    .filter(t => t.status === 'board' && t.type === normalType)
    .sort((a, b) => a.layer - b.layer);

  let partner = boardCandidates[0] || null;
  let fromEl = null;

  if (partner) {
    fromEl = state.boardDomMap.get(partner.id) || null;
    partner.status = 'cleared';
  } else {
    partner = state.tiles.find(t => t.status === 'belt' && t.type === normalType) || null;
    if (partner) {
      const entry = state.beltDomMap.get(partner.id);
      fromEl = entry ? entry.el : null;
      partner.status = 'cleared';
      removeTileFromBeltDom(partner.id);
    }
  }

  if (partner && fromEl) {
    animateFlyToDock(fromEl, `ghost_${partner.id}`, partner.type, 0, targetSlotIdx);
    setTimeout(() => state.inFlightIds.delete(`ghost_${partner.id}`), 240);
  }
  if (partner) {
    syncBoardStates();
    updateBeltCountUI();
  }
}

function processDockMatches(justAddedType) {
  const activeIds = state.dock.filter(id => !state.matchingIds.has(id));
  const groups = {};
  const wildIds = [];

  for (const id of activeIds) {
    const tObj = getTileById(id);
    if (!tObj) continue;
    if (isWildType(tObj.type)) {
      wildIds.push(id);
    } else {
      if (!groups[tObj.type]) groups[tObj.type] = [];
      groups[tObj.type].push(id);
    }
  }

  let matchedTriple = null;
  let matchedNormalType = null;
  let isWildMatch = false;
  let isOrderMatch = false;
  let wildPullType = null;

  // Priority 1: Check Customer 3-Dish Order Ticket (🍱 上菜出餐! Exact 3 dishes OR 2 dishes + 1 Wild!)
  if (state.currentOrder && state.currentOrder.items?.length === 3) {
    const tempUsed = new Set();
    const orderMatchedIds = [];
    const missingTypes = [];

    for (const reqType of state.currentOrder.items) {
      const candidates = groups[reqType] || [];
      const foundId = candidates.find(id => !tempUsed.has(id));
      if (foundId) {
        tempUsed.add(foundId);
        orderMatchedIds.push(foundId);
      } else {
        missingTypes.push(reqType);
      }
    }

    if (missingTypes.length === 0 && orderMatchedIds.length === 3) {
      matchedTriple = orderMatchedIds;
      matchedNormalType = state.currentOrder.items[0];
      isOrderMatch = true;
    } else if (missingTypes.length === 1 && orderMatchedIds.length === 2 && wildIds.length >= 1) {
      matchedTriple = [orderMatchedIds[0], orderMatchedIds[1], wildIds[0]];
      matchedNormalType = missingTypes[0];
      wildPullType = missingTypes[0];
      isWildMatch = true;
      isOrderMatch = true;
    }
  }

  // Priority 2: Classic 3-of-a-Kind Pack (🍣 招牌三贯盛!)
  if (!matchedTriple) {
    if (!isWildType(justAddedType) && groups[justAddedType]?.length >= 3) {
      matchedTriple = groups[justAddedType].slice(0, 3);
      matchedNormalType = justAddedType;
    } else {
      const anyTripleType = Object.keys(groups).find(k => groups[k].length >= 3);
      if (anyTripleType) {
        matchedTriple = groups[anyTripleType].slice(0, 3);
        matchedNormalType = anyTripleType;
      }
    }
  }

  if (!matchedTriple && wildIds.length >= 1) {
    const preferredPair = !isWildType(justAddedType) && groups[justAddedType]?.length >= 2
      ? justAddedType
      : Object.keys(groups).find(k => groups[k].length >= 2);
    if (preferredPair) {
      matchedTriple = [groups[preferredPair][0], groups[preferredPair][1], wildIds[0]];
      matchedNormalType = preferredPair;
      wildPullType = preferredPair;
      isWildMatch = true;
    } else if (wildIds.length >= 3) {
      matchedTriple = wildIds.slice(0, 3);
      matchedNormalType = WILD_TYPE_ID;
      isWildMatch = true;
    }
  }

  if (matchedTriple) {
    matchedTriple.forEach(id => state.matchingIds.add(id));

    const now = Date.now();
    if (now - state.lastMatchTime <= 4500) {
      state.combo++;
    } else {
      state.combo = 1;
    }
    state.lastMatchTime = now;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;

    const basePts = isOrderMatch ? (isWildMatch ? 350 : 250) : (isWildMatch ? 300 : 120);
    const gainedPts = basePts + (state.combo - 1) * 50;
    addRunScore(gainedPts);

    save.stats.totalMatches = (save.stats.totalMatches || 0) + 1;
    state.stageMatches++;
    if (isOrderMatch) state.ordersCompleted++;
    if (state.combo > (save.stats.bestCombo || 0)) {
      save.stats.bestCombo = state.combo;
    }
    writeSave();

    const midSlotIdx = Math.max(0, state.dock.indexOf(matchedTriple[1]));
    const accent = isOrderMatch ? '#ff9f1c' : (isWildMatch ? '#ffb703' : getTileType(matchedNormalType).accent);
    const custAvatar = state.currentOrder?.customer?.avatar || '🍱';
    const customLabel = isOrderMatch
      ? `${custAvatar} 上菜成功！+${gainedPts}`
      : isWildMatch
        ? (matchedNormalType === WILD_TYPE_ID ? `🌟 三连金箔！+${gainedPts}` : `✨ 金箔三贯！+${gainedPts}`)
        : `🍣 招牌三贯盛！+${gainedPts}`;

    if (isOrderMatch && els.orderTicket) {
      els.orderTicket.classList.remove('order-celebrate');
      void els.orderTicket.offsetWidth;
      els.orderTicket.classList.add('order-celebrate');
    }

    setTimeout(() => {
      matchedTriple.forEach(id => state.inFlightIds.delete(id));
      if (isWildMatch && wildPullType && !isWildType(wildPullType)) {
        pullHiddenPartnerForWild(wildPullType, midSlotIdx);
      }
      renderDock(false);
      sound.playMatch(isOrderMatch ? Math.max(2, state.combo) : (isWildMatch ? Math.max(3, state.combo) : state.combo));
      spawnMatchParticles(midSlotIdx, accent, state.combo, gainedPts, customLabel);

      setTimeout(() => {
        const prevAvatar = state.currentOrder?.customer?.avatar || null;
        matchedTriple.forEach(id => {
          const tileObj = getTileById(id);
          if (tileObj) tileObj.status = 'cleared';
          state.matchingIds.delete(id);
          const idx = state.dock.indexOf(id);
          if (idx !== -1) state.dock.splice(idx, 1);
        });

        // Empty plates drop into the 5-plate Bikkura-Pon Gachapon chute!
        addGachaPlates(isOrderMatch ? 2 : 1);

        // Refresh Customer Order (always new customer after order clear, or refresh if triple exhausted a required dish)
        if (isOrderMatch || !isOrderStillFulfillable(state.currentOrder)) {
          generateNextOrder(prevAvatar);
        }

        renderDock(true);
        updateGameHUD();
        checkVictoryOrFail();

        // Chain check: if plates already sitting on the wooden table fulfill the brand-new order, auto-serve!
        if (!state.gameOver && state.currentOrder) {
          setTimeout(() => {
            if (!state.gameOver && state.matchingIds.size === 0) {
              processDockMatches(null);
            }
          }, 220);
        }
      }, 280);
    }, 200);
  } else {
    const activeCount = getActiveDockCount();
    if (activeCount === DOCK_CAPACITY - 1) {
      sound.playWarning();
    } else if (activeCount >= DOCK_CAPACITY) {
      setTimeout(() => checkVictoryOrFail(), 250);
    }
  }
}

function checkVictoryOrFail() {
  if (state.gameOver) return;

  const remainingNormal = state.tiles.filter(t => t.status !== 'cleared' && !isWildType(t.type) && !isCardPlate(t.type)).length;
  if (remainingNormal === 0) {
    // Clean up any leftover card plates on belt before victory
    state.tiles
      .filter(t => t.status !== 'cleared' && isCardPlate(t.type))
      .forEach(c => {
        c.status = 'cleared';
        removeTileFromBeltDom(c.id);
      });
    const leftoverWilds = state.tiles.filter(t => t.status !== 'cleared' && isWildType(t.type));
    if (leftoverWilds.length > 0) {
      leftoverWilds.forEach(w => {
        if (w.status === 'belt') removeTileFromBeltDom(w.id);
        w.status = 'cleared';
        const dIdx = state.dock.indexOf(w.id);
        if (dIdx !== -1) state.dock.splice(dIdx, 1);
      });
      addRunScore(leftoverWilds.length * 300);
      syncBoardStates();
      renderDock(false);
      updateGameHUD();
    }
    state.gameOver = true;
    sound.playWin();
    if (state.stage === 1) {
      showStage1ClearModal();
    } else {
      showStage2VictoryModal();
    }
    return;
  }

  if (getActiveDockCount() >= DOCK_CAPACITY && state.matchingIds.size === 0) {
    // Stage 1 is a guaranteed-win onboarding stage: auto-assist clears a pair cleanly so players ALWAYS reach Stage 2!
    if (state.stage === 1) {
      const groups = {};
      for (const id of state.dock) {
        const t = getTileById(id);
        if (t && !isWildType(t.type)) {
          if (!groups[t.type]) groups[t.type] = [];
          groups[t.type].push(id);
        }
      }
      const pairType = Object.keys(groups).find(k => groups[k].length >= 2);
      if (pairType) {
        const pairIds = groups[pairType].slice(0, 2);
        const firstSlot = Math.max(0, state.dock.indexOf(pairIds[0]));
        pairIds.forEach((id) => {
          const idx = state.dock.indexOf(id);
          if (idx !== -1) state.dock.splice(idx, 1);
          const t = getTileById(id);
          if (t) t.status = 'cleared';
        });
        pullHiddenPartnerForWild(pairType, firstSlot);
        const typeInfo = getTileType(pairType);
        addRunScore(150);
        sound.playMatch(2);
        spawnMatchParticles(firstSlot, typeInfo.accent, 2, 150, '✨ 大将神助攻！');
        showToast('✨ 引导护航！帮你凑齐消掉一组！');
        if (!isOrderStillFulfillable(state.currentOrder)) generateNextOrder();
        renderDock(true);
        updateGameHUD();
        checkVictoryOrFail();
        return;
      }
    }

    state.gameOver = true;
    sound.playFail();
    showGameOverModal();
  }
}

// ================= GACHAPON CAPSULE POWER-UP CARDS (撤回卡 / 洗牌卡 / 万能卡) =================
function consumeActiveCardPlate() {
  if (state.gachaReady > 0) {
    state.gachaReady = Math.max(0, state.gachaReady - 1);
    renderGachaUI();
  }
  if (!state.activeCardPlateId) return;
  const cardTile = getTileById(state.activeCardPlateId);
  if (cardTile) {
    cardTile.status = 'cleared';
    removeTileFromBeltDom(cardTile.id);
  }
  state.activeCardPlateId = null;
}

function useFlowCard(cardKey) {
  if (state.gameOver) return;
  if (cardKey === 'wild') {
    if (getActiveDockCount() >= DOCK_CAPACITY) {
      showToast(TEXT.toastNoWildSpace);
      return;
    }
    consumeActiveCardPlate();
    closeModal('modal-card-pick');
    sound.playItem();

    const wildTile = {
      id: `wild_card_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      type: WILD_TYPE_ID,
      gx: 0,
      gy: 0,
      layer: 0,
      rot: 0,
      deck: 'wild_card',
      status: 'dock',
    };
    state.tiles.push(wildTile);
    state.history.push({ tileId: wildTile.id, from: 'wild_card' });

    const insertIdx = insertIntoDock(wildTile.id);
    animateFlyToDock(els.btnGachaMachine || els.conveyorTrack, wildTile.id, WILD_TYPE_ID, 0, insertIdx);
    renderDock(true);
    updateGameHUD();
    showToast(TEXT.toastWildUsed);
    processDockMatches(WILD_TYPE_ID);
    return;
  }

  if (cardKey === 'undo') {
    let undone = 0;
    for (let step = 0; step < 2; step++) {
      let moveIdx = -1;
      for (let i = state.history.length - 1; i >= 0; i--) {
        const m = state.history[i];
        if (state.dock.includes(m.tileId) && !state.matchingIds.has(m.tileId)) {
          moveIdx = i;
          break;
        }
      }
      if (moveIdx === -1) break;
      const [move] = state.history.splice(moveIdx, 1);
      const dockIdx = state.dock.indexOf(move.tileId);
      if (dockIdx !== -1) state.dock.splice(dockIdx, 1);

      const tile = getTileById(move.tileId);
      if (tile) {
        if (move.from === 'wild_card') {
          tile.status = 'cleared';
        } else if (move.from === 'belt') {
          tile.status = 'belt';
          addTileToBeltDom(tile, true);
        } else {
          tile.status = 'board';
        }
      }
      undone++;
    }
    if (undone === 0) {
      showToast(TEXT.toastNoUndo);
      return;
    }
    consumeActiveCardPlate();
    closeModal('modal-card-pick');
    sound.playItem();
    syncBoardStates();
    renderDock(true);
    updateGameHUD();
    showToast(`↩️ 已撤回最后 ${undone} 盘！`);
    return;
  }

  if (cardKey === 'shuffle') {
    const shuffleTargets = state.tiles.filter(
      t => (t.status === 'board' || t.status === 'belt') && !isCardPlate(t.type)
    );
    if (shuffleTargets.length < 2) {
      showToast(TEXT.toastNoBoard);
      return;
    }
    consumeActiveCardPlate();
    closeModal('modal-card-pick');

    const types = shuffleTargets.map(t => t.type);
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }
    shuffleTargets.forEach((tile, idx) => {
      tile.type = types[idx];
      if (tile.status === 'board') {
        const el = state.boardDomMap.get(tile.id);
        if (el) el.classList.toggle('is-wild', isWildType(tile.type));
      } else if (tile.status === 'belt') {
        const entry = state.beltDomMap.get(tile.id);
        if (entry) {
          const typeInfo = getTileType(tile.type);
          entry.el.classList.toggle('is-wild', isWildType(tile.type));
          const inner = entry.el.querySelector('.tile-inner');
          if (inner) {
            inner.style.background = typeInfo.bg;
            inner.innerHTML = typeInfo.svg;
          }
        }
      }
    });

    sound.playItem();

    const boardRect = els.board.getBoundingClientRect();
    const cx = boardRect.left + boardRect.width / 2;
    const cy = boardRect.top + boardRect.height / 2;

    shuffleTargets.filter(t => t.status === 'board').forEach((tile) => {
      const el = state.boardDomMap.get(tile.id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = (cx - (rect.left + rect.width / 2)) * 0.62;
      const dy = (cy - (rect.top + rect.height / 2)) * 0.62;
      const typeInfo = getTileType(tile.type);
      const elev = getTileElevationPx(tile);

      if (typeof el.animate === 'function') {
        const animIn = el.animate(
          [
            { transform: `translateY(${elev}px) rotate(0deg) scale(1)` },
            { transform: `translate(${dx}px, ${dy + elev}px) rotate(16deg) scale(0.76)` },
          ],
          { duration: 190, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }
        );
        animIn.onfinish = () => {
          const inner = el.querySelector('.tile-inner');
          if (inner) {
            inner.style.background = typeInfo.bg;
            inner.innerHTML = typeInfo.svg;
          }
          el.animate(
            [
              { transform: `translate(${dx}px, ${dy + elev}px) rotate(-12deg) scale(0.76)` },
              { transform: `translateY(${elev}px) rotate(0deg) scale(1)` },
            ],
            { duration: 280, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' }
          ).onfinish = () => {
            el.getAnimations().forEach(a => a.cancel());
          };
        };
      } else {
        const inner = el.querySelector('.tile-inner');
        if (inner) {
          inner.style.background = typeInfo.bg;
          inner.innerHTML = typeInfo.svg;
        }
      }
    });

    updateGameHUD();
    showToast('🔀 已重洗全场牌面！');
  }
}

function returnDockTilesToBelt(count) {
  const movable = state.dock.filter(id => !state.matchingIds.has(id)).slice(-count);
  movable.forEach((id) => {
    const idx = state.dock.indexOf(id);
    if (idx !== -1) state.dock.splice(idx, 1);
    const tile = getTileById(id);
    if (tile) {
      tile.status = 'belt';
      addTileToBeltDom(tile, true);
    }
  });
  return movable.length;
}

function shuffleBoardAndBeltFree() {
  const shuffleTargets = state.tiles.filter(
    t => (t.status === 'board' || t.status === 'belt') && !isCardPlate(t.type)
  );
  if (shuffleTargets.length < 2) return;
  const types = shuffleTargets.map(t => t.type);
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }
  shuffleTargets.forEach((tile, idx) => {
    tile.type = types[idx];
    const typeInfo = getTileType(tile.type);
    if (tile.status === 'board') {
      const el = state.boardDomMap.get(tile.id);
      if (el) {
        el.classList.toggle('is-wild', isWildType(tile.type));
        const inner = el.querySelector('.tile-inner');
        if (inner) inner.innerHTML = typeInfo.svg;
      }
    } else if (tile.status === 'belt') {
      const entry = state.beltDomMap.get(tile.id);
      if (entry) {
        entry.el.classList.toggle('is-wild', isWildType(tile.type));
        const inner = entry.el.querySelector('.tile-inner');
        if (inner) inner.innerHTML = typeInfo.svg;
      }
    }
  });
}

function reviveWithCard(cardType) {
  if (state.reviveUsed) return;
  state.reviveUsed = true;
  state.gameOver = false;
  save.stats.revivesUsed = (save.stats.revivesUsed || 0) + 1;
  writeSave();
  closeModal('modal-gameover');

  if (cardType === 'wild_clear') {
    // Find any pair in the dock and clear it immediately (+ pull its 3rd partner to keep exact /3 parity!)
    const groups = {};
    for (const id of state.dock) {
      if (state.matchingIds.has(id)) continue;
      const t = getTileById(id);
      if (t && !isWildType(t.type)) {
        if (!groups[t.type]) groups[t.type] = [];
        groups[t.type].push(id);
      }
    }
    const pairType = Object.keys(groups).find(k => groups[k].length >= 2);
    if (pairType) {
      const pairIds = groups[pairType].slice(0, 2);
      const firstSlot = Math.max(0, state.dock.indexOf(pairIds[0]));
      pairIds.forEach((id) => {
        const idx = state.dock.indexOf(id);
        if (idx !== -1) state.dock.splice(idx, 1);
        const t = getTileById(id);
        if (t) t.status = 'cleared';
      });
      pullHiddenPartnerForWild(pairType, firstSlot);
      const typeInfo = getTileType(pairType);
      addRunScore(200);
      sound.playMatch(2);
      spawnMatchParticles(firstSlot, typeInfo.accent, 2, 200, '✨ 万能消组复活！');
      showToast('✨ 万能消组卡生效，已复活！');
    } else {
      // Fallback if all 6 plates in dock are distinct: free 2 slots + gift 1 ready Gachapon capsule!
      returnDockTilesToBelt(2);
      state.gachaReady += 1;
      renderGachaUI();
      sound.playItem();
      showToast('🎰 腾出 2 格并获赠 1 颗扭蛋！');
    }
  } else if (cardType === 'shuffle_rescue') {
    returnDockTilesToBelt(2);
    shuffleBoardAndBeltFree();
    sound.playItem();
    showToast('🔀 已腾出 2 格并全场洗牌复活！');
  } else {
    returnDockTilesToBelt(3);
    sound.playItem();
    showToast('🧹 已腾出 3 个空位复活！');
  }

  if (!isOrderStillFulfillable(state.currentOrder)) generateNextOrder();
  renderDock(true);
  updateGameHUD();
  checkVictoryOrFail();
}

// ================= RESULT MODALS =================
function showStage1ClearModal() {
  addRunScore(500);
  save.stats.stage1Clears = (save.stats.stage1Clears || 0) + 1;
  writeSave();
  awardTodayMedal('silver');

  // Stage 1 clear -> Stage 2 (keep runScore, random fresh layout!)
  const genPreview = state.shape;
  $('stage1-clear-desc').innerHTML = `过关奖励 <strong>+500 分</strong>！<br>接下来进入第2关，冲击更高分！`;
  $('next-stage-name').textContent = '随机和风阵型';
  openModal('modal-stage1-clear');
}

function showGameOverModal() {
  const remaining = state.tiles.filter(t => t.status !== 'cleared' && !isCardPlate(t.type)).length;
  const { rank } = buildPersonalRanking(save.profile, save.stats);
  $('gameover-desc').textContent = `就差最后 ${remaining} 盘寿司！当前个人排名：第 ${rank} 名`;

  $('gameover-stats').innerHTML = `
    <div class="stat-box">
      <div class="stat-label">本局得分</div>
      <div class="stat-val">${state.runScore.toLocaleString()} 分</div>
    </div>
    <div class="stat-box">
      <div class="stat-label">历史最高分</div>
      <div class="stat-val">${(save.stats.highScore || 0).toLocaleString()} 分</div>
    </div>
  `;

  const reviveSection = $('revive-cards-section');
  if (reviveSection) {
    reviveSection.style.display = state.reviveUsed ? 'none' : 'flex';
  }
  updateHomeUI();
  openModal('modal-gameover');
}

function showStage2VictoryModal() {
  const elapsedSec = Math.max(1, Math.round((Date.now() - state.startTime) / 1000));
  const speedBonus = Math.max(0, (300 - elapsedSec) * 10);
  const unusedItems = state.items.undo + state.items.shuffle + state.items.wild;
  const itemBonus = unusedItems * 300;
  const clearBonus = 3000 + speedBonus + itemBonus;

  addRunScore(clearBonus);
  save.stats.stage2Clears = (save.stats.stage2Clears || 0) + 1;
  if (elapsedSec <= 180) {
    save.stats.speedClears = (save.stats.speedClears || 0) + 1;
  }
  writeSave();
  awardTodayMedal('gold');

  const { rank, totalPlayers } = buildPersonalRanking(save.profile, save.stats);
  const min = Math.floor(elapsedSec / 60);
  const sec = String(elapsedSec % 60).padStart(2, '0');

  $('victory-score-box').innerHTML = `
    <div style="font-size:12px;color:#8a6427">本局总分（含通关奖励 +${clearBonus.toLocaleString()}）</div>
    <div style="font-size:24px;color:#c9202e;margin-top:2px">${state.runScore.toLocaleString()} 分</div>
  `;

  $('victory-rank-msg').textContent = `个人榜第 ${rank} 名 / ${totalPlayers} 人（历史最高：${save.stats.highScore.toLocaleString()} 分）`;

  $('victory-stats').innerHTML = `
    <div class="stat-box">
      <div class="stat-label">通关用时</div>
      <div class="stat-val">${min}:${sec}</div>
    </div>
    <div class="stat-box">
      <div class="stat-label">最高连消</div>
      <div class="stat-val">${state.maxCombo}</div>
    </div>
  `;

  updateHomeUI();
  openModal('modal-victory');
}

// ================= EVENT WIRING =================
function syncAudioButtons() {
  const icon = sound.soundEnabled ? '🔊' : '🔇';
  ['btn-sound-home', 'btn-sound-game'].forEach(id => {
    const b = $(id);
    if (!b) return;
    b.textContent = icon;
    b.classList.toggle('muted', !sound.soundEnabled);
  });
}

function bindEvents() {
  document.addEventListener('pointerdown', () => sound.unlock(), { once: true });

  const toggleSound = () => {
    sound.toggleSound();
    syncAudioButtons();
  };
  $('btn-sound-home').addEventListener('click', toggleSound);
  $('btn-sound-game').addEventListener('click', toggleSound);

  // Gentle slow-down when hovering/touching the conveyor belt for comfy tapping
  els.conveyorTrack.addEventListener('pointerenter', () => { state.beltHovering = true; });
  els.conveyorTrack.addEventListener('pointerleave', () => { state.beltHovering = false; });

  $('btn-start-game').addEventListener('click', () => {
    sound.playTap();
    startRun(1, false);
  });

  const openRank = () => {
    sound.playTap();
    renderRankingModal();
    openModal('modal-ranking');
  };
  $('btn-open-ranking').addEventListener('click', openRank);
  if (els.btnGachaMachine) {
    els.btnGachaMachine.addEventListener('click', openGachaModal);
  }
  $('btn-win-ranking').addEventListener('click', () => {
    closeModal('modal-victory');
    openRank();
  });

  $('btn-open-collection').addEventListener('click', () => {
    sound.playTap();
    renderCollectionModal();
    openModal('modal-collection');
  });

  $('btn-back-home').addEventListener('click', () => {
    sound.playTap();
    updateHomeUI();
    switchView('home');
  });

  document.querySelectorAll('[data-flow-card]').forEach(btn => {
    btn.addEventListener('click', () => {
      useFlowCard(btn.getAttribute('data-flow-card'));
    });
  });

  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.playTap();
      closeModal(btn.getAttribute('data-close'));
    });
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay && ['modal-ranking', 'modal-collection', 'modal-card-pick'].includes(overlay.id)) {
        closeModal(overlay.id);
      }
    });
  });

  $('btn-go-stage2').addEventListener('click', () => {
    sound.playTap();
    startRun(2, true);
  });

  document.querySelectorAll('[data-revive-card]').forEach(btn => {
    btn.addEventListener('click', () => {
      reviveWithCard(btn.getAttribute('data-revive-card'));
    });
  });

  $('btn-retry').addEventListener('click', () => {
    sound.playTap();
    if (state.stage === 2) {
      save.stats.totalRuns = (save.stats.totalRuns || 0) + 1;
      writeSave();
    }
    startRun(state.stage, false);
  });

  $('btn-fail-home').addEventListener('click', () => {
    sound.playTap();
    closeModal('modal-gameover');
    updateHomeUI();
    switchView('home');
  });

  $('btn-play-again').addEventListener('click', () => {
    sound.playTap();
    startRun(2, false);
  });

  $('btn-win-home').addEventListener('click', () => {
    sound.playTap();
    closeModal('modal-victory');
    updateHomeUI();
    switchView('home');
  });
}

// ================= BOOTSTRAP =================
function init() {
  initSakuraPetals();
  bindEvents();
  syncAudioButtons();
  updateHomeUI();
  startBeltLoop();
  window.addEventListener('resize', () => syncUnifiedPlateSize());
}

init();
