// Small drawn pictures and animations (spec 0007). Markup is fixed, written here.
import { svgFrom } from './icons';

/** A key presses and notes float up (Home). */
export function pianoHero(): SVGSVGElement {
  const keys = Array.from({ length: 8 }, (_, i) =>
    `<rect x="${10 + i * 34}" y="88" width="32" height="70" rx="5" fill="${i === 2 ? '#F9C9A8' : '#fff'}" stroke="#1F2A44" stroke-width="1.5"${i === 2 ? ' class="anim-press"' : ''}/>`).join('');
  const black = [0, 1, 3, 4, 5].map((i) => `<rect x="${10 + (i + 1) * 34 - 10}" y="88" width="20" height="42" rx="3" fill="#1F2A44"/>`).join('');
  const note = (x: number, delay: number, c: string) =>
    `<g class="anim-float" style="animation-delay:${delay}s"><ellipse cx="${x}" cy="78" rx="7" ry="5.5" transform="rotate(-20 ${x} 78)" fill="${c}"/><path d="M${x + 6} 78V54l10 4" fill="none" stroke="${c}" stroke-width="2"/></g>`;
  return svgFrom(`<svg class="hero-art" width="300" height="170" viewBox="0 0 300 170" aria-hidden="true">
<circle cx="250" cy="60" r="44" fill="#FCE3D3"/><circle cx="40" cy="40" r="22" fill="#E4EBFB"/>${keys}${black}
${note(94, 0, '#C2410C')}${note(160, 1, '#2F5BD3')}${note(130, 2, '#2F7D4F')}</svg>`);
}

const BAND = (fill: string, body: string) =>
  `<svg class="card-art" viewBox="0 0 220 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="220" height="84" fill="${fill}"/>${body}</svg>`;

/** Picture strips on top of the Home section cards. */
export const CARD_ART = {
  lessons: () => svgFrom(BAND('#E4EBFB', '<g fill="#fff" stroke="#2F5BD3" stroke-width="1.5"><rect x="62" y="16" width="44" height="56" rx="4"/><rect x="108" y="16" width="44" height="56" rx="4"/></g><path d="M70 30h28M70 40h28M70 50h20M116 30h28M116 40h28M116 50h20" stroke="#2F5BD3" stroke-width="2"/>')),
  songs: () => svgFrom(BAND('#FCE3D3', '<path d="M20 30h180M20 40h180M20 50h180M20 60h180" stroke="#E8A882" stroke-width="1.2"/><g fill="#C2410C"><ellipse cx="60" cy="55" rx="6" ry="4.5"/><ellipse cx="95" cy="45" rx="6" ry="4.5"/><ellipse cx="130" cy="40" rx="6" ry="4.5"/><ellipse cx="165" cy="50" rx="6" ry="4.5"/></g><path d="M66 55V30M101 45V22M136 40V17M171 50V25" stroke="#C2410C" stroke-width="2"/>')),
  strength: () => svgFrom(BAND('#E1F1E6', `<g fill="#2F7D4F">${[0, 1, 2, 3, 4].map((i) => `<rect class="anim-bar" style="animation-delay:${i * 0.15}s" x="${70 + i * 20}" y="22" width="12" height="44" rx="6"/>`).join('')}</g>`)),
  sheets: () => svgFrom(BAND('#ECE6DA', '<rect x="80" y="10" width="60" height="74" rx="4" fill="#fff" transform="rotate(-6 110 47)"/><rect x="90" y="14" width="60" height="74" rx="4" fill="#fff" stroke="#C9BFAD"/><path d="M98 30h44M98 36h44M98 42h44M98 54h44M98 60h44M98 66h44" stroke="#9AA1AE" stroke-width="1"/>')),
};

/** Five finger numbers slide from C position to F position and back (Lessons). */
export function handShiftDemo(): SVGSVGElement {
  const white = Array.from({ length: 11 }, (_, i) => `<rect x="${4 + i * 36}" y="40" width="34" height="96" rx="5" fill="#fff" stroke="#1F2A44" stroke-width="1.5"/>`).join('');
  const black = [0, 1, 3, 4, 5, 7, 8].map((i) => `<rect x="${4 + (i + 1) * 36 - 10}" y="40" width="20" height="58" rx="3" fill="#1F2A44"/>`).join('');
  const dots = [0, 1, 2, 3, 4].map((i) => `<circle cx="${21 + i * 36}" cy="118" r="12" fill="#fff" stroke="#C2410C" stroke-width="2"/><text x="${21 + i * 36}" y="123" text-anchor="middle" font-size="13" font-weight="800" fill="#C2410C">${i + 1}</text>`).join('');
  return svgFrom(`<svg class="shift-demo" viewBox="0 0 406 150" role="img" aria-label="The hand moves from C position up to F position and back">
<text x="4" y="24" font-size="13" font-weight="700" fill="#9A3412">SHIFT</text>${white}${black}<g class="anim-slide">${dots}</g></svg>`);
}
