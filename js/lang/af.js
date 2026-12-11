// Afrikaans — DRAFT: UI and content, needs review by a first-language speaker.
import { rules, questions, numbers, sequences } from './af-content.js';
export default {
  ui: {
    back: 'Terug', tagline: 'Slaag jou K53. Onthou elke reël.', streak: '{n}-dag-reeks',
    readiness: 'Gereedheid vir die leerlingtoets', readinessAria: '{s}: gereedheid',
    passLineHint: 'Die lyn is die slaagpunt. Jy moet <b>elke</b> afdeling op die dag slaag.',
    learnRules: 'Leer die reëls', ruleCardsSub: '{n} reëlkaarte · tik om te wys',
    smartReview: 'Slim hersiening', aboutToForget: 'Vrae wat jy op die punt staan om te vergeet', weakest: 'Jou swakste vrae',
    practise: 'Oefen {s}', mockTest: 'Proeftoets',
    memoryGames: 'Geheuespeletjies', numberMatch: 'Syferpare', numberMatchSub: 'Die syfers wat mense vergeet',
    stepsOrder: 'Stappe in volgorde', stepsOrderSub: 'K53-roetines',
    drivingPanel: 'Bestuurslisensie (K53 prakties)', drivingSub: 'Uit die amptelike K53-toetshandleiding. Bemeestering: <b>{n}%</b>',
    learnTest: 'Leer die toets', quizMe: 'Toets my', sources: 'Bronne en akkuraatheid', learn: 'Leer',
    hiddenFact: 'Versteekte feit — tik om te wys', tap: 'tik',
    stVerified: '✔ teen die bron nagegaan', stGeneral: 'algemene voertuigkennis (geen wetsteks nie)', stReview: '⚠ bronne verskil',
    showAll: 'Wys alles', memoryHook: '🧠 Geheuehaak', pictureIt: '🎬 Sien dit voor jou', testTrap: '⚠️ Toetsstrik', note: 'ℹ️ Nota',
    tapBlanksHint: 'Tik op die spasies om jouself te toets voordat jy hulle wys.',
    prev: '← Terug', next: 'Volgende →', testMe: 'Toets my ✓',
    questionOf: 'Vraag {i} van {n}', answers: 'Antwoorde', finishTest: 'Voltooi toets', seeResults: 'Sien uitslae',
    praise: ['Lekker! ✅', 'Sharp sharp ✅', 'Reg so! ✅', 'Mooi! ✅'],
    notQuite: 'Nie heeltemal nie — onthou dit:',
    results: 'Uitslae', passed: 'Jy sou GESLAAG het', greatRound: 'Goeie rondte!', notYetDrill: 'Nog nie — hou aan oefen', keepGoing: 'Hou aan',
    timeLine: 'Tyd: {n} min. Elke afdeling moet sy eie slaagpunt haal.',
    fixThese: 'Maak hierdie {n} reg', comeBack: 'Hierdie kom terug in Slim hersiening totdat jy hulle ken.',
    drill: 'Oefen my foute', home: 'Tuis',
    matchHint: 'Tik ’n syfer, tik dan wat dit beteken.', matched: '{d}/{r} gepaar',
    mistake1: '{n} fout', mistakeN: '{n} foute',
    perfectSecs: 'Perfek! {s} s', newBest: 'Nuwe persoonlike rekord!', lockIn: 'Prent dit in', playAgain: 'Speel weer',
    orderHint: 'Tik die stappe in die regte volgorde. Gebou uit die amptelike K53-handleiding en die Wet.',
    stepsCount: '{n} stappe', best: 'beste: {x}', whatFirst: 'Wat kom eerste? Tik die volgende stap.',
    stepOf: 'Stap {i} van {n}', notYetStep: 'Nog nie — stap {i} van {n}',
    perfectOrder: 'Perfekte volgorde!', fullRoutine: 'Die volle roetine', tryAgain: 'Probeer weer', otherRoutines: 'Ander roetines',
    aboutP1: '<b>Ryvo is ’n studiehulp, nie die amptelike toets nie.</b> Die vrae is uit die wet geskryf — dit is nie die DLTC se vraebank nie.',
    aboutP2: '<b>{v} van {t}</b> reëls is woord vir woord teen die primêre bron nagegaan. {g} is algemene voertuigkennis sonder wetsteks. {r} het botsende amptelike bronne en is op sy kaart gemerk.',
    sourcesH: 'Bronne',
    aboutFormat: 'Die formaat van die leerlingtoets wat vir die proeftoets gebruik word (28 reëls, 28 tekens, 8 kontroles; slaag ≈ 22, 23 en 6) word wyd gerapporteer, maar is nie in die wet gepubliseer nie. Bevestig by jou DLTC.',
    aboutPrivacy: 'Jou vordering bly op hierdie foon. Geen rekening nie. Geen data ná die eerste laai nie.',
    reset: 'Vee my vordering uit', resetConfirm: 'Vee alle vordering op hierdie foon uit?',
    contentNote: 'Reëlkaarte en vrae is nog in Engels terwyl ons hulle vertaal.',
    installTitle: 'Installeer Ryvo op jou foon', installSub: 'Maak oop soos ’n app en werk sonder data.', installBtn: 'Installeer', installIos: 'Tik die Deel-knoppie (die vierkant met ’n pyl ↑), rol af en tik “Add to Home Screen” (Voeg by tuisskerm).', installAndroid: 'Tik die ⋮-kieslys regs bo, dan “Add to Home screen” of “Install app”. Op Samsung Internet: ☰ → “Add page to” → “Home screen”.', installInApp: 'Jy het dit binne ’n ander app oopgemaak (soos WhatsApp of Facebook), wat nie apps kan installeer nie. Tik ⋮ of ••• en kies “Open in Chrome” (of Safari), en installeer dan daarvandaan.', installHide: 'Versteek',
    language: 'Taal', draftNote: 'Konsepvertaling — word nog deur moedertaalsprekers nagegaan.'
  },
  sections: {
    rules: { name: 'Padreëls', short: 'Reëls' }, signs: { name: 'Tekens en merke', short: 'Tekens' },
    controls: { name: 'Voertuigkontroles', short: 'Kontroles' }, driving: { name: 'K53-bestuurstoets', short: 'Bestuur' }
  },
  rules: rules, questions: questions, numbers: numbers, sequences: sequences
};
