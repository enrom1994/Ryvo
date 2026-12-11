// Language support. English is the base; every other language overrides keys
// and falls back to English for anything not yet translated.
// Content (rules, questions, games) can be overridden per language in js/lang/<code>.js:
//   rules:     { '<rule id>': { title, rule, hook, story, trap, note } }  (keep [[cloze]] markers)
//   questions: { '<question id>': { q, options: [3 strings, same order as English] } }
//   numbers:   { '<index>': { m } }   sequences: { '<seq id>': { title, steps: [...] } }
// A content translation must be checked by a first-language speaker before it is added.
import af from './lang/af.js';
import zu from './lang/zu.js';
import xh from './lang/xh.js';
import nso from './lang/nso.js';

var en = {
  ui: {
    back: 'Back', tagline: 'Pass your K53. Remember every rule.', streak: '{n}-day streak',
    readiness: 'Learner’s test readiness', readinessAria: '{s} readiness',
    passLineHint: 'The line is the pass mark. You must pass <b>every</b> section on the day.',
    learnRules: 'Learn the rules', ruleCardsSub: '{n} rule cards · tap to reveal',
    smartReview: 'Smart review', aboutToForget: 'Questions you’re about to forget', weakest: 'Your weakest questions',
    practise: 'Practise {s}', mockTest: 'Mock test',
    memoryGames: 'Memory games', numberMatch: 'Number match', numberMatchSub: 'The numbers people forget',
    stepsOrder: 'Steps in order', stepsOrderSub: 'K53 routines',
    drivingPanel: 'Driver’s licence (K53 practical)', drivingSub: 'From the official K53 test manual. Mastery: <b>{n}%</b>',
    learnTest: 'Learn the test', quizMe: 'Quiz me', sources: 'Sources & accuracy', learn: 'Learn',
    hiddenFact: 'Hidden fact — tap to reveal', tap: 'tap',
    stVerified: '✔ checked against the source', stGeneral: 'general vehicle knowledge (no legal text)', stReview: '⚠ sources conflict',
    showAll: 'Show all', memoryHook: '🧠 Memory hook', pictureIt: '🎬 Picture it', testTrap: '⚠️ Test trap', note: 'ℹ️ Note',
    tapBlanksHint: 'Tap the blanks to test yourself before you reveal them.',
    prev: '← Back', next: 'Next →', testMe: 'Test me ✓',
    questionOf: 'Question {i} of {n}', answers: 'Answers', finishTest: 'Finish test', seeResults: 'See results',
    praise: ['Lekker! ✅', 'Sharp sharp ✅', 'Spot on ✅', 'Yebo! ✅'],
    notQuite: 'Not quite — lock this in:',
    results: 'Results', passed: 'You would have PASSED', greatRound: 'Great round!', notYetDrill: 'Not yet — keep drilling', keepGoing: 'Keep going',
    timeLine: 'Time: {n} min. Each section must reach its own pass mark.',
    fixThese: 'Fix these {n}', comeBack: 'These come back in Smart review until they stick.',
    drill: 'Drill my mistakes', home: 'Home',
    matchHint: 'Tap a number, then tap what it means.', matched: '{d}/{r} matched',
    mistake1: '{n} mistake', mistakeN: '{n} mistakes',
    perfectSecs: 'Perfect! {s} s', newBest: 'New personal best!', lockIn: 'Lock them in', playAgain: 'Play again',
    orderHint: 'Tap the steps in the right order. Built from the official K53 manual and the Act.',
    stepsCount: '{n} steps', best: 'best: {x}', whatFirst: 'What comes first? Tap the next step.',
    stepOf: 'Step {i} of {n}', notYetStep: 'Not yet — step {i} of {n}',
    perfectOrder: 'Perfect order!', fullRoutine: 'The full routine', tryAgain: 'Try again', otherRoutines: 'Other routines',
    aboutP1: '<b>Ryvo is a study aid, not the official test.</b> Questions are written from the law — they are not the DLTC’s question bank.',
    aboutP2: '<b>{v} of {t}</b> rules are checked word-for-word against the primary source. {g} are general vehicle knowledge with no legal text behind them. {r} has conflicting official sources and is flagged on its card.',
    sourcesH: 'Sources',
    aboutFormat: 'The learner’s test format used for the mock (28 rules, 28 signs, 8 controls; pass ≈ 22, 23 and 6) is widely reported but not published in the law. Confirm with your DLTC.',
    aboutPrivacy: 'Your progress stays on this phone. No account. No data used after the first load.',
    reset: 'Reset my progress', resetConfirm: 'Delete all progress on this phone?',
    contentNote: 'Rule cards and questions are still in English while we translate them.',
    installTitle: 'Install Ryvo on your phone', installSub: 'Opens like an app and works with no data.', installBtn: 'Install', installIos: 'Tap the Share button (the square with an arrow ↑), scroll down and tap “Add to Home Screen”.', installAndroid: 'Tap the ⋮ menu at the top right, then “Add to Home screen” or “Install app”. On Samsung Internet: ☰ → “Add page to” → “Home screen”.', installInApp: 'You opened this inside another app (like WhatsApp or Facebook), which can’t install apps. Tap ⋮ or ••• and choose “Open in Chrome” (or Safari), then install from there.', installHide: 'Hide',
    language: 'Language', draftNote: ''
  },
  sections: {
    rules: { name: 'Rules of the Road', short: 'Rules' }, signs: { name: 'Signs & Markings', short: 'Signs' },
    controls: { name: 'Vehicle Controls', short: 'Controls' }, driving: { name: 'K53 Driving Test', short: 'Driving' }
  }
};

export var LANGS = [
  { code: 'en', name: 'English', pack: en },
  { code: 'af', name: 'Afrikaans', pack: af },
  { code: 'zu', name: 'isiZulu', pack: zu },
  { code: 'xh', name: 'isiXhosa', pack: xh },
  { code: 'nso', name: 'Sepedi', pack: nso }
];
var byCode = {};
LANGS.forEach(function (l) { byCode[l.code] = l.pack; });

var KEY = 'ryvo.lang';
function initial() {
  try { var s = localStorage.getItem(KEY); if (s && byCode[s]) return s; } catch (e) { /* private mode */ }
  var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  var base = String(nav).toLowerCase().split('-')[0];
  return byCode[base] ? base : 'en';
}
var cur = initial();
var pack = byCode[cur];
document.documentElement.lang = cur === 'en' ? 'en-ZA' : cur;

export function lang() { return cur; }
export function setLang(code) {
  if (!byCode[code]) return;
  cur = code; pack = byCode[code];
  document.documentElement.lang = code === 'en' ? 'en-ZA' : code;
  try { localStorage.setItem(KEY, code); } catch (e) { /* ignore */ }
}

// UI string with {var} substitution; falls back to English.
export function t(key, vars) {
  var s = (pack.ui && pack.ui[key] !== undefined && pack.ui[key] !== '') ? pack.ui[key] : en.ui[key];
  if (s === undefined) return key;
  if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] !== undefined ? vars[k] : ''; });
  return s;
}
export function mistakes(n) { return t(n === 1 ? 'mistake1' : 'mistakeN', { n: n }); }
export function sec(key, field) {
  var o = pack.sections && pack.sections[key];
  return (o && o[field]) || en.sections[key][field];
}

function over(group, id) { return (pack[group] && pack[group][id]) || null; }
// Rule field, translated if a reviewed translation exists.
export function rc(r, field) { var o = over('rules', r.id); return (o && o[field]) || r[field]; }
export function qc(q) { var o = over('questions', q.id); return (o && o.q && o.options && o.options.length === q.options.length) ? o : q; }
export function seqc(s) { var o = over('sequences', s.id); return (o && o.steps && o.steps.length === s.steps.length) ? { title: o.title || s.title, steps: o.steps } : s; }
export function numc(p, i) { var o = over('numbers', String(i)); return o && o.m ? o.m : p.m; }
// True when this language still shows English rule/question content.
export function contentInEnglish() {
  return cur !== 'en' && !(pack.rules && Object.keys(pack.rules).length);
}
