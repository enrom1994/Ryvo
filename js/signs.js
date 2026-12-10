// Inline SVG road signs and markings. Vector = sharp on any phone, ~0 KB of data.
const RED = '#d0021b';

const ring = (inner, slash = false) => `
  <svg viewBox="0 0 100 100" role="img">
    <circle cx="50" cy="50" r="46" fill="#fff" stroke="${RED}" stroke-width="9"/>
    ${inner}
    ${slash ? `<line x1="22" y1="22" x2="78" y2="78" stroke="${RED}" stroke-width="8"/>` : ''}
  </svg>`;

const warn = (inner) => `
  <svg viewBox="0 0 100 92" role="img">
    <path d="M50 6 L95 86 L5 86 Z" fill="#fff" stroke="${RED}" stroke-width="8" stroke-linejoin="round"/>
    ${inner}
  </svg>`;

const SIGNS = {
  stop: `
    <svg viewBox="0 0 100 100" role="img">
      <polygon points="30,3 70,3 97,30 97,70 70,97 30,97 3,70 3,30" fill="${RED}" stroke="#fff" stroke-width="3"/>
      <text x="50" y="61" font-size="28" font-weight="800" text-anchor="middle" fill="#fff" font-family="Arial, sans-serif">STOP</text>
    </svg>`,
  yield: `
    <svg viewBox="0 0 100 92" role="img">
      <path d="M5 6 L95 6 L50 86 Z" fill="#fff" stroke="${RED}" stroke-width="9" stroke-linejoin="round"/>
    </svg>`,
  speed60: ring(`<text x="50" y="64" font-size="40" font-weight="800" text-anchor="middle" font-family="Arial, sans-serif">60</text>`),
  nouturn: ring(`<path d="M38 72 V44 a12 12 0 0 1 24 0 V60" fill="none" stroke="#000" stroke-width="7"/>
                 <path d="M52 56 L62 70 L72 56 Z" fill="#000"/>`, true),
  pedwarn: warn(`<circle cx="50" cy="38" r="5"/>
                 <path d="M50 44 L46 60 L40 74 M47 58 L56 74 M48 50 L40 56 M50 48 L58 54" stroke="#000" stroke-width="4.5" fill="none" stroke-linecap="round"/>`),
  tjunction: warn(`<path d="M50 76 V46 M30 44 H70" stroke="#000" stroke-width="8" stroke-linecap="square"/>`),
  crossroads: warn(`<path d="M50 34 V78 M32 56 H68" stroke="#000" stroke-width="8"/>`),
};

const MARKS = {
  solid: `
    <svg viewBox="0 0 100 100" role="img">
      <rect width="100" height="100" fill="#3b3b3b"/>
      <rect x="47" y="0" width="6" height="100" fill="#fff"/>
    </svg>`,
  broken: `
    <svg viewBox="0 0 100 100" role="img">
      <rect width="100" height="100" fill="#3b3b3b"/>
      ${[0, 1, 2, 3].map(i => `<rect x="47" y="${i * 28 + 4}" width="6" height="16" fill="#fff"/>`).join('')}
    </svg>`,
};

export function signSvg(name) { return SIGNS[name] || ''; }
export function markSvg(name) { return MARKS[name] || ''; }

// "visual" field in RULES can be emoji, "sign:x" or "mark:x".
export function visualHtml(visual) {
  if (visual?.startsWith('sign:')) return `<div class="sign">${signSvg(visual.slice(5))}</div>`;
  if (visual?.startsWith('mark:')) return `<div class="sign">${markSvg(visual.slice(5))}</div>`;
  return `<div class="emoji">${visual || ''}</div>`;
}
