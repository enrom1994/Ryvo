import { SECTIONS, RULES, QUESTIONS } from './data.js';
import { signSvg, markSvg, visualHtml } from './signs.js';
import * as P from './progress.js';

const $app = document.getElementById('app');
const ruleById = Object.fromEntries(RULES.map(r => [r.id, r]));
const qsIn = (section) => QUESTIONS.filter(q => ruleById[q.ruleId].section === section);
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pct = (x) => Math.round(x * 100);

// ---------- router ----------
const routes = {
  '': home,
  learn: learnIndex,
  cards: learnCards,
  quiz: quizStart,
  about: about,
};
function render() {
  $app.ontouchstart = $app.ontouchend = null;
  const [view, ...args] = location.hash.replace(/^#\/?/, '').split('/');
  (routes[view] || home)(...args);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);

function header(title, back = '#/') {
  return `<header class="bar"><a class="back" href="${back}" aria-label="Back">←</a><h1>${esc(title)}</h1></header>`;
}

// ---------- home ----------
function home() {
  const due = QUESTIONS.filter(q => P.isDue(q.id)).length;
  const streak = P.streak();
  const sectionRows = Object.entries(SECTIONS).map(([key, s]) => {
    const m = P.mastery(qsIn(key));
    const ready = m >= s.passPct;
    return `
      <div class="meter">
        <div class="meter-top"><span>${s.icon} ${s.name}</span><b class="${ready ? 'ok' : ''}">${pct(m)}%</b></div>
        <div class="track"><div class="fill ${ready ? 'ok' : ''}" style="width:${pct(m)}%"></div>
          <div class="pass-line" style="left:${pct(s.passPct)}%" title="Pass mark"></div></div>
      </div>`;
  }).join('');

  $app.innerHTML = `
    <section class="hero">
      <div class="logo">Ryvo</div>
      <p class="tag">Pass your K53. Remember every rule.</p>
      ${streak ? `<div class="streak">🔥 ${streak}-day streak</div>` : ''}
    </section>
    <section class="panel">
      <h2>Your readiness</h2>
      ${sectionRows}
      <p class="hint">The line is the pass mark. You must pass <b>every</b> section on the day.</p>
    </section>
    <nav class="actions">
      <a class="btn primary" href="#/learn">📖 Learn the rules<small>Memory hooks for every rule</small></a>
      <a class="btn ${due ? 'warn' : ''}" href="#/quiz/review">🧠 Smart review ${due ? `<span class="badge">${due}</span>` : ''}<small>${due ? 'Rules you’re about to forget' : 'Nothing due — practise first'}</small></a>
      ${Object.entries(SECTIONS).map(([k, s]) => `<a class="btn" href="#/quiz/practice/${k}">${s.icon} Practise ${s.name}</a>`).join('')}
      <a class="btn dark" href="#/quiz/mock">⏱️ Mock test<small>No hints until the end — just like the DLTC</small></a>
      <a class="link" href="#/about">About & accuracy</a>
    </nav>`;
}

// ---------- learn ----------
function learnIndex() {
  $app.innerHTML = header('Learn') + Object.entries(SECTIONS).map(([key, s]) => {
    const rules = RULES.filter(r => r.section === key);
    const seen = rules.filter(r => P.isSeen(r.id)).length;
    return `
      <section class="panel">
        <a class="section-head" href="#/cards/${key}/0"><h2>${s.icon} ${s.name}</h2><span>${seen}/${rules.length} ›</span></a>
        <ul class="rule-list">
          ${rules.map((r, i) => `<li><a href="#/cards/${key}/${i}">${P.isSeen(r.id) ? '✅' : '⚪'} ${esc(r.title)}</a></li>`).join('')}
        </ul>
      </section>`;
  }).join('');
}

function ruleCard(r) {
  return `
    <article class="card">
      ${visualHtml(r.visual)}
      <h2>${esc(r.title)}</h2>
      <p class="rule">${esc(r.rule)}</p>
      <div class="hook"><span>🧠 Memory hook</span>${esc(r.hook)}</div>
      <div class="story"><span>🎬 Picture it</span>${esc(r.story)}</div>
      <div class="trap"><span>⚠️ Test trap</span>${esc(r.trap)}</div>
      <p class="src">${esc(r.source)} · ${r.status === 'verified' ? '✔ checked against regulations' : 'pending official review'}</p>
    </article>`;
}

function learnCards(section, idx = '0') {
  const rules = RULES.filter(r => r.section === section);
  const i = Math.max(0, Math.min(rules.length - 1, parseInt(idx, 10) || 0));
  const r = rules[i];
  if (!r) return home();
  P.markSeen(r.id);
  const prev = i > 0 ? `#/cards/${section}/${i - 1}` : null;
  const next = i < rules.length - 1 ? `#/cards/${section}/${i + 1}` : `#/quiz/practice/${section}`;
  $app.innerHTML = header(`${SECTIONS[section].name} · ${i + 1}/${rules.length}`, '#/learn') + ruleCard(r) + `
    <div class="pager">
      ${prev ? `<a class="btn" href="${prev}">← Back</a>` : '<span></span>'}
      <a class="btn primary" href="${next}">${i < rules.length - 1 ? 'Next →' : 'Test me ✓'}</a>
    </div>`;
  // swipe between cards
  let x0 = null;
  $app.ontouchstart = e => { x0 = e.touches[0].clientX; };
  $app.ontouchend = e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (dx < -60 && i < rules.length - 1) location.hash = next;
    if (dx > 60 && prev) location.hash = prev;
  };
}

// ---------- quiz ----------
function quizStart(mode = 'practice', section) {
  let pool, title;
  if (mode === 'review') {
    pool = QUESTIONS.filter(q => P.isDue(q.id));
    if (!pool.length) pool = shuffle(QUESTIONS).sort((a, b) => P.card(a.id).box - P.card(b.id).box).slice(0, 10);
    title = 'Smart review';
  } else if (mode === 'mock') {
    pool = Object.keys(SECTIONS).flatMap(k => shuffle(qsIn(k)));
    title = 'Mock test';
  } else {
    if (!SECTIONS[section]) return home();
    pool = shuffle(qsIn(section));
    title = SECTIONS[section].name;
  }
  runQuiz({ mode, title, pool: pool.map(q => ({ q, order: shuffle(q.options.map((_, i) => i)) })) });
}

function questionVisual(q) {
  if (q.sign) return `<div class="sign big">${signSvg(q.sign)}</div>`;
  if (q.mark) return `<div class="sign big">${markSvg(q.mark)}</div>`;
  return '';
}

function runQuiz(quiz) {
  const answers = [];
  const feedback = quiz.mode !== 'mock';
  let i = 0;

  const show = () => {
    const { q, order } = quiz.pool[i];
    const section = ruleById[q.ruleId].section;
    $app.innerHTML = header(quiz.title) + `
      <div class="progress"><div style="width:${pct(i / quiz.pool.length)}%"></div></div>
      <p class="count">${SECTIONS[section].icon} Question ${i + 1} of ${quiz.pool.length}</p>
      <article class="card q">
        ${questionVisual(q)}
        <h2>${esc(q.q)}</h2>
        <div class="options">
          ${order.map((oi, n) => `<button class="opt" data-oi="${oi}"><b>${'ABC'[n]}</b>${esc(q.options[oi])}</button>`).join('')}
        </div>
        <div id="fb"></div>
      </article>`;
    $app.querySelectorAll('.opt').forEach(btn => btn.onclick = () => choose(+btn.dataset.oi));
  };

  const choose = (oi) => {
    const { q } = quiz.pool[i];
    const correct = oi === q.answer;
    answers.push({ q, chosen: oi, correct });
    P.record(q.id, correct);
    if (!feedback) return advance();

    $app.querySelectorAll('.opt').forEach(b => {
      const v = +b.dataset.oi; b.disabled = true;
      if (v === q.answer) b.classList.add('right');
      else if (v === oi) b.classList.add('wrong');
    });
    const r = ruleById[q.ruleId];
    $app.querySelector('#fb').innerHTML = `
      <div class="fb ${correct ? 'good' : 'bad'}">
        <b>${correct ? pick(['Lekker! ✅', 'Sharp sharp ✅', 'Spot on ✅']) : 'Not quite — lock this in:'}</b>
        ${correct ? `<p class="mini">${esc(r.hook)}</p>` : `
          <p>${esc(r.rule)}</p>
          <div class="hook"><span>🧠 Memory hook</span>${esc(r.hook)}</div>
          <div class="trap"><span>⚠️ Test trap</span>${esc(r.trap)}</div>`}
      </div>
      <button class="btn primary" id="next">${i < quiz.pool.length - 1 ? 'Next →' : 'See results'}</button>`;
    $app.querySelector('#next').onclick = advance;
    $app.querySelector('#next').scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  const advance = () => { i++; i < quiz.pool.length ? show() : results(quiz, answers); };
  show();
}

const pick = (a) => a[Math.floor(Math.random() * a.length)];

function results(quiz, answers) {
  const bySection = {};
  for (const a of answers) {
    const s = ruleById[a.q.ruleId].section;
    (bySection[s] ||= { right: 0, total: 0 }).total++;
    if (a.correct) bySection[s].right++;
  }
  const rows = Object.entries(bySection).map(([k, v]) => {
    const pass = v.right / v.total >= SECTIONS[k].passPct;
    return { k, ...v, pass };
  });
  const allPass = rows.every(r => r.pass);
  if (quiz.mode === 'mock') P.saveMock({ pass: allPass, rows });

  const wrong = answers.filter(a => !a.correct);
  $app.innerHTML = header('Results') + `
    <section class="panel result ${allPass ? 'good' : 'bad'}">
      <div class="big-emoji">${allPass ? '🎉' : '💪'}</div>
      <h2>${allPass ? (quiz.mode === 'mock' ? 'You would have PASSED' : 'Great round!') : (quiz.mode === 'mock' ? 'Not yet — but close' : 'Keep going')}</h2>
      ${rows.map(r => `
        <div class="res-row"><span>${SECTIONS[r.k].icon} ${SECTIONS[r.k].name}</span>
          <b class="${r.pass ? 'ok' : 'no'}">${r.right}/${r.total} ${r.pass ? '✓' : '✗'}</b></div>`).join('')}
      <p class="hint">Pass mark per section ≈ ${Object.values(SECTIONS).map(s => pct(s.passPct) + '%').join(' / ')}.</p>
    </section>
    ${wrong.length ? `<section class="panel"><h2>Fix these ${wrong.length}</h2>
      ${wrong.map(a => {
        const r = ruleById[a.q.ruleId];
        return `<div class="wrong-item"><p class="wq">${esc(a.q.q)}</p>
          <p>✗ ${esc(a.q.options[a.chosen])}<br>✓ <b>${esc(a.q.options[a.q.answer])}</b></p>
          <div class="hook"><span>🧠</span>${esc(r.hook)}</div></div>`;
      }).join('')}
      <p class="hint">These come back in Smart review until they stick.</p></section>` : ''}
    <nav class="actions">
      ${wrong.length ? '<a class="btn warn" href="#/quiz/review">🧠 Drill my mistakes</a>' : ''}
      <a class="btn" href="#/">Home</a>
    </nav>`;
}

// ---------- about ----------
function about() {
  const verified = RULES.filter(r => r.status === 'verified').length;
  $app.innerHTML = header('About & accuracy') + `
    <section class="panel prose">
      <p><b>Ryvo is a study aid, not the official test.</b> Questions are written from the rules — they are not the DLTC’s question bank.</p>
      <p>${verified} of ${RULES.length} rules have been checked against the National Road Traffic Regulations text. The rest are marked “pending official review”.</p>
      <p>Pass marks used here (≈ 22/28 rules, 23/28 signs, 6/8 controls for a light vehicle) are widely reported but not published in the regulations — confirm with your DLTC.</p>
      <p>Your progress stays on this phone. No account, no data used after the first load.</p>
      <button class="btn" id="reset">Reset my progress</button>
    </section>`;
  document.getElementById('reset').onclick = () => { if (confirm('Delete all progress on this phone?')) { P.reset(); location.hash = '#/'; } };
}

render();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
