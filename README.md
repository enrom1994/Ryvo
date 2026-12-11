# Ryvo — pass your K53

Offline-first web app (PWA) that helps South Africans pass the **learner's licence** and the **K53 driving test**.
Every rule comes with a memory hook, a picture-it story and the test trap people fall for.

## What's in it
| | |
|---|---|
| Rule cards | 105 (Rules of the Road 50 · Signs & Markings 28 · Vehicle Controls 12 · K53 Driving Test 15) with tap-to-reveal blanks |
| Questions | 137, spaced repetition (Leitner boxes) |
| Mock test | 28 rules / 28 signs / 8 controls, per-section pass marks, timer |
| Games | Number match (21 number facts), Steps in order (6 K53 routines) |
| Languages | English, Afrikaans, isiZulu, isiXhosa, Sepedi — **UI only, draft** (see below) |

No build step. Plain HTML/CSS/ES modules (ES2017 syntax for older Android browsers). ~100 KB, works offline after the first load.

Run locally: `python3 -m http.server 8765` and open http://localhost:8765.

## Accuracy
Every rule has a `status` and `source`:
- `verified` (102) — checked against the primary text: National Road Traffic Act 93 of 1996, National Road Traffic Regulations 2000,
  SADC Road Traffic Signs Manual Vol 1 (2012), K53 manual for light motor vehicles (Notice R.94 of 2006), gov.za.
- `general` (2) — vehicle knowledge with no legal text (pedals, oil light).
- `review` (1) — sources conflict: learner's licence validity (reg 101: 18 months vs gov.za: 24 months).

Not in law, flagged in the app: the learner's test question counts and pass marks (28/28/8, pass 22/23/6) are widely reported only.

## Languages
- `js/i18n.js` holds English and the lookup; `js/lang/<code>.js` holds each language.
- UI strings exist for all 5 languages but are **drafts that need first-language review**.
- Rule and question **content is English in every language** until a reviewed translation is added to the `rules` /
  `questions` / `numbers` / `sequences` maps in the language file (format documented at the top of `js/i18n.js`).
  Memory hooks must be rewritten per language, not translated — rhymes don't survive translation.

## Testing
Checked with Playwright across 280–768 px widths, landscape, 150 % font, dark mode, offline, in all 5 languages:
no horizontal overflow, tap targets ≥ 44 px, no console errors; every quiz, mock, game and routine played through.
