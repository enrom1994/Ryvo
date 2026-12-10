// Spaced repetition (Leitner boxes) + progress, all in localStorage — works offline, no account.
const KEY = 'ryvo.v1';
const DAY = 86_400_000;
const INTERVALS = [0, 1, 2, 4, 8, 16]; // days until next review per box
export const MASTERED_BOX = 4;

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
let state = Object.assign({ cards: {}, seen: {}, mocks: [], streak: { last: null, count: 0 } }, load());
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

export function card(qid) { return state.cards[qid] || { box: 0, due: 0, wrong: 0, right: 0 }; }

export function record(qid, correct, now = Date.now()) {
  const c = card(qid);
  if (correct) { c.box = Math.min(c.box + 1, INTERVALS.length - 1); c.right++; }
  else { c.box = 0; c.wrong++; }
  c.due = now + INTERVALS[c.box] * DAY * (correct ? 1 : 0); // wrong = due again right away
  state.cards[qid] = c;
  touchStreak(now);
  save();
}

export function markSeen(ruleId) { state.seen[ruleId] = true; save(); }
export function isSeen(ruleId) { return !!state.seen[ruleId]; }

export function isDue(qid, now = Date.now()) {
  const c = state.cards[qid];
  return !!c && c.due <= now && c.box < INTERVALS.length - 1;
}

// Readiness per section: share of questions answered right enough to be in a high box.
export function mastery(questions) {
  if (!questions.length) return 0;
  const score = questions.reduce((s, q) => s + Math.min(card(q.id).box, MASTERED_BOX) / MASTERED_BOX, 0);
  return score / questions.length;
}

export function saveMock(result) { state.mocks.push({ ...result, at: Date.now() }); state.mocks = state.mocks.slice(-20); save(); }
export function mocks() { return state.mocks; }

function touchStreak(now) {
  const today = new Date(now).toDateString();
  const s = state.streak;
  if (s.last === today) return;
  const yesterday = new Date(now - DAY).toDateString();
  s.count = s.last === yesterday ? s.count + 1 : 1;
  s.last = today;
}
export function streak() {
  const s = state.streak;
  const alive = s.last === new Date().toDateString() || s.last === new Date(Date.now() - DAY).toDateString();
  return alive ? s.count : 0;
}

export function reset() { localStorage.removeItem(KEY); state = { cards: {}, seen: {}, mocks: [], streak: { last: null, count: 0 } }; }
