// Individual Player Ranking Rivals (寿司酱)

export const RIVAL_PLAYERS = [
  { id: 'r1',  name: '板前总大将',   avatar: '👑', score: 28400, clears: 14, bestCombo: 9 },
  { id: 'r2',  name: '蓝鳍金枪鱼王', avatar: '🍣', score: 24150, clears: 11, bestCombo: 8 },
  { id: 'r3',  name: '三文鱼狂热粉', avatar: '🐟', score: 19800, clears: 9,  bestCombo: 7 },
  { id: 'r4',  name: '黄金海胆控',   avatar: '🍥', score: 16500, clears: 7,  bestCombo: 7 },
  { id: 'r5',  name: '元气甜虾侠',   avatar: '🍤', score: 13900, clears: 6,  bestCombo: 6 },
  { id: 'r6',  name: '炭烤鳗鱼酱',   avatar: '🥢', score: 11600, clears: 5,  bestCombo: 6 },
  { id: 'r7',  name: '玉子烧达人',   avatar: '🍙', score: 9450,  clears: 4,  bestCombo: 5 },
  { id: 'r8',  name: '回转带收割机', avatar: '🍣', score: 7800,  clears: 3,  bestCombo: 5 },
  { id: 'r9',  name: '软萌章鱼烧',   avatar: '🐙', score: 6300,  clears: 2,  bestCombo: 5 },
  { id: 'r10', name: '手卷大师兄',   avatar: '🍙', score: 4950,  clears: 2,  bestCombo: 4 },
  { id: 'r11', name: '加州卷小妹',   avatar: '🦀', score: 3800,  clears: 1,  bestCombo: 4 },
  { id: 'r12', name: '热茶慢悠悠',   avatar: '🍵', score: 2850,  clears: 1,  bestCombo: 3 },
  { id: 'r13', name: '青花鱼食客',   avatar: '🐟', score: 2100,  clears: 0,  bestCombo: 3 },
  { id: 'r14', name: '玉米军舰党',   avatar: '🍣', score: 1450,  clears: 0,  bestCombo: 3 },
  { id: 'r15', name: '豆皮稻荷君',   avatar: '🍙', score: 950,   clears: 0,  bestCombo: 2 },
  { id: 'r16', name: '寿司店萌新',   avatar: '🥢', score: 450,   clears: 0,  bestCombo: 1 },
];

export function buildPersonalRanking(playerProfile, stats) {
  const you = {
    id: 'you',
    isMe: true,
    name: playerProfile.name || '小寿司',
    avatar: playerProfile.avatar || '🍣',
    score: stats.highScore || 0,
    clears: stats.stage2Clears || 0,
    bestCombo: stats.bestCombo || 0,
  };

  const all = [...RIVAL_PLAYERS.map(r => ({ ...r, isMe: false })), you];
  all.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.isMe) return -1;
    if (b.isMe) return 1;
    return b.clears - a.clears;
  });

  const myIndex = all.findIndex(p => p.isMe);
  const above = myIndex > 0 ? all[myIndex - 1] : null;

  return {
    list: all,
    rank: myIndex + 1,
    totalPlayers: all.length,
    me: all[myIndex],
    above,
  };
}
