// Inline SVG road signs and markings — sharp on any screen, almost zero data.
// Shapes and colours follow the SADC RTSM; symbols are simplified illustrations.
var RED = '#d0021b';
var BLUE = '#0b4ea2';

function ring(inner, slash) {
  return '<svg viewBox="0 0 100 100" role="img" aria-hidden="true">' +
    '<circle cx="50" cy="50" r="46" fill="#fff" stroke="' + RED + '" stroke-width="9"/>' + inner +
    (slash ? '<line x1="22" y1="22" x2="78" y2="78" stroke="' + RED + '" stroke-width="8"/>' : '') +
    '</svg>';
}

function warn(inner) {
  return '<svg viewBox="0 0 100 92" role="img" aria-hidden="true">' +
    '<path d="M50 6 L95 86 L5 86 Z" fill="#fff" stroke="' + RED + '" stroke-width="8" stroke-linejoin="round"/>' + inner +
    '</svg>';
}

function octagon(extra) {
  return '<svg viewBox="0 0 100 100" role="img" aria-hidden="true">' +
    '<polygon points="30,3 70,3 97,30 97,70 70,97 30,97 3,70 3,30" fill="' + RED + '" stroke="#fff" stroke-width="3"/>' +
    extra + '</svg>';
}

var TXT = 'text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800"';

var SIGNS = {
  stop: octagon('<text x="50" y="61" font-size="28" fill="#fff" ' + TXT + '>STOP</text>'),
  '4way': octagon('<text x="50" y="52" font-size="26" fill="#fff" ' + TXT + '>STOP</text>' +
                  '<text x="50" y="74" font-size="15" fill="#fff" ' + TXT + '>4-WAY</text>'),
  yield: '<svg viewBox="0 0 100 92" role="img" aria-hidden="true">' +
         '<path d="M5 6 L95 6 L50 86 Z" fill="#fff" stroke="' + RED + '" stroke-width="9" stroke-linejoin="round"/></svg>',
  speed60: ring('<text x="50" y="64" font-size="40" ' + TXT + '>60</text>'),
  min50: '<svg viewBox="0 0 100 100" role="img" aria-hidden="true">' +
         '<circle cx="50" cy="50" r="46" fill="' + BLUE + '" stroke="#fff" stroke-width="5"/>' +
         '<text x="50" y="64" font-size="40" fill="#fff" ' + TXT + '>50</text></svg>',
  nouturn: ring('<path d="M38 72 V44 a12 12 0 0 1 24 0 V60" fill="none" stroke="#000" stroke-width="7"/>' +
                '<path d="M52 56 L62 70 L72 56 Z" fill="#000"/>', true),
  pedwarn: warn('<circle cx="50" cy="38" r="5"/>' +
                '<path d="M50 44 L46 60 L40 74 M47 58 L56 74 M48 50 L40 56 M50 48 L58 54" stroke="#000" stroke-width="4.5" fill="none" stroke-linecap="round"/>'),
  children: warn('<circle cx="40" cy="42" r="4.5"/><circle cx="60" cy="46" r="4"/>' +
                 '<path d="M40 47 V62 M40 62 L35 76 M40 62 L45 76 M40 52 L33 58 M40 52 L50 56 M60 51 V64 M60 64 L56 76 M60 64 L64 76 M60 55 L52 57" stroke="#000" stroke-width="4" fill="none" stroke-linecap="round"/>'),
  humps: warn('<path d="M18 74 H32 Q40 58 48 74 H52 Q60 58 68 74 H82" stroke="#000" stroke-width="5" fill="none" stroke-linejoin="round"/>'),
  tjunction: warn('<path d="M50 76 V46 M30 44 H70" stroke="#000" stroke-width="8" stroke-linecap="square"/>'),
  crossroads: warn('<path d="M50 34 V78 M32 56 H68" stroke="#000" stroke-width="8"/>'),
  circle: warn('<g fill="none" stroke="#000" stroke-width="5">' +
               '<path d="M38 50 A13 13 0 0 1 58 45"/><path d="M63 57 A13 13 0 0 1 48 70"/><path d="M40 67 A13 13 0 0 1 37 54"/></g>' +
               '<path d="M57 39 L64 46 L54 49 Z M53 66 L44 73 L46 63 Z M31 57 L36 49 L41 58 Z"/>'),
};

function road(inner) {
  return '<svg viewBox="0 0 100 100" role="img" aria-hidden="true">' +
    '<rect width="100" height="100" rx="6" fill="#3b3b3b"/>' + inner + '</svg>';
}
function dashesV(x, color) {
  var s = '';
  for (var i = 0; i < 4; i++) s += '<rect x="' + x + '" y="' + (i * 28 + 4) + '" width="6" height="16" fill="' + (color || '#fff') + '"/>';
  return s;
}

var MARKS = {
  solid: road('<rect x="47" y="0" width="6" height="100" fill="#fff"/>'),
  broken: road(dashesV(47)),
  double: road('<rect x="42" y="0" width="5" height="100" fill="#fff"/><rect x="53" y="0" width="5" height="100" fill="#fff"/>'),
  yellow: road('<rect x="12" y="0" width="6" height="100" fill="#f5c400"/>' + dashesV(60)),
  stopline: road('<rect x="47" y="0" width="5" height="100" fill="#fff"/><rect x="2" y="58" width="45" height="9" fill="#fff"/>' +
                 '<text x="24" y="88" font-size="13" fill="#fff" ' + TXT + '>STOP</text>'),
  yieldline: road('<rect x="47" y="0" width="5" height="100" fill="#fff"/>' +
                  '<rect x="4" y="60" width="9" height="7" fill="#fff"/><rect x="19" y="60" width="9" height="7" fill="#fff"/><rect x="34" y="60" width="9" height="7" fill="#fff"/>'),
  zebra: road((function () { var s = ''; for (var i = 0; i < 6; i++) s += '<rect x="' + (i * 16 + 6) + '" y="30" width="9" height="40" fill="#fff"/>'; return s; })()),
};

export function signSvg(name) { return SIGNS[name] || ''; }
export function markSvg(name) { return MARKS[name] || ''; }

// "visual" in RULES can be emoji, "sign:x" or "mark:x".
export function visualHtml(visual) {
  visual = visual || '';
  if (visual.indexOf('sign:') === 0) return '<div class="sign">' + signSvg(visual.slice(5)) + '</div>';
  if (visual.indexOf('mark:') === 0) return '<div class="sign">' + markSvg(visual.slice(5)) + '</div>';
  return '<div class="emoji" aria-hidden="true">' + visual + '</div>';
}
