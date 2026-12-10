# Ryvo — pass your K53, remember every rule

An offline-first study app for South African learner's (and later driver's) licence candidates.
Every rule is taught with a **memory hook**, a **picture-it story** and the **test trap** that catches people out.

## Why a PWA (and not a native app first)
- **Data is expensive.** The whole app is ~50 KB and works fully offline after the first load.
- **Low-end Android phones.** No framework, no build step, plain HTML/CSS/JS.
- **No app-store friction.** You share a link, and people can "Add to Home screen". Wrap it with Capacitor/TWA for the Play Store later.

## Features (MVP)
- **Learn**: swipeable rule cards for Rules of the Road, Signs & Markings and Vehicle Controls.
- **Practise**: each section on its own. A wrong answer immediately shows the hook and the trap.
- **Smart review**: spaced repetition (Leitner boxes). A missed question comes back until it sticks.
- **Mock test**: no feedback until the end, scored per section, the same way the DLTC scores it.
- **Readiness meters**: mastery per section shown against the pass mark.
- Progress stays on the phone (localStorage). No account is needed.

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
Any static host works (GitHub Pages, Netlify, Cloudflare Pages).
**Bump `VERSION` in `sw.js` on every release** so phones pick up the change.

## Content accuracy — read this before adding rules
Wrong content is worse than no content. Many K53 "facts" online are wrong.
For example, "dip headlights within 150 m" is not in the regulations: reg 161 says to dip when the main beam "could cause dangerous glare".

Each rule in `js/data.js` has:
- `source`: where the rule comes from.
- `status`: `verified` (checked against the National Road Traffic Regulations text) or `review` (still to be checked).

**Before public launch:**
- [ ] Check every `review` rule against the official K53 manual and the NRTA/NRTR. Ideally have an accredited driving instructor sign it off.
- [ ] Confirm the current question count and pass marks per section with a DLTC. Sources disagree. The app uses 22/28, 23/28 and 6/8.
- [ ] Check sign artwork against the SADC Road Traffic Signs Manual.
- [ ] Write the questions yourselves. Never copy them from paid question banks or other apps (copyright).

## Structure
```
index.html            app shell
css/app.css           styles
js/data.js            rules + questions (the product lives here)
js/signs.js           inline SVG signs/markings
js/progress.js        spaced repetition + progress (localStorage)
js/app.js             views: home, learn, quiz, mock, results
sw.js                 offline cache
```

## Roadmap
1. Expand to the full syllabus: ~150 rules and 400+ questions, including all sign categories (regulatory, warning, guidance, markings).
2. Code 1 (motorcycle) and Code 10/14 controls.
3. Languages: isiZulu, isiXhosa, Afrikaans, Sesotho. The hooks need to be re-created in each language, not just translated.
4. Driving test (K53 practical): observation routine, yard test (alley docking, parallel parking, hill start), and the common failure items.
5. Audio hooks (voice notes) for learners who prefer listening.
6. Monetisation: free core, then a once-off unlock for the full bank and mock tests (cheaper than a failed rebooking).
