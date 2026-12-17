// 15 100% Kawaii Sushi Varieties + 1 Golden Leaf Wild Sushi (万能百搭牌)!
// ZERO black/charcoal anywhere! Roasted nori uses fresh emerald-forest green (#347552),
// outlines & eyes use warm cocoa-chestnut (#6b442a) for a bright, auspicious, appetizing palette!

export const WILD_TYPE_ID = 'wild_sushi';

export const WILD_TILE = {
  id: WILD_TYPE_ID,
  name: '金箔王冠寿司（万能）',
  isWild: true,
  accent: '#ffb703',
  bg: '#ffffff',
  svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 17 L11 13 L13 17 L17 19 L13 21 L11 25 L9 21 L5 19 Z" fill="#ffd95a"/>
    <path d="M53 15 L54.5 12 L56 15 L59 16.5 L56 18 L54.5 21 L53 18 L50 16.5 Z" fill="#ffd95a"/>
    <path d="M22 18 L24 8 L30 13 L32 6 L34 13 L40 8 L42 18 Z" fill="#ffdf4d" stroke="#8a5614" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="32" cy="14" r="2.2" fill="#e63946"/>
    <rect x="12" y="33" width="40" height="21" rx="10" fill="#fffdf9" stroke="#8a5614" stroke-width="2.2"/>
    <path d="M8 34 C8 20 20 16 32 16 C44 16 56 20 56 34 C56 38 48 39 32 39 C16 39 8 38 8 34 Z" fill="#ffcf40" stroke="#8a5614" stroke-width="2.2"/>
    <path d="M18 22 Q21 28 20 35" fill="none" stroke="#fff7cc" stroke-width="3" stroke-linecap="round"/>
    <path d="M31 19 Q34 27 33 36" fill="none" stroke="#fff7cc" stroke-width="3" stroke-linecap="round"/>
    <path d="M44 22 Q46 28 45 35" fill="none" stroke="#fff7cc" stroke-width="3" stroke-linecap="round"/>
    <path d="M21 43 Q24 40 27 43" fill="none" stroke="#6b442a" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M37 43 Q40 40 43 43" fill="none" stroke="#6b442a" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="18" cy="46" rx="3" ry="1.7" fill="#ff8fa3" opacity="0.85"/>
    <ellipse cx="46" cy="46" rx="3" ry="1.7" fill="#ff8fa3" opacity="0.85"/>
    <rect x="21" y="45.5" width="22" height="11.5" rx="5.5" fill="#e63946" stroke="#8a5614" stroke-width="1.8"/>
    <text x="32" y="54" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fffdf5">万能</text>
  </svg>`
};

export const TILE_TYPES = [
  {
    id: 'maguro',
    name: '金枪鱼握寿司',
    accent: '#c9182b',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="53" rx="22" ry="4.5" fill="#f3d4d8" opacity="0.7"/>
      <rect x="13" y="30" width="38" height="22" rx="11" fill="#fffdf9" stroke="#7a5238" stroke-width="2.2"/>
      <!-- Deep velvety ruby-crimson Tuna (unmistakably DARK RED, smooth glossy finish!) -->
      <path d="M9 32 C9 16 21 12 32 12 C43 12 55 16 55 32 C55 36.5 47 37.5 32 37.5 C17 37.5 9 36.5 9 32 Z" fill="#c9182b" stroke="#7a0d1b" stroke-width="2.2"/>
      <!-- Smooth ruby gloss highlight (NO tiger stripes so it never looks like Salmon!) -->
      <path d="M18 19 Q32 14 46 19" fill="none" stroke="#ff6b7d" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
      <ellipse cx="22" cy="22" rx="5.5" ry="2.2" fill="#ffffff" opacity="0.42" transform="rotate(-12 22 22)"/>
      <circle cx="24" cy="43" r="2.4" fill="#6b442a"/>
      <circle cx="40" cy="43" r="2.4" fill="#6b442a"/>
      <circle cx="23.2" cy="42.1" r="0.9" fill="#fff"/>
      <circle cx="39.2" cy="42.1" r="0.9" fill="#fff"/>
      <ellipse cx="19" cy="46" rx="3.2" ry="1.8" fill="#ff9eb5" opacity="0.82"/>
      <ellipse cx="45" cy="46" rx="3.2" ry="1.8" fill="#ff9eb5" opacity="0.82"/>
      <path d="M29 45 Q32 48.5 35 45" fill="none" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'salmon',
    name: '三文鱼握寿司',
    accent: '#ffa229',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="53" rx="22" ry="4.5" fill="#f7e6cc" opacity="0.7"/>
      <rect x="13" y="31" width="38" height="21" rx="10.5" fill="#fffdf9" stroke="#7a5238" stroke-width="2.2"/>
      <!-- Bright sunny apricot-orange Salmon with BOLD white fat stripes + big onion/mayo crown! -->
      <path d="M9 33 C9 18 21 14 32 14 C43 14 55 18 55 33 C55 37 47 38 32 38 C17 38 9 37 9 33 Z" fill="#ffa333" stroke="#b86214" stroke-width="2.2"/>
      <!-- Bold wide creamy-white tiger stripes -->
      <path d="M14 23 L21 36" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M24 17 L31 36" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M35 17 L42 36" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M45 21 L50 34" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>
      <!-- Signature white onion & lush green scallion topping on top of Salmon! -->
      <ellipse cx="32" cy="14" rx="10" ry="4.2" fill="#ffffff" stroke="#b86214" stroke-width="1.6"/>
      <circle cx="28" cy="13.5" r="3" fill="#52c472" stroke="#2c7a44" stroke-width="1.4"/>
      <circle cx="35.5" cy="13.5" r="3" fill="#6ad686" stroke="#2c7a44" stroke-width="1.4"/>
      <path d="M21 43.5 Q24 40.5 27 43.5" fill="none" stroke="#6b442a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M37 43.5 Q40 40.5 43 43.5" fill="none" stroke="#6b442a" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="19" cy="47" rx="3.2" ry="1.8" fill="#ff9eb5" opacity="0.82"/>
      <ellipse cx="45" cy="47" rx="3.2" ry="1.8" fill="#ff9eb5" opacity="0.82"/>
      <path d="M29.5 46 Q32 49 34.5 46" fill="none" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'tamago',
    name: '玉子烧寿司',
    accent: '#f4c430',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="53" rx="22" ry="4.5" fill="#f0e6c2" opacity="0.7"/>
      <rect x="14" y="33" width="36" height="19" rx="9" fill="#fffdf9" stroke="#8a6544" stroke-width="2.2"/>
      <rect x="10" y="15" width="44" height="22" rx="9" fill="#ffe169" stroke="#a67c1c" stroke-width="2.2"/>
      <ellipse cx="22" cy="20" rx="6" ry="2.2" fill="#ffffff" opacity="0.65"/>
      <!-- Fresh roasted forest-green nori belt (Zero black!) -->
      <rect x="26" y="14" width="12" height="39" rx="2.8" fill="#357a55" stroke="#24593d" stroke-width="2"/>
      <circle cx="19" cy="27" r="2.4" fill="#6b442a"/>
      <circle cx="45" cy="27" r="2.4" fill="#6b442a"/>
      <circle cx="18.2" cy="26.1" r="0.9" fill="#fff"/>
      <circle cx="44.2" cy="26.1" r="0.9" fill="#fff"/>
      <ellipse cx="16.5" cy="31.5" rx="3" ry="1.7" fill="#ff9eb5" opacity="0.85"/>
      <ellipse cx="47.5" cy="31.5" rx="3" ry="1.7" fill="#ff9eb5" opacity="0.85"/>
      <circle cx="32" cy="32" r="2.8" fill="#ff9eb5"/>
    </svg>`
  },
  {
    id: 'ebi',
    name: '元气甜虾寿司',
    accent: '#ff85a2',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="33" width="35" height="19" rx="9.5" fill="#fffdf9" stroke="#7a5238" stroke-width="2.2"/>
      <!-- Prominent bright sakura-pink fan tail sticking up-right -->
      <path d="M43 26 L57 11 C60 17 59 25 55 30 L44 31 Z" fill="#ff668c" stroke="#a63252" stroke-width="2.1" stroke-linejoin="round"/>
      <!-- Soft pastel sakura-pink shrimp body (clearly PINK-WHITE, never close to red Tuna!) -->
      <path d="M8 33 C9 19 21 15 34 17 C43 18 49 23 49 30 C49 35 41 36 28 36 C15 36 8 36 8 33 Z" fill="#ffe0ea" stroke="#b84a6a" stroke-width="2.2"/>
      <path d="M17 20 Q20 27 18 34" fill="none" stroke="#ff7aa0" stroke-width="4" stroke-linecap="round"/>
      <path d="M28 18 Q31 26 29 34" fill="none" stroke="#ff7aa0" stroke-width="4" stroke-linecap="round"/>
      <path d="M39 20 Q41 26 39 33" fill="none" stroke="#ff7aa0" stroke-width="4" stroke-linecap="round"/>
      <circle cx="21" cy="44" r="2.3" fill="#6b442a"/>
      <circle cx="35" cy="44" r="2.3" fill="#6b442a"/>
      <ellipse cx="16.5" cy="46.8" rx="3" ry="1.7" fill="#ff9eb5" opacity="0.8"/>
      <ellipse cx="39.5" cy="46.8" rx="3" ry="1.7" fill="#ff9eb5" opacity="0.8"/>
      <path d="M25.5 46 Q28 49 30.5 46" fill="none" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'ikura',
    name: '鲑鱼籽军舰',
    accent: '#ff6b35',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <!-- Translucent glossy tangerine-coral salmon roe (Ikura) pearls with tiny inner yolk dots -->
      <circle cx="20" cy="24" r="6.2" fill="#ff6a2b" stroke="#c43b10" stroke-width="1.6"/>
      <circle cx="32" cy="18" r="6.6" fill="#ff7838" stroke="#c43b10" stroke-width="1.6"/>
      <circle cx="44" cy="24" r="6.2" fill="#ff6a2b" stroke="#c43b10" stroke-width="1.6"/>
      <circle cx="26" cy="27" r="6.4" fill="#ff8442" stroke="#c43b10" stroke-width="1.6"/>
      <circle cx="38" cy="27" r="6.4" fill="#ff8442" stroke="#c43b10" stroke-width="1.6"/>
      <!-- Translucent golden-amber inner roe nuclei -->
      <circle cx="20.5" cy="25" r="2.2" fill="#d93814" opacity="0.65"/>
      <circle cx="32.5" cy="19" r="2.3" fill="#d93814" opacity="0.65"/>
      <circle cx="44.5" cy="25" r="2.2" fill="#d93814" opacity="0.65"/>
      <circle cx="26.5" cy="28" r="2.2" fill="#d93814" opacity="0.65"/>
      <circle cx="38.5" cy="28" r="2.2" fill="#d93814" opacity="0.65"/>
      <!-- Crisp glassy white pearl highlights -->
      <circle cx="18.2" cy="21.8" r="1.8" fill="#fff6eb"/>
      <circle cx="30" cy="15.8" r="2" fill="#fff6eb"/>
      <circle cx="42.2" cy="21.8" r="1.8" fill="#fff6eb"/>
      <circle cx="24" cy="24.8" r="1.8" fill="#fff6eb"/>
      <circle cx="36" cy="24.8" r="1.8" fill="#fff6eb"/>
      <!-- Crisp green cucumber slice accent peeking on top-right (classic kaiten-zushi Ikura!) -->
      <ellipse cx="45" cy="17" rx="5.5" ry="3.2" fill="#7be090" stroke="#2d7a4a" stroke-width="1.5" transform="rotate(24 45 17)"/>
      <!-- Rich emerald roasted-nori gunkan wrap -->
      <path d="M12 29 Q32 34.5 52 29 L49 52 Q32 57 15 52 Z" fill="#2d6e4e" stroke="#1e4d36" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M16 34 Q32 38.5 48 34" fill="none" stroke="#45946d" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
      <circle cx="25" cy="43" r="2.5" fill="#ffffff"/>
      <circle cx="39" cy="43" r="2.5" fill="#ffffff"/>
      <circle cx="25.5" cy="43" r="1.15" fill="#1e4d36"/>
      <circle cx="39.5" cy="43" r="1.15" fill="#1e4d36"/>
      <ellipse cx="20.5" cy="46.5" rx="3.2" ry="1.8" fill="#ff9eb5" opacity="0.88"/>
      <ellipse cx="43.5" cy="46.5" rx="3.2" ry="1.8" fill="#ff9eb5" opacity="0.88"/>
      <path d="M29.5 46 Q32 49 34.5 46" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'uni',
    name: '黄金海胆军舰',
    accent: '#f5a623',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="24" cy="24" rx="10" ry="7" fill="#f5a623" stroke="#996006" stroke-width="2" transform="rotate(-12 24 24)"/>
      <ellipse cx="40" cy="24" rx="10" ry="7" fill="#ffb833" stroke="#996006" stroke-width="2" transform="rotate(12 40 24)"/>
      <ellipse cx="32" cy="19" rx="11" ry="6.5" fill="#ffc857" stroke="#996006" stroke-width="2"/>
      <circle cx="27" cy="19" r="1.2" fill="#c77d00"/>
      <circle cx="32" cy="17.5" r="1.2" fill="#c77d00"/>
      <circle cx="37" cy="19" r="1.2" fill="#c77d00"/>
      <circle cx="32" cy="12" r="3" fill="#95d5b2" stroke="#3c7d56" stroke-width="1.5"/>
      <!-- Warm emerald-olive roasted nori cup (Zero black!) -->
      <path d="M13 29 Q32 34 51 29 L48 52 Q32 57 16 52 Z" fill="#3a7d58" stroke="#26593d" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M22 43 Q25 40 28 43" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M36 43 Q39 40 42 43" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="20.5" cy="46.5" rx="3.2" ry="1.8" fill="#ff9eb5" opacity="0.88"/>
      <ellipse cx="43.5" cy="46.5" rx="3.2" ry="1.8" fill="#ff9eb5" opacity="0.88"/>
      <path d="M29.5 46 Q32 49 34.5 46" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'kappa_maki',
    name: '翡翠黄瓜卷',
    accent: '#40916c',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <!-- Cheerful 3D angled jade-green cucumber sushi roll (NO black circle ring!) -->
      <ellipse cx="32" cy="52" rx="19" ry="5" fill="#d8f0e0" opacity="0.8"/>
      <!-- Emerald roasted-nori cylinder body -->
      <path d="M13 25 L13 44 C13 51 21 55 32 55 C43 55 51 51 51 44 L51 25 Z" fill="#3a825c" stroke="#255c40" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Cute smiling face on the green nori side -->
      <circle cx="25" cy="43" r="2.3" fill="#ffffff"/>
      <circle cx="39" cy="43" r="2.3" fill="#ffffff"/>
      <circle cx="25.4" cy="43" r="1.1" fill="#255c40"/>
      <circle cx="39.4" cy="43" r="1.1" fill="#255c40"/>
      <ellipse cx="20.5" cy="46" rx="3" ry="1.6" fill="#ff9eb5" opacity="0.9"/>
      <ellipse cx="43.5" cy="46" rx="3" ry="1.6" fill="#ff9eb5" opacity="0.9"/>
      <path d="M29.5 45.5 Q32 48 34.5 45.5" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>
      <!-- Bright creamy rice top cross-section -->
      <ellipse cx="32" cy="24" rx="19" ry="10.5" fill="#ffffff" stroke="#255c40" stroke-width="2.2"/>
      <!-- Crisp bright jade cucumber core (clean cross-section, no eye-like dots!) -->
      <ellipse cx="32" cy="24" rx="10.5" ry="6" fill="#63cf88" stroke="#2d7a4a" stroke-width="1.8"/>
      <ellipse cx="32" cy="24" rx="5.5" ry="3" fill="#ccf5d9"/>
    </svg>`
  },
  {
    id: 'california',
    name: '加州反转卷',
    accent: '#ff924c',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <!-- Cheerful 3D angled inside-out roll dusted with coral orange roe! -->
      <path d="M13 26 L13 44 C13 51 21 55 32 55 C43 55 51 51 51 44 L51 26 Z" fill="#fff8ee" stroke="#c97942" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Orange tobiko sparkles on the white rice side -->
      <circle cx="19" cy="36" r="2.2" fill="#ff7b3b"/>
      <circle cx="45" cy="36" r="2.2" fill="#ff7b3b"/>
      <circle cx="22" cy="48" r="2" fill="#ff7b3b"/>
      <circle cx="42" cy="48" r="2" fill="#ff7b3b"/>
      <!-- Cute smiling face -->
      <circle cx="26" cy="42" r="2.3" fill="#6b442a"/>
      <circle cx="38" cy="42" r="2.3" fill="#6b442a"/>
      <ellipse cx="22" cy="45" rx="2.8" ry="1.5" fill="#ff9eb5" opacity="0.85"/>
      <ellipse cx="42" cy="45" rx="2.8" ry="1.5" fill="#ff9eb5" opacity="0.85"/>
      <path d="M29.8 44.5 Q32 47 34.2 44.5" fill="none" stroke="#6b442a" stroke-width="1.9" stroke-linecap="round"/>
      <!-- Top cross-section: avocado + coral crab + golden egg! -->
      <ellipse cx="32" cy="25" rx="19" ry="10.5" fill="#fffdf8" stroke="#c97942" stroke-width="2.2"/>
      <ellipse cx="32" cy="25" rx="12" ry="6.8" fill="#3d835c"/>
      <circle cx="27" cy="24" r="4.5" fill="#8ee08e"/>
      <circle cx="37" cy="24" r="4.5" fill="#ff6b78"/>
      <circle cx="32" cy="27.5" r="4" fill="#ffe169"/>
    </svg>`
  },
  {
    id: 'inari',
    name: '豆皮稻荷寿司',
    accent: '#d98a36',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <!-- Unmistakable Open-Pocket Japanese Inari-zushi: fluffy white sushi rice brimming out of a folded golden tofu pouch! -->
      <ellipse cx="32" cy="54" rx="22" ry="4.5" fill="#f2e2c6" opacity="0.75"/>
      <!-- Back lip of golden fried tofu pouch -->
      <path d="M12 24 Q14 14 24 14 L40 14 Q50 14 52 24 L52 34 L12 34 Z" fill="#c97a2c" stroke="#854b16" stroke-width="2.1"/>
      <!-- Huge, unmistakable fluffy white sushi rice pillow heaped inside the open pouch -->
      <path d="M13 29 C13 18 22 14 32 14 C42 14 51 18 51 29 C51 35 43 37 32 37 C21 37 13 35 13 29 Z" fill="#fffdf8" stroke="#9e6d3b" stroke-width="2"/>
      <!-- Subtle rice grain texture + toasted sesame specks -->
      <ellipse cx="24" cy="21" rx="2.4" ry="1.3" fill="#f0e4d2" transform="rotate(-18 24 21)"/>
      <ellipse cx="39" cy="20" rx="2.4" ry="1.3" fill="#f0e4d2" transform="rotate(15 39 20)"/>
      <circle cx="29" cy="22" r="1.4" fill="#8c5420"/>
      <circle cx="35.5" cy="23.5" r="1.4" fill="#8c5420"/>
      <circle cx="32" cy="18.5" r="1.3" fill="#8c5420"/>
      <!-- Crisp folded front golden aburaage (fried tofu) pocket with classic rounded corners & seam -->
      <path d="M10 29 Q21 36 32 35 Q43 36 54 29 L52 46 C51 52 43 54 32 54 C21 54 13 52 12 46 Z" fill="#e89e48" stroke="#8a4f18" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Soft fried-tofu puff crease highlights -->
      <path d="M15 33 Q32 39 49 33" fill="none" stroke="#ffd599" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      <circle cx="24" cy="43" r="2.4" fill="#6b442a"/>
      <circle cx="40" cy="43" r="2.4" fill="#6b442a"/>
      <circle cx="23.2" cy="42.1" r="0.9" fill="#fff"/>
      <circle cx="39.2" cy="42.1" r="0.9" fill="#fff"/>
      <ellipse cx="19" cy="46.5" rx="3.2" ry="1.7" fill="#ff9eb5" opacity="0.85"/>
      <ellipse cx="45" cy="46.5" rx="3.2" ry="1.7" fill="#ff9eb5" opacity="0.85"/>
      <path d="M29.5 46 Q32 49 34.5 46" fill="none" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'unagi',
    name: '炭烤鳗鱼寿司',
    accent: '#9c5228',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <!-- Unmistakable Roasted Unagi Nigiri: tapered glossy teriyaki fillet with char-grill stripes + green nori strap! -->
      <ellipse cx="31" cy="53" rx="22" ry="4.5" fill="#eddccc" opacity="0.75"/>
      <!-- Plump white sushi rice base -->
      <rect x="11" y="33" width="38" height="19" rx="9.5" fill="#fffdf9" stroke="#7a5238" stroke-width="2.2"/>
      <!-- Tapered roasted eel fillet extending gracefully past the rice on the right like real Unagi! -->
      <path d="M6 34 C7 18 19 13 33 14 C44 15 53 20 59 31 C55 36 45 38 30 38 C16 38 7 37 6 34 Z" fill="#a85624" stroke="#632d10" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Glossy honey-teriyaki amber highlight + distinct golden sear grill marks -->
      <path d="M14 22 Q29 16 45 21" fill="none" stroke="#e89a56" stroke-width="2.6" stroke-linecap="round" opacity="0.7"/>
      <path d="M15 21 L18 35" stroke="#6e3112" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M23 17 L26 35" stroke="#6e3112" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M40 18 L43 34" stroke="#6e3112" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M48 21 L51 33" stroke="#6e3112" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Golden toasted sesame seeds glistening on the glaze -->
      <ellipse cx="19" cy="24" rx="1.4" ry="2.2" fill="#fff0b8" transform="rotate(20 19 24)"/>
      <ellipse cx="44" cy="24" rx="1.4" ry="2.2" fill="#fff0b8" transform="rotate(-18 44 24)"/>
      <ellipse cx="21" cy="31" rx="1.3" ry="2" fill="#fff0b8" transform="rotate(-15 21 31)"/>
      <!-- Crisp green roasted-nori belt binding the eel to the rice -->
      <rect x="28" y="13.5" width="9" height="39" rx="2.4" fill="#327a52" stroke="#1f5236" stroke-width="1.8"/>
      <!-- Cute kawaii face on the white rice below -->
      <circle cx="20.5" cy="44" r="2.3" fill="#6b442a"/>
      <circle cx="42" cy="44" r="2.3" fill="#6b442a"/>
      <ellipse cx="16.5" cy="46.8" rx="2.8" ry="1.6" fill="#ff9eb5" opacity="0.85"/>
      <ellipse cx="45.5" cy="46.8" rx="2.8" ry="1.6" fill="#ff9eb5" opacity="0.85"/>
    </svg>`
  },
  {
    id: 'tako',
    name: '软萌章鱼寿司',
    accent: '#9b5de5',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <rect x="13" y="31" width="38" height="21" rx="10" fill="#fffdf9" stroke="#7a527a" stroke-width="2.2"/>
      <path d="M9 32 C10 17 21 13 32 13 C43 13 54 17 55 32 Q49 38 43 34 Q37 38 32 34 Q27 38 21 34 Q15 38 9 32 Z" fill="#fff7fc" stroke="#7a4c94" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M10 28 C12 16 22 13 32 13 C42 13 52 16 54 28 C48 22 16 22 10 28 Z" fill="#b06fd9"/>
      <circle cx="20" cy="28" r="2.2" fill="#e6c2ff"/>
      <circle cx="32" cy="27" r="2.4" fill="#e6c2ff"/>
      <circle cx="44" cy="28" r="2.2" fill="#e6c2ff"/>
      <circle cx="24" cy="44" r="2.3" fill="#6b442a"/>
      <circle cx="40" cy="44" r="2.3" fill="#6b442a"/>
      <ellipse cx="19" cy="47" rx="3" ry="1.7" fill="#ff9eb5" opacity="0.82"/>
      <ellipse cx="45" cy="47" rx="3" ry="1.7" fill="#ff9eb5" opacity="0.82"/>
      <path d="M29.5 46 Q32 49 34.5 46" fill="none" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'saba',
    name: '青花鱼握寿司',
    accent: '#3b82d6',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <!-- Unmistakable Silver-Skinned Saba (Mackerel) Nigiri: sleek fish fillet + wavy cobalt mackerel stripes + shiso & ginger! -->
      <ellipse cx="32" cy="53" rx="22" ry="4.5" fill="#d9e8f7" opacity="0.75"/>
      <!-- White sushi rice cushion -->
      <rect x="12" y="33" width="40" height="19" rx="9.5" fill="#fffdf9" stroke="#486e9e" stroke-width="2.2"/>
      <!-- Sleek tapered silvery mackerel fish fillet -->
      <path d="M7 33 C9 19 20 14 33 14 C45 14 55 19 57 32 C55 37 45 38 32 38 C18 38 8 37 7 33 Z" fill="#e6f2ff" stroke="#2e588a" stroke-width="2.2"/>
      <!-- Cobalt-blue iridescent mackerel dorsal band across the upper half -->
      <path d="M10 26 C14 16 23 14 33 14 C44 14 52 18 55 26 C46 29 19 29 10 26 Z" fill="#468be0"/>
      <!-- Signature wavy mackerel tiger stripes along the cobalt skin -->
      <path d="M16 19 Q19 23 17 27" fill="none" stroke="#254c7a" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M24 16 Q27 21 25 27" fill="none" stroke="#254c7a" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M33 15 Q36 21 34 27" fill="none" stroke="#254c7a" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M42 16 Q45 21 43 27" fill="none" stroke="#254c7a" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M49 19 Q51 23 49 26" fill="none" stroke="#254c7a" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Classic fresh grated ginger + chopped green negi topping on Saba! -->
      <ellipse cx="32" cy="14" rx="7.5" ry="3.5" fill="#ffdf9e" stroke="#b57d24" stroke-width="1.5"/>
      <circle cx="30" cy="12.8" r="2.2" fill="#4ec26d"/>
      <circle cx="34.5" cy="13.2" r="2" fill="#6ad686"/>
      <!-- Cute face on rice -->
      <circle cx="24" cy="43.5" r="2.4" fill="#2e588a"/>
      <circle cx="40" cy="43.5" r="2.4" fill="#2e588a"/>
      <circle cx="23.2" cy="42.6" r="0.9" fill="#fff"/>
      <circle cx="39.2" cy="42.6" r="0.9" fill="#fff"/>
      <ellipse cx="19" cy="46.5" rx="3.2" ry="1.7" fill="#ff9eb5" opacity="0.85"/>
      <ellipse cx="45" cy="46.5" rx="3.2" ry="1.7" fill="#ff9eb5" opacity="0.85"/>
      <path d="M29.5 46 Q32 48.8 34.5 46" fill="none" stroke="#2e588a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  // ===== 4 Authentic Japanese Kaiten-Zushi Desserts (シメのスイーツ!) =====
  {
    id: 'daigaku_imo',
    name: '蜜汁大学芋（烤红薯）',
    accent: '#a83b6e',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <!-- Steaming roasted Japanese Satsumaimo / Daigaku-imo (purple-ruby skin + golden honey flesh!) -->
      <ellipse cx="32" cy="54" rx="21" ry="4.5" fill="#f3dce6" opacity="0.78"/>
      <!-- Little warm steam puffs -->
      <path d="M22 14 Q20 10 23 7" fill="none" stroke="#e0a6be" stroke-width="2" stroke-linecap="round"/>
      <path d="M32 12 Q30 8 33 5" fill="none" stroke="#e0a6be" stroke-width="2" stroke-linecap="round"/>
      <path d="M42 14 Q40 10 43 7" fill="none" stroke="#e0a6be" stroke-width="2" stroke-linecap="round"/>
      <!-- Plump split Japanese sweet potato body (deep plum-magenta skin) -->
      <path d="M10 39 C9 25 18 18 32 18 C46 18 55 25 54 39 C53 49 44 53 32 53 C20 53 11 49 10 39 Z" fill="#a83b6e" stroke="#6e1f45" stroke-width="2.2"/>
      <!-- Golden-butter baked sweet potato split center with honey sheen -->
      <ellipse cx="32" cy="31" rx="17" ry="11.5" fill="#ffd95c" stroke="#c48619" stroke-width="2"/>
      <ellipse cx="26" cy="26" rx="6" ry="2.6" fill="#fff5cc" opacity="0.8"/>
      <!-- Toasted golden-cocoa sesame seeds (zero black!) -->
      <ellipse cx="21" cy="28" rx="1.4" ry="2.2" fill="#7a4424" transform="rotate(-20 21 28)"/>
      <ellipse cx="43" cy="27" rx="1.4" ry="2.2" fill="#7a4424" transform="rotate(20 43 27)"/>
      <ellipse cx="32" cy="23" rx="1.3" ry="2" fill="#7a4424" transform="rotate(8 32 23)"/>
      <!-- Kawaii smiling face on the warm golden imo -->
      <circle cx="25" cy="33" r="2.3" fill="#6b442a"/>
      <circle cx="39" cy="33" r="2.3" fill="#6b442a"/>
      <circle cx="24.2" cy="32.1" r="0.85" fill="#fff"/>
      <circle cx="38.2" cy="32.1" r="0.85" fill="#fff"/>
      <ellipse cx="20.5" cy="36" rx="3" ry="1.6" fill="#ff8fa3" opacity="0.85"/>
      <ellipse cx="43.5" cy="36" rx="3" ry="1.6" fill="#ff8fa3" opacity="0.85"/>
      <path d="M29.5 35.5 Q32 38.5 34.5 35.5" fill="none" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'matcha_parfait',
    name: '宇治抹茶圣代',
    accent: '#4caf68',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <!-- Crisp Kyoto Matcha Parfait in a clear pastel-blue sundae glass -->
      <path d="M18 32 L46 32 L41 50 Q32 54 23 50 Z" fill="#d9f2ff" stroke="#5b9ab8" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M26 52 L38 52 L41 57 L23 57 Z" fill="#bce6fa" stroke="#5b9ab8" stroke-width="2" stroke-linejoin="round"/>
      <!-- Matcha cream layer inside glass -->
      <path d="M21 36 L43 36 L40 47 Q32 50 24 47 Z" fill="#74cf86"/>
      <!-- Tall swirled Kyoto Matcha soft-serve cone on top -->
      <path d="M16 32 C16 25 22 23 32 23 C42 23 48 25 48 32 Z" fill="#52b86a" stroke="#2c753f" stroke-width="2.1"/>
      <path d="M20 25 C20 18 25 16 32 16 C39 16 44 18 44 25 Z" fill="#63cc7b" stroke="#2c753f" stroke-width="2"/>
      <path d="M25 18 C26 11 31 8 34 8 C35 12 38 14 39 18 Z" fill="#7be090" stroke="#2c753f" stroke-width="1.9" stroke-linejoin="round"/>
      <!-- Little pink shiratama / cherry garnish -->
      <circle cx="43" cy="21" r="4.5" fill="#ff6685" stroke="#a62b45" stroke-width="1.8"/>
      <circle cx="41.5" cy="19.5" r="1.4" fill="#ffe0e8"/>
      <!-- Cute face on the glass -->
      <circle cx="26.5" cy="41.5" r="2.2" fill="#2c5e3a"/>
      <circle cx="37.5" cy="41.5" r="2.2" fill="#2c5e3a"/>
      <ellipse cx="23" cy="44.2" rx="2.6" ry="1.4" fill="#ff9eb5" opacity="0.9"/>
      <ellipse cx="41" cy="44.2" rx="2.6" ry="1.4" fill="#ff9eb5" opacity="0.9"/>
      <path d="M30 43.8 Q32 46.2 34 43.8" fill="none" stroke="#2c5e3a" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'ichigo_daifuku',
    name: '草莓大福',
    accent: '#ff4769',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <!-- Plump Japanese Strawberry Mochi (Ichigo Daifuku) -->
      <ellipse cx="32" cy="54" rx="21" ry="4.5" fill="#ffd9e2" opacity="0.75"/>
      <!-- Juicy bright ruby strawberry sitting snugly on top -->
      <path d="M20 26 C20 14 26 9 32 9 C38 9 44 14 44 26 C44 33 38 35 32 35 C26 35 20 33 20 26 Z" fill="#ff4265" stroke="#a81d39" stroke-width="2.1"/>
      <circle cx="27" cy="18" r="1.2" fill="#ffe8a3"/>
      <circle cx="37" cy="18" r="1.2" fill="#ffe8a3"/>
      <circle cx="32" cy="23" r="1.2" fill="#ffe8a3"/>
      <circle cx="25" cy="24" r="1.1" fill="#ffe8a3"/>
      <circle cx="39" cy="24" r="1.1" fill="#ffe8a3"/>
      <!-- Fresh green strawberry crown leaves -->
      <path d="M23 12 Q28 15 32 10 Q36 15 41 12 Q36 18 32 16 Q28 18 23 12 Z" fill="#52c472" stroke="#287a40" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Soft rosy-white mochi wrap cradling the strawberry -->
      <path d="M10 38 C10 27 18 24 23 26 Q32 32 41 26 C46 24 54 27 54 38 C54 49 45 54 32 54 C19 54 10 49 10 38 Z" fill="#fff5f7" stroke="#c97b8e" stroke-width="2.2"/>
      <!-- Cute kawaii face on the mochi -->
      <path d="M21.5 41 Q24.5 38 27.5 41" fill="none" stroke="#6b442a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M36.5 41 Q39.5 38 42.5 41" fill="none" stroke="#6b442a" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="18.5" cy="44.5" rx="3.4" ry="1.9" fill="#ff9eb5" opacity="0.88"/>
      <ellipse cx="45.5" cy="44.5" rx="3.4" ry="1.9" fill="#ff9eb5" opacity="0.88"/>
      <path d="M29.5 44 Q32 47 34.5 44" fill="none" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'purin',
    name: '焦糖布丁',
    accent: '#d97724',
    bg: '#ffffff',
    svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <!-- Classic Japanese Kaiten-Zushi Custard Pudding (Purin) with scalloped caramel sauce & ruby cherry! -->
      <ellipse cx="32" cy="54" rx="23" ry="5" fill="#f5e3c6" opacity="0.8"/>
      <!-- Plump wobbly cream-custard trapezoid pudding body -->
      <path d="M18 22 L46 22 L53 48 C53 52 44 54 32 54 C20 54 11 52 11 48 Z" fill="#fff0a6" stroke="#b37b24" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Soft custard specular shine -->
      <path d="M18 35 L16 47" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
      <!-- Rich glossy amber-caramel cap with cute scalloped drips! -->
      <path d="M18 22 C18 16 24 14 32 14 C40 14 46 16 46 22 L48 29 Q44 33 40 28 Q36 34 32 29 Q28 34 24 28 Q20 33 16 29 Z" fill="#b85a20" stroke="#75340f" stroke-width="2.1" stroke-linejoin="round"/>
      <!-- Fluffy whipped cream rosette + glossy red cherry on top -->
      <path d="M25 16 C25 11 29 9 32 11 C35 9 39 11 39 16 Z" fill="#fffdf9" stroke="#b37b24" stroke-width="1.6"/>
      <circle cx="32" cy="9.5" r="4.8" fill="#ff3d5a" stroke="#9e1930" stroke-width="1.8"/>
      <circle cx="30.4" cy="8" r="1.4" fill="#ffe0e6"/>
      <path d="M35 6 Q39 3 41 6" fill="none" stroke="#3c8a4f" stroke-width="1.8" stroke-linecap="round"/>
      <!-- Kawaii face on the custard -->
      <circle cx="24.5" cy="40.5" r="2.4" fill="#6b442a"/>
      <circle cx="39.5" cy="40.5" r="2.4" fill="#6b442a"/>
      <circle cx="23.7" cy="39.6" r="0.9" fill="#fff"/>
      <circle cx="38.7" cy="39.6" r="0.9" fill="#fff"/>
      <ellipse cx="19.5" cy="44" rx="3.2" ry="1.8" fill="#ff9eb5" opacity="0.85"/>
      <ellipse cx="44.5" cy="44" rx="3.2" ry="1.8" fill="#ff9eb5" opacity="0.85"/>
      <path d="M29.5 43.5 Q32 46.5 34.5 43.5" fill="none" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  }
];

export function isWildType(id) {
  return id === WILD_TYPE_ID;
}

export function getTileType(id) {
  if (id === WILD_TYPE_ID) return WILD_TILE;
  return TILE_TYPES.find(t => t.id === id) || TILE_TYPES[0];
}
