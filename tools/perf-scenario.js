// Scénario de mesure pour ../jeux-thea/tools/perf-check.js (FRAMEWORK § 17) :
//   node ../jeux-thea/tools/perf-check.js . 2>&1 | tail -30
// accueil, puis les cartes qui pulsent (à 10 s) → départ (cour) → repos en jeu → 7 chats trouvés au doigt
// (+ 1 tape à côté) → aide 👆 (lueur + voile + main) → 3 derniers chats, fête (confetti) et écran de fin (▶️ pulse à 10 s)
const reste = () => { const c = __chat.state.cats.find(c => !c.found && c.hit); return c && c.hit; };
module.exports = {
  hash: '',
  phases: [
    { name: 'accueil', ms: 9500, rest: true },
    { name: 'pulse', ms: 5000, rest: true },   // au bout de 10 s, les cartes pulsent (décoration sans fin)
    { name: 'depart', ms: 2500, run: async (page, h) => { await h.tapEl('#menu .card[data-key="cour"]'); } },
    { name: 'repos', ms: 5000, rest: true },
    { name: 'jeu', run: async (page, h) => {
      await h.tap(640, 700); await h.wait(700);
      for (let i = 0; i < 7; i++) { await h.tapEl(reste); await h.wait(1500); } } },
    { name: 'aide', ms: 4000, run: async (page, h) => { await h.tapEl('.tk-help'); } },
    { name: 'fin', ms: 4500, run: async (page, h) => { for (let i = 0; i < 3; i++) { await h.tapEl(reste); await h.wait(1500); } } },
    { name: 'ecran-fin', ms: 9000 },                 // fin des confetti, l'écran de fin arrive
    { name: 'fin-pulse', ms: 5000, rest: true },     // écran de fin au repos : ▶️ pulse au bout de 10 s
  ],
};
