// 怪兽形象生成器：所有怪兽共用同一副身体，用颜色、眼睛、嘴巴区分个性。
const INK = '#221E3F';
const CORAL = '#FF8B6B';

const EYES = {
  calm: `<path d="M70 100 Q79 109 88 100" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M112 100 Q121 109 130 100" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  open: `<circle cx="79" cy="100" r="6.5" fill="${INK}"/><circle cx="121" cy="100" r="6.5" fill="${INK}"/>`,
  worried: `<circle cx="79" cy="102" r="6.5" fill="${INK}"/><circle cx="121" cy="102" r="6.5" fill="${INK}"/><path d="M66 88 L88 81" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M134 88 L112 81" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  spiral: `<path d="M79 100 m-7 0 a7 7 0 1 0 7 -7 a4 4 0 1 0 4 4" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M121 100 m-7 0 a7 7 0 1 0 7 -7 a4 4 0 1 0 4 4" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
};

const MOUTHS = {
  smile: 'M94 119 Q100 125 106 119',
  grin: 'M88 120 Q100 132 112 120',
  frown: 'M90 126 Q100 118 110 126',
  flat: 'M92 124 L108 124',
  wobble: 'M88 124 Q94 119 100 124 Q106 129 112 124',
};

/** 返回 <svg> 内部的图形（viewBox 0 0 200 200） */
export function monsterInner({ color = '#7ED9C3', eyes = 'calm', mouth = 'smile', heart = false, sparkle = false, arms = false, shadow = false, stroke = INK } = {}) {
  const parts = [];
  if (shadow) parts.push(`<ellipse cx="100" cy="186" rx="48" ry="6" fill="${INK}" opacity="0.12"/>`);
  parts.push(`<path d="M68 58 L58 24 L90 48 Z" fill="${color}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>`);
  parts.push(`<path d="M132 58 L142 24 L110 48 Z" fill="${color}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>`);
  parts.push(`<path d="M100 40 C146 40 166 76 166 116 C166 158 140 176 100 176 C60 176 34 158 34 116 C34 76 54 40 100 40 Z" fill="${color}" stroke="${stroke}" stroke-width="6"/>`);
  parts.push(EYES[eyes] || EYES.calm);
  parts.push(`<ellipse cx="66" cy="117" rx="8" ry="5" fill="${CORAL}" opacity="0.6"/><ellipse cx="134" cy="117" rx="8" ry="5" fill="${CORAL}" opacity="0.6"/>`);
  parts.push(`<path d="${MOUTHS[mouth] || MOUTHS.smile}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`);
  if (arms) parts.push(`<path d="M48 128 Q62 148 82 143" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M152 128 Q138 148 118 143" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`);
  if (heart) parts.push(`<path d="M100 160 C84 148 84 135 94 135 C98 135 100 139 100 141 C100 139 102 135 106 135 C116 135 116 148 100 160 Z" fill="${CORAL}"/>`);
  if (sparkle) parts.push(`<path d="M166 22 L169.5 32.5 L180 36 L169.5 39.5 L166 50 L162.5 39.5 L152 36 L162.5 32.5 Z" fill="${CORAL}"/>`);
  return parts.join('');
}

/** 完整的 <svg>；label 为空时视为装饰图（aria-hidden） */
export function monsterSVG(opts = {}, { size = 120, label = '', className = '' } = {}) {
  const a11y = label ? `role="img" aria-label="${label.replace(/"/g, '&quot;')}"` : 'aria-hidden="true"';
  const cls = className ? ` class="${className}"` : '';
  return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 200 200" ${a11y} xmlns="http://www.w3.org/2000/svg">${monsterInner(opts)}</svg>`;
}

/** 品牌主吉祥物：闭眼冥想、捧着心 */
export const MASCOT = { color: '#7ED9C3', eyes: 'calm', mouth: 'smile', heart: true, sparkle: true, arms: true };
