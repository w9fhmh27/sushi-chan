// 16 Studio-Painted 3D Kawaii Kaiten-Zushi Icons (12 Classic Sushi + 4 Japanese Desserts)
// + 1 Royal Golden-Leaf Crown Wild Sushi (万能百搭牌)
// High-resolution transparent RGBA PNGs rendered on unified glossy pure-white porcelain plates!

export const WILD_TYPE_ID = 'wild_sushi';

function makeArtImg(id, name) {
  return `<img class="tile-art" src="assets/icons/${id}.png" alt="${name}" draggable="false" />`;
}

export const WILD_TILE = {
  id: WILD_TYPE_ID,
  name: '金箔王冠寿司（万能）',
  isWild: true,
  accent: '#ffb703',
  bg: '#ffffff',
  img: 'assets/icons/wild_sushi.png',
  svg: makeArtImg('wild_sushi', '金箔王冠寿司（万能）'),
};

export const TILE_TYPES = [
  {
    id: 'maguro',
    name: '金枪鱼握寿司',
    accent: '#c9182b',
    bg: '#ffffff',
    img: 'assets/icons/maguro.png',
    svg: makeArtImg('maguro', '金枪鱼握寿司'),
  },
  {
    id: 'salmon',
    name: '三文鱼握寿司',
    accent: '#ffa229',
    bg: '#ffffff',
    img: 'assets/icons/salmon.png',
    svg: makeArtImg('salmon', '三文鱼握寿司'),
  },
  {
    id: 'tamago',
    name: '玉子烧寿司',
    accent: '#f4c430',
    bg: '#ffffff',
    img: 'assets/icons/tamago.png',
    svg: makeArtImg('tamago', '玉子烧寿司'),
  },
  {
    id: 'ebi',
    name: '元气甜虾寿司',
    accent: '#ff85a2',
    bg: '#ffffff',
    img: 'assets/icons/ebi.png',
    svg: makeArtImg('ebi', '元气甜虾寿司'),
  },
  {
    id: 'ikura',
    name: '鲑鱼籽军舰',
    accent: '#ff6b35',
    bg: '#ffffff',
    img: 'assets/icons/ikura.png',
    svg: makeArtImg('ikura', '鲑鱼籽军舰'),
  },
  {
    id: 'uni',
    name: '黄金海胆军舰',
    accent: '#f5a623',
    bg: '#ffffff',
    img: 'assets/icons/uni.png',
    svg: makeArtImg('uni', '黄金海胆军舰'),
  },
  {
    id: 'kappa_maki',
    name: '翡翠黄瓜卷',
    accent: '#40916c',
    bg: '#ffffff',
    img: 'assets/icons/kappa_maki.png',
    svg: makeArtImg('kappa_maki', '翡翠黄瓜卷'),
  },
  {
    id: 'california',
    name: '加州反转卷',
    accent: '#ff924c',
    bg: '#ffffff',
    img: 'assets/icons/california.png',
    svg: makeArtImg('california', '加州反转卷'),
  },
  {
    id: 'inari',
    name: '豆皮稻荷寿司',
    accent: '#d98a36',
    bg: '#ffffff',
    img: 'assets/icons/inari.png',
    svg: makeArtImg('inari', '豆皮稻荷寿司'),
  },
  {
    id: 'unagi',
    name: '炭烤鳗鱼寿司',
    accent: '#9c5228',
    bg: '#ffffff',
    img: 'assets/icons/unagi.png',
    svg: makeArtImg('unagi', '炭烤鳗鱼寿司'),
  },
  {
    id: 'tako',
    name: '软萌章鱼寿司',
    accent: '#9b5de5',
    bg: '#ffffff',
    img: 'assets/icons/tako.png',
    svg: makeArtImg('tako', '软萌章鱼寿司'),
  },
  {
    id: 'saba',
    name: '青花鱼握寿司',
    accent: '#3b82d6',
    bg: '#ffffff',
    img: 'assets/icons/saba.png',
    svg: makeArtImg('saba', '青花鱼握寿司'),
  },
  {
    id: 'daigaku_imo',
    name: '蜜汁大学芋（烤红薯）',
    accent: '#a83b6e',
    bg: '#ffffff',
    img: 'assets/icons/daigaku_imo.png',
    svg: makeArtImg('daigaku_imo', '蜜汁大学芋（烤红薯）'),
  },
  {
    id: 'matcha_parfait',
    name: '宇治抹茶圣代',
    accent: '#4caf68',
    bg: '#ffffff',
    img: 'assets/icons/matcha_parfait.png',
    svg: makeArtImg('matcha_parfait', '宇治抹茶圣代'),
  },
  {
    id: 'ichigo_daifuku',
    name: '草莓大福',
    accent: '#ff4769',
    bg: '#ffffff',
    img: 'assets/icons/ichigo_daifuku.png',
    svg: makeArtImg('ichigo_daifuku', '草莓大福'),
  },
  {
    id: 'purin',
    name: '焦糖布丁',
    accent: '#d97724',
    bg: '#ffffff',
    img: 'assets/icons/purin.png',
    svg: makeArtImg('purin', '焦糖布丁'),
  },
];

export function isWildType(id) {
  return id === WILD_TYPE_ID;
}

export function getTileType(id) {
  if (id === WILD_TYPE_ID) return WILD_TILE;
  return TILE_TYPES.find(t => t.id === id) || TILE_TYPES[0];
}
