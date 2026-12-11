// Spaced repetition (Leitner boxes) + progress, stored on the phone (localStorage).
// Written in ES2017-level syntax so older Android browsers run it.
var KEY = 'ryvo.v1';
var DAY = 86400000;
var INTERVALS = [0, 1, 2, 4, 8, 16]; // days until next review, per box
export var MASTERED_BOX = 4;

function fresh() { return { cards: {}, seen: {}, mocks: [], games: {}, streak: { last: null, count: 0 } }; }

function load() {
  try {
    var raw = window.localStorage.getItem(KEY);
    var s = raw ? JSON.parse(raw) : null;
    return Object.assign(fresh(), s || {});
  } catch (e) { return fresh(); }
}
var state = load();

function save() {
  // Private browsing / full storage can throw: progress then lasts for this visit only.
  try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

export function card(qid) { return state.cards[qid] || { box: 0, due: 0, wrong: 0, right: 0 }; }

export function record(qid, correct, now) {
  now = now || Date.now();
  var c = card(qid);
  if (correct) { c.box = Math.min(c.box + 1, INTERVALS.length - 1); c.right++; c.due = now + INTERVALS[c.box] * DAY; }
  else { c.box = 0; c.wrong++; c.due = now; } // wrong = due again straight away
  state.cards[qid] = c;
  touchStreak(now);
  save();
}

export function markSeen(ruleId) { if (!state.seen[ruleId]) { state.seen[ruleId] = true; save(); } }
export function isSeen(ruleId) { return !!state.seen[ruleId]; }

export function isDue(qid, now) {
  now = now || Date.now();
  var c = state.cards[qid];
  return !!c && c.due <= now && c.box < INTERVALS.length - 1;
}

// Readiness: share of questions answered right often enough to sit in a high box.
export function mastery(questions) {
  if (!questions.length) return 0;
  var score = 0;
  for (var i = 0; i < questions.length; i++) score += Math.min(card(questions[i].id).box, MASTERED_BOX) / MASTERED_BOX;
  return score / questions.length;
}

export function saveMock(result) {
  state.mocks.push(Object.assign({}, result, { at: Date.now() }));
  state.mocks = state.mocks.slice(-20);
  save();
}
export function mocks() { return state.mocks; }

export function gameBest(id) { return state.games[id]; }
export function saveGame(id, score, lowerIsBetter) {
  var prev = state.games[id];
  var better = prev === undefined || (lowerIsBetter ? score < prev : score > prev);
  if (better) { state.games[id] = score; save(); }
  touchStreak(Date.now());
  save();
  return better;
}

function touchStreak(now) {
  var today = new Date(now).toDateString();
  var s = state.streak;
  if (s.last === today) return;
  var yesterday = new Date(now - DAY).toDateString();
  s.count = s.last === yesterday ? s.count + 1 : 1;
  s.last = today;
}
export function streak() {
  var s = state.streak;
  var alive = s.last === new Date().toDateString() || s.last === new Date(Date.now() - DAY).toDateString();
  return alive ? s.count : 0;
}

export function reset() {
  try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  state = fresh();
}
