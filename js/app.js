import { SECTIONS, RULES, QUESTIONS, NUMBERS, SEQUENCES } from './data.js';
import { signSvg, markSvg, visualHtml } from './signs.js';
import * as P from './progress.js';
import { LANGS, lang, setLang, t, mistakes as mx, sec, rc, qc, seqc, numc, contentInEnglish } from './i18n.js';

// Syntax kept at ES2017 level (no ?. ?? ||=) so older Android browsers run it.
var $app = document.getElementById('app');
var ruleById = {};
RULES.forEach(function (r) { ruleById[r.id] = r; });
var qsIn = function (section) { return QUESTIONS.filter(function (q) { return ruleById[q.ruleId].section === section; }); };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
var pct = function (x) { return Math.round(x * 100); };
var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
var buzz = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ } };
var LEARNER = Object.keys(SECTIONS).filter(function (k) { return SECTIONS[k].learner; });
// Real light-vehicle learner's test: 28 rules, 28 signs, 8 controls (widely reported; see About).
var MOCK_COUNTS = { rules: 28, signs: 28, controls: 8 };

// Strip [[cloze]] markers for plain display.
var plain = function (s) { return String(s).replace(/\[\[(.+?)\]\]/g, '$1'); };

// ---------- router ----------
var routes = { '': home, learn: learnIndex, cards: learnCards, quiz: quizStart, match: matchGame, order: orderIndex, seq: orderGame, about: about };
function render() {
  $app.ontouchstart = $app.ontouchend = null;
  if (window.__timer) { clearInterval(window.__timer); window.__timer = null; }
  var parts = location.hash.replace(/^#\/?/, '').split('/');
  var view = routes[parts[0]] || home;
  view.apply(null, parts.slice(1));
  window.scrollTo(0, 0);
  var h = $app.querySelector('h1, h2');
  if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) { /* old browsers */ } }
}
window.addEventListener('hashchange', render);

function header(title, back) {
  return '<header class="bar"><a class="back" href="' + (back || '#/') + '" aria-label="' + esc(t('back')) + '">←</a><h1>' + esc(title) + '</h1></header>';
}

// ---------- home ----------
function home() {
  var due = QUESTIONS.filter(function (q) { return P.isDue(q.id); }).length;
  var streak = P.streak();
  var meters = LEARNER.map(function (key) {
    var s = SECTIONS[key];
    var m = P.mastery(qsIn(key));
    var ready = m >= s.passPct;
    return '<div class="meter">' +
      '<div class="meter-top"><span>' + s.icon + ' ' + esc(sec(key, 'name')) + '</span><b class="' + (ready ? 'ok' : '') + '">' + pct(m) + '%</b></div>' +
      '<div class="track" role="progressbar" aria-label="' + esc(t('readinessAria', { s: sec(key, 'name') })) + '" aria-valuenow="' + pct(m) + '" aria-valuemin="0" aria-valuemax="100">' +
      '<div class="fill ' + (ready ? 'ok' : '') + '" style="width:' + pct(m) + '%"></div>' +
      '<div class="pass-line" style="left:' + pct(s.passPct) + '%"></div></div></div>';
  }).join('');
  var drive = P.mastery(qsIn('driving'));

  $app.innerHTML =
    '<section class="hero"><label class="lang"><span aria-hidden="true">🌐</span><span class="sr">' + esc(t('language')) + '</span><select id="lang" aria-label="' + esc(t('language')) + '">' +
      LANGS.map(function (l) { return '<option value="' + l.code + '"' + (l.code === lang() ? ' selected' : '') + '>' + l.name + '</option>'; }).join('') + '</select></label>' +
    '<div class="logo">Ryvo</div><p class="tag">' + esc(t('tagline')) + '</p>' +
    (t('draftNote') && lang() !== 'en' ? '<p class="draft">' + esc(t('draftNote')) + '</p>' : '') +
    (streak ? '<div class="streak">🔥 ' + esc(t('streak', { n: streak })) + '</div>' : '') + '</section>' +
    '<div id="install">' + installHtml() + '</div>' +
    '<section class="panel"><h2>' + esc(t('readiness')) + '</h2>' + meters +
    '<p class="hint">' + t('passLineHint') + '</p></section>' +
    '<nav class="actions" aria-label="Study">' +
      '<a class="btn primary" href="#/learn">📖 ' + esc(t('learnRules')) + '<small>' + esc(t('ruleCardsSub', { n: RULES.length })) + '</small></a>' +
      '<a class="btn ' + (due ? 'warn' : '') + '" href="#/quiz/review">🧠 ' + esc(t('smartReview')) + ' ' + (due ? '<span class="badge">' + due + '</span>' : '') +
        '<small>' + esc(due ? t('aboutToForget') : t('weakest')) + '</small></a>' +
      '<div class="grid2">' +
        LEARNER.map(function (k) { return '<a class="btn tile" href="#/quiz/practice/' + k + '"><span class="big">' + SECTIONS[k].icon + '</span>' + esc(t('practise', { s: sec(k, 'short') })) + '</a>'; }).join('') +
        '<a class="btn tile dark" href="#/quiz/mock"><span class="big">⏱️</span>' + esc(t('mockTest')) + '</a>' +
      '</div>' +
    '</nav>' +
    '<section class="panel"><h2>🎮 ' + esc(t('memoryGames')) + '</h2><div class="grid2">' +
      '<a class="btn tile" href="#/match"><span class="big">🔢</span>' + esc(t('numberMatch')) + '<small>' + esc(t('numberMatchSub')) + '</small></a>' +
      '<a class="btn tile" href="#/order"><span class="big">🪜</span>' + esc(t('stepsOrder')) + '<small>' + esc(t('stepsOrderSub')) + '</small></a>' +
    '</div></section>' +
    '<section class="panel"><h2>🚗 ' + esc(t('drivingPanel')) + '</h2>' +
      '<p class="hint" style="margin-top:0">' + t('drivingSub', { n: pct(drive) }) + '</p>' +
      '<div class="grid2">' +
        '<a class="btn tile" href="#/cards/driving/0"><span class="big">📖</span>' + esc(t('learnTest')) + '</a>' +
        '<a class="btn tile" href="#/quiz/practice/driving"><span class="big">✅</span>' + esc(t('quizMe')) + '</a>' +
      '</div></section>' +
    '<a class="link" href="#/about">' + esc(t('sources')) + '</a>';
  document.getElementById('lang').onchange = function () { setLang(this.value); render(); };
  wireInstall();
}

// ---------- learn ----------
function learnIndex() {
  $app.innerHTML = header(t('learn')) + Object.keys(SECTIONS).map(function (key) {
    var s = SECTIONS[key];
    var rules = RULES.filter(function (r) { return r.section === key; });
    var seen = rules.filter(function (r) { return P.isSeen(r.id); }).length;
    return '<section class="panel">' +
      '<a class="section-head" href="#/cards/' + key + '/0"><h2>' + s.icon + ' ' + esc(sec(key, 'name')) + '</h2><span>' + seen + '/' + rules.length + ' ›</span></a>' +
      '<ul class="rule-list">' + rules.map(function (r, i) {
        return '<li><a href="#/cards/' + key + '/' + i + '"><span aria-hidden="true">' + (P.isSeen(r.id) ? '✅' : '⚪') + '</span> ' + esc(rc(r, 'title')) + '</a></li>';
      }).join('') + '</ul></section>';
  }).join('');
}

function clozeHtml(text) {
  // Escape first; [[ ]] survive escaping, then become tap-to-reveal blanks.
  return esc(text).replace(/\[\[(.+?)\]\]/g, function (_, inner) {
    return '<button type="button" class="blank" aria-label="' + esc(t('hiddenFact')) + '" data-tap="' + esc(t('tap')) + '"><span>' + inner + '</span></button>';
  });
}

function contentNote() {
  return contentInEnglish() ? '<p class="draft center">' + esc(t('contentNote')) + '</p>' : '';
}

function statusLabel(r) {
  if (r.status === 'verified') return t('stVerified');
  if (r.status === 'general') return t('stGeneral');
  return t('stReview');
}

function ruleCard(r, opts) {
  opts = opts || {};
  return '<article class="card">' + visualHtml(r.visual) +
    '<h2>' + esc(rc(r, 'title')) + '</h2>' +
    '<p class="rule">' + (opts.cloze ? clozeHtml(rc(r, 'rule')) : esc(plain(rc(r, 'rule')))) + '</p>' +
    (opts.cloze && /\[\[/.test(rc(r, 'rule')) ? '<button type="button" class="reveal-all">' + esc(t('showAll')) + '</button>' : '') +
    '<div class="hook"><span>' + esc(t('memoryHook')) + '</span>' + esc(rc(r, 'hook')) + '</div>' +
    '<div class="story"><span>' + esc(t('pictureIt')) + '</span>' + esc(rc(r, 'story')) + '</div>' +
    '<div class="trap"><span>' + esc(t('testTrap')) + '</span>' + esc(rc(r, 'trap')) + '</div>' +
    (r.note ? '<div class="note"><span>' + esc(t('note')) + '</span>' + esc(rc(r, 'note')) + '</div>' : '') +
    '<p class="src">' + esc(r.source) + ' · ' + statusLabel(r) + '</p></article>';
}

function wireCloze(root) {
  var blanks = root.querySelectorAll('.blank');
  var all = root.querySelector('.reveal-all');
  var check = function () { if (all && !root.querySelector('.blank:not(.open)')) all.style.display = 'none'; };
  Array.prototype.forEach.call(blanks, function (b) {
    b.onclick = function () { b.classList.add('open'); b.setAttribute('aria-label', b.textContent); buzz(10); check(); };
  });
  if (all) all.onclick = function () { Array.prototype.forEach.call(blanks, function (b) { b.classList.add('open'); }); check(); };
}

function learnCards(section, idx) {
  var rules = RULES.filter(function (r) { return r.section === section; });
  if (!rules.length) return home();
  var i = Math.max(0, Math.min(rules.length - 1, parseInt(idx, 10) || 0));
  var r = rules[i];
  P.markSeen(r.id);
  var prev = i > 0 ? '#/cards/' + section + '/' + (i - 1) : null;
  var next = i < rules.length - 1 ? '#/cards/' + section + '/' + (i + 1) : '#/quiz/practice/' + section;
  $app.innerHTML = header(sec(section, 'short') + ' · ' + (i + 1) + '/' + rules.length, '#/learn') +
    '<div class="progress" aria-hidden="true"><div style="width:' + pct((i + 1) / rules.length) + '%"></div></div>' +
    contentNote() + '<p class="hint center">' + esc(t('tapBlanksHint')) + '</p>' +
    ruleCard(r, { cloze: true }) +
    '<div class="pager">' + (prev ? '<a class="btn" href="' + prev + '">' + esc(t('prev')) + '</a>' : '<span></span>') +
    '<a class="btn primary" href="' + next + '">' + esc(i < rules.length - 1 ? t('next') : t('testMe')) + '</a></div>';
  wireCloze($app);
  var x0 = null, y0 = null;
  $app.ontouchstart = function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
  $app.ontouchend = function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx)) return; // ignore scrolls
    if (dx < 0 && i < rules.length - 1) location.hash = next;
    if (dx > 0 && prev) location.hash = prev;
  };
}

// ---------- quiz ----------
function quizStart(mode, section) {
  mode = mode || 'practice';
  var pool, title;
  if (mode === 'review') {
    pool = QUESTIONS.filter(function (q) { return P.isDue(q.id); });
    if (!pool.length) pool = shuffle(QUESTIONS).sort(function (a, b) { return P.card(a.id).box - P.card(b.id).box; }).slice(0, 10);
    pool = shuffle(pool).slice(0, 20);
    title = t('smartReview');
  } else if (mode === 'mock') {
    pool = [];
    LEARNER.forEach(function (k) { pool = pool.concat(shuffle(qsIn(k)).slice(0, MOCK_COUNTS[k])); });
    title = t('mockTest');
  } else {
    if (!SECTIONS[section]) return home();
    pool = shuffle(qsIn(section));
    title = sec(section, 'name');
  }
  runQuiz({ mode: mode, title: title, pool: pool.map(function (q) { return { q: q, order: shuffle(q.options.map(function (_, i) { return i; })) }; }) });
}

function questionVisual(q) {
  if (q.sign) return '<div class="sign big">' + signSvg(q.sign) + '</div>';
  if (q.mark) return '<div class="sign big">' + markSvg(q.mark) + '</div>';
  return '';
}

function runQuiz(quiz) {
  var answers = [];
  var feedback = quiz.mode !== 'mock';
  var i = 0, pending = null;
  var t0 = Date.now();

  function show() {
    var item = quiz.pool[i], q = item.q, tq = qc(q);
    var section = ruleById[q.ruleId].section;
    $app.innerHTML = header(quiz.title) +
      '<div class="progress" aria-hidden="true"><div style="width:' + pct(i / quiz.pool.length) + '%"></div></div>' +
      '<p class="count">' + SECTIONS[section].icon + ' ' + esc(t('questionOf', { i: i + 1, n: quiz.pool.length })) +
      (quiz.mode === 'mock' ? ' · <span id="clock">0:00</span>' : '') + '</p>' +
      (i === 0 ? contentNote() : '') + '<article class="card q">' + questionVisual(q) + '<h2>' + esc(tq.q) + '</h2>' +
      '<div class="options" role="group" aria-label="' + esc(t('answers')) + '">' + item.order.map(function (oi, n) {
        return '<button type="button" class="opt" data-oi="' + oi + '"><b aria-hidden="true">' + 'ABC'[n] + '</b><span>' + esc(tq.options[oi]) + '</span></button>';
      }).join('') + '</div><div id="fb" aria-live="polite"></div></article>';
    Array.prototype.forEach.call($app.querySelectorAll('.opt'), function (btn) { btn.onclick = function () { choose(+btn.dataset.oi); }; });
    if (quiz.mode === 'mock') tick();
  }

  function tick() {
    var el = document.getElementById('clock');
    var upd = function () { var s = Math.floor((Date.now() - t0) / 1000); if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    upd();
    if (window.__timer) clearInterval(window.__timer);
    window.__timer = setInterval(upd, 1000);
  }

  function choose(oi) {
    var q = quiz.pool[i].q;
    var correct = oi === q.answer;
    if (feedback) { answers.push({ q: q, chosen: oi, correct: correct }); P.record(q.id, correct); }
    if (!feedback) {
      // Mock: tap selects, Next confirms — a mis-tap on a small screen can be changed.
      pending = oi;
      Array.prototype.forEach.call($app.querySelectorAll('.opt'), function (b) { b.classList.toggle('sel', +b.dataset.oi === oi); b.setAttribute('aria-pressed', +b.dataset.oi === oi ? 'true' : 'false'); });
      var fb = $app.querySelector('#fb');
      if (!fb.firstChild) {
        fb.innerHTML = '<button type="button" class="btn primary" id="next">' + esc(i < quiz.pool.length - 1 ? t('next') : t('finishTest')) + '</button>';
        fb.firstChild.onclick = function () { var q2 = quiz.pool[i].q; answers.push({ q: q2, chosen: pending, correct: pending === q2.answer }); P.record(q2.id, pending === q2.answer); advance(); };
      }
      return;
    }
    buzz(correct ? 15 : [30, 40, 30]);

    Array.prototype.forEach.call($app.querySelectorAll('.opt'), function (b) {
      var v = +b.dataset.oi; b.disabled = true;
      if (v === q.answer) b.classList.add('right');
      else if (v === oi) b.classList.add('wrong');
    });
    var r = ruleById[q.ruleId];
    $app.querySelector('#fb').innerHTML =
      '<div class="fb ' + (correct ? 'good' : 'bad') + '"><b>' + (correct ? esc(pick(t('praise'))) : esc(t('notQuite'))) + '</b>' +
      (correct ? '<p class="mini">' + esc(rc(r, 'hook')) + '</p>' :
        '<p>' + esc(plain(rc(r, 'rule'))) + '</p><div class="hook"><span>' + esc(t('memoryHook')) + '</span>' + esc(rc(r, 'hook')) + '</div>' +
        '<div class="trap"><span>' + esc(t('testTrap')) + '</span>' + esc(rc(r, 'trap')) + '</div>') +
      '</div><button type="button" class="btn primary" id="next">' + esc(i < quiz.pool.length - 1 ? t('next') : t('seeResults')) + '</button>';
    var nx = $app.querySelector('#next');
    nx.onclick = advance;
    try { nx.scrollIntoView({ behavior: 'smooth', block: 'end' }); } catch (e) { nx.scrollIntoView(false); }
  }

  function advance() { i++; if (i < quiz.pool.length) show(); else results(quiz, answers, Date.now() - t0); }
  show();
}

function results(quiz, answers, ms) {
  if (window.__timer) { clearInterval(window.__timer); window.__timer = null; }
  var bySection = {};
  answers.forEach(function (a) {
    var s = ruleById[a.q.ruleId].section;
    if (!bySection[s]) bySection[s] = { right: 0, total: 0 };
    bySection[s].total++;
    if (a.correct) bySection[s].right++;
  });
  var rows = Object.keys(bySection).map(function (k) {
    var v = bySection[k];
    return { k: k, right: v.right, total: v.total, pass: v.right / v.total >= SECTIONS[k].passPct };
  });
  var allPass = rows.every(function (r) { return r.pass; });
  if (quiz.mode === 'mock') P.saveMock({ pass: allPass, rows: rows, ms: ms });
  var wrong = answers.filter(function (a) { return !a.correct; });
  var mins = Math.round(ms / 60000);

  $app.innerHTML = header(t('results')) +
    '<section class="panel result ' + (allPass ? 'good' : 'bad') + '"><div class="big-emoji" aria-hidden="true">' + (allPass ? '🎉' : '💪') + '</div>' +
    '<h2>' + esc(allPass ? (quiz.mode === 'mock' ? t('passed') : t('greatRound')) : (quiz.mode === 'mock' ? t('notYetDrill') : t('keepGoing'))) + '</h2>' +
    rows.map(function (r) {
      return '<div class="res-row"><span>' + SECTIONS[r.k].icon + ' ' + esc(sec(r.k, 'name')) + '</span><b class="' + (r.pass ? 'ok' : 'no') + '">' + r.right + '/' + r.total + ' ' + (r.pass ? '✓' : '✗') + '</b></div>';
    }).join('') +
    (quiz.mode === 'mock' ? '<p class="hint">' + esc(t('timeLine', { n: mins })) + '</p>' : '') +
    '</section>' +
    (wrong.length ? '<section class="panel"><h2>' + esc(t('fixThese', { n: wrong.length })) + '</h2>' + wrong.map(function (a) {
      var r = ruleById[a.q.ruleId], tq = qc(a.q);
      return '<div class="wrong-item"><p class="wq">' + esc(tq.q) + '</p><p>✗ ' + esc(tq.options[a.chosen]) + '<br>✓ <b>' + esc(tq.options[a.q.answer]) + '</b></p>' +
        '<div class="hook"><span>🧠</span>' + esc(rc(r, 'hook')) + '</div></div>';
    }).join('') + '<p class="hint">' + esc(t('comeBack')) + '</p></section>' : '') +
    '<nav class="actions">' + (wrong.length ? '<a class="btn warn" href="#/quiz/review">🧠 ' + esc(t('drill')) + '</a>' : '') + '<a class="btn" href="#/">' + esc(t('home')) + '</a></nav>';
}

// ---------- game: number match ----------
function matchGame() {
  var ROUND = 5;
  // Avoid two pairs with the same number in one round (e.g. 100 km/h twice).
  var used = {}, pairs = [];
  shuffle(NUMBERS).forEach(function (p) { if (pairs.length < ROUND && !used[p.n]) { used[p.n] = 1; pairs.push(p); } });
  var left = shuffle(pairs.map(function (p, i) { return { i: i, t: p.n }; }));
  var right = shuffle(pairs.map(function (p, i) { return { i: i, t: numc(p, NUMBERS.indexOf(p)) }; }));
  var sel = null, done = 0, mistakes = 0, missed = {}, t0 = Date.now();

  $app.innerHTML = header(t('numberMatch')) +
    '<p class="hint center">' + esc(t('matchHint')) + '</p>' +
    '<div class="match"><div class="col">' + left.map(function (x) { return '<button type="button" class="chip num" data-i="' + x.i + '">' + esc(x.t) + '</button>'; }).join('') + '</div>' +
    '<div class="col">' + right.map(function (x) { return '<button type="button" class="chip mean" data-i="' + x.i + '">' + esc(x.t) + '</button>'; }).join('') + '</div></div>' +
    '<p class="count center" aria-live="polite" id="mstat">' + esc(t('matched', { d: 0, r: ROUND }) + ' · ' + mx(0)) + '</p>';

  var stat = document.getElementById('mstat');
  Array.prototype.forEach.call($app.querySelectorAll('.chip'), function (b) {
    b.onclick = function () {
      if (b.classList.contains('done')) return;
      var isNum = b.classList.contains('num');
      if (!sel || sel.classList.contains('num') === isNum) {
        if (sel) sel.classList.remove('sel');
        sel = b; b.classList.add('sel'); return;
      }
      var a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.i === b.dataset.i) {
        a.classList.add('done'); b.classList.add('done'); a.disabled = b.disabled = true; done++; buzz(15);
      } else {
        mistakes++; missed[a.dataset.i] = missed[b.dataset.i] = 1; buzz([30, 40, 30]);
        [a, b].forEach(function (x) { x.classList.add('shake'); setTimeout(function () { x.classList.remove('shake'); }, 400); });
      }
      stat.textContent = t('matched', { d: done, r: ROUND }) + ' · ' + mx(mistakes);
      if (done === ROUND) setTimeout(function () { matchDone(pairs, mistakes, Object.keys(missed), Date.now() - t0); }, 350);
    };
  });
}

function matchDone(pairs, mistakes, missedIdx, ms) {
  var secs = Math.round(ms / 1000);
  var score = mistakes * 1000 + secs; // fewer mistakes first, then faster
  var best = P.saveGame('match', score, true);
  $app.innerHTML = header(t('numberMatch')) +
    '<section class="panel result ' + (mistakes ? 'bad' : 'good') + '"><div class="big-emoji" aria-hidden="true">' + (mistakes ? '🔁' : '🏆') + '</div>' +
    '<h2>' + esc(mistakes ? mx(mistakes) + ' · ' + secs + ' s' : t('perfectSecs', { s: secs })) + '</h2>' +
    (best ? '<p class="hint">' + esc(t('newBest')) + '</p>' : '') + '</section>' +
    '<section class="panel"><h2>' + esc(t('lockIn')) + '</h2>' + pairs.map(function (p, i) {
      var r = ruleById[p.ruleId];
      return '<div class="wrong-item' + (missedIdx.indexOf(String(i)) >= 0 ? ' missed' : '') + '"><p class="wq">' + esc(p.n) + ' — ' + esc(numc(p, NUMBERS.indexOf(p))) + '</p><div class="hook"><span>🧠</span>' + esc(rc(r, 'hook')) + '</div></div>';
    }).join('') + '</section>' +
    '<nav class="actions"><button type="button" class="btn primary" id="again">' + esc(t('playAgain')) + '</button><a class="btn" href="#/">' + esc(t('home')) + '</a></nav>';
  document.getElementById('again').onclick = function () { matchGame(); window.scrollTo(0, 0); };
}

// ---------- game: steps in order ----------
function orderIndex() {
  $app.innerHTML = header(t('stepsOrder')) +
    '<p class="hint center">' + esc(t('orderHint')) + '</p>' +
    '<nav class="actions">' + SEQUENCES.map(function (s) {
      var best = P.gameBest(s.id);
      return '<a class="btn" href="#/seq/' + s.id + '">🪜 ' + esc(seqc(s).title) + '<small>' + esc(t('stepsCount', { n: s.steps.length }) + (best !== undefined ? ' · ' + t('best', { x: mx(best) }) : '')) + '</small></a>';
    }).join('') + '</nav>';
}

function orderGame(id) {
  var seq = SEQUENCES.filter(function (s) { return s.id === id; })[0];
  if (!seq) return orderIndex();
  var ts = seqc(seq);
  var pos = 0, mistakes = 0;
  var deck = shuffle(ts.steps.map(function (x, i) { return { i: i, t: x }; }));

  $app.innerHTML = header(ts.title, '#/order') +
    '<p class="hint center">' + esc(t('whatFirst')) + '</p>' +
    '<ol class="done-steps" id="done"></ol>' +
    '<div class="options" id="deck">' + deck.map(function (d) { return '<button type="button" class="opt step" data-i="' + d.i + '"><span>' + esc(d.t) + '</span></button>'; }).join('') + '</div>' +
    '<p class="count center" aria-live="polite" id="ostat">' + esc(t('stepOf', { i: 1, n: seq.steps.length })) + '</p>';

  var doneEl = document.getElementById('done'), stat = document.getElementById('ostat');
  Array.prototype.forEach.call($app.querySelectorAll('.step'), function (b) {
    b.onclick = function () {
      if (+b.dataset.i === pos) {
        buzz(12);
        var li = document.createElement('li'); li.textContent = ts.steps[pos]; doneEl.appendChild(li);
        b.parentNode.removeChild(b);
        pos++;
        if (pos === seq.steps.length) return orderDone(seq, mistakes);
        stat.textContent = t('stepOf', { i: pos + 1, n: seq.steps.length }) + (mistakes ? ' · ' + mx(mistakes) : '');
      } else {
        mistakes++; buzz([30, 40, 30]);
        b.classList.add('shake', 'wrong'); setTimeout(function () { b.classList.remove('shake', 'wrong'); }, 450);
        stat.textContent = t('notYetStep', { i: pos + 1, n: seq.steps.length }) + ' · ' + mx(mistakes);
      }
    };
  });
}

function orderDone(seq, mistakes) {
  var best = P.saveGame(seq.id, mistakes, true);
  var r = ruleById[seq.ruleId], ts = seqc(seq);
  $app.innerHTML = header(ts.title, '#/order') +
    '<section class="panel result ' + (mistakes ? 'bad' : 'good') + '"><div class="big-emoji" aria-hidden="true">' + (mistakes ? '🔁' : '🏆') + '</div>' +
    '<h2>' + esc(mistakes ? mx(mistakes) : t('perfectOrder')) + '</h2>' + (best ? '<p class="hint">' + esc(t('newBest')) + '</p>' : '') + '</section>' +
    '<section class="panel"><h2>' + esc(t('fullRoutine')) + '</h2><ol class="done-steps">' + ts.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
    '<div class="hook"><span>' + esc(t('memoryHook')) + '</span>' + esc(rc(r, 'hook')) + '</div><p class="src">' + esc(seq.source) + '</p></section>' +
    '<nav class="actions"><button type="button" class="btn primary" id="again">' + esc(t('tryAgain')) + '</button><a class="btn" href="#/order">' + esc(t('otherRoutines')) + '</a></nav>';
  document.getElementById('again').onclick = function () { orderGame(seq.id); window.scrollTo(0, 0); };
}

// ---------- about ----------
function about() {
  var count = function (st) { return RULES.filter(function (r) { return r.status === st; }).length; };
  $app.innerHTML = header(t('sources')) +
    '<section class="panel prose">' +
    '<p>' + t('aboutP1') + '</p>' +
    '<p>' + t('aboutP2', { v: count('verified'), t: RULES.length, g: count('general'), r: count('review') }) + '</p>' +
    '<h2>' + esc(t('sourcesH')) + '</h2><ul>' +
    '<li>National Road Traffic Act 93 of 1996</li><li>National Road Traffic Regulations, 2000</li>' +
    '<li>SADC Road Traffic Signs Manual, Vol 1 (May 2012) — the legal meaning of SA road signs, markings and signals</li>' +
    '<li>K53 practical driving test manual, light motor vehicles (Notice R.94 of 2006)</li><li>gov.za learner’s licence service page</li></ul>' +
    '<p>' + esc(t('aboutFormat')) + '</p>' +
    '<p>' + esc(t('aboutPrivacy')) + '</p>' +
    '<button type="button" class="btn" id="reset">' + esc(t('reset')) + '</button></section>';
  document.getElementById('reset').onclick = function () { if (window.confirm(t('resetConfirm'))) { P.reset(); location.hash = '#/'; } };
}

// ---------- install banner ----------
// Browsers hide "Add to Home screen" in their menus, and in-app browsers (WhatsApp, Facebook,
// Instagram) can't install at all. Show the right steps for this phone, or a one-tap button
// where the browser supports it (Chrome / Edge / Samsung Internet on Android).
var installPrompt = null;
function isStandalone() {
  try { if (window.matchMedia('(display-mode: standalone)').matches) return true; } catch (e) { /* old browsers */ }
  return window.navigator.standalone === true;
}
function installHidden() { try { return localStorage.getItem('ryvo.installHide') === '1'; } catch (e) { return false; } }
function installHtml() {
  if (isStandalone() || installHidden()) return '';
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|; wv\)/i.test(ua);
  var body;
  if (installPrompt) body = '<button type="button" class="btn primary" id="install-go">📲 ' + esc(t('installBtn')) + '</button>';
  else if (inApp) body = '<p>' + esc(t('installInApp')) + '</p>';
  else if (ios) body = '<p>' + esc(t('installIos')) + '</p>';
  else if (android) body = '<p>' + esc(t('installAndroid')) + '</p>';
  else return ''; // computers: nothing to show
  return '<section class="panel install"><button type="button" class="install-x" id="install-x" aria-label="' + esc(t('installHide')) + '">✕</button>' +
    '<h2>📲 ' + esc(t('installTitle')) + '</h2><p class="hint">' + esc(t('installSub')) + '</p>' + body + '</section>';
}
function wireInstall() {
  var go = document.getElementById('install-go'), x = document.getElementById('install-x');
  if (go) go.onclick = function () {
    var e = installPrompt; if (!e) return;
    e.prompt();
    if (e.userChoice) e.userChoice.then(function () { installPrompt = null; refreshInstall(); });
  };
  if (x) x.onclick = function () { try { localStorage.setItem('ryvo.installHide', '1'); } catch (e) { /* ignore */ } refreshInstall(); };
}
function refreshInstall() {
  var slot = document.getElementById('install');
  if (slot) { slot.innerHTML = installHtml(); wireInstall(); }
}
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installPrompt = e; refreshInstall(); });
window.addEventListener('appinstalled', function () { installPrompt = null; refreshInstall(); });

render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () {}); });
}
