# Trouve le chat 🐱

Un jeu de Théa (3 ans, tablette) : un grand tableau peint, plein de gens et de choses, où 5 chats sont cachés. On les cherche et on les tape.

## Règles du jeu

- **Menu** : les 2 tableaux en grandes miniatures, une tape lance la partie (lien direct : `#s=cour`, `#s=marche`).
- **Partie** : 5 chats tirés au hasard parmi les cachettes du tableau (cachettes, robes et sens différents à chaque partie). En haut, 5 silhouettes grises.
- **Tape sur un chat** : miaou, le chat grossit dans une loupe et fait un bond, un rond de couleur reste autour de lui, sa vignette s'envole dans sa case.
- **Tape à côté** : une petite onde sous le doigt, rien d'autre (pas d'échec).
- **Tableau plus large que l'écran** (portrait, téléphone) : on le fait glisser au doigt.
- **Indices** : après 15 s sans trouver, une grande lueur pulse vers un chat (le tableau glisse vers lui s'il est caché hors de l'écran) ; après 30 s, la lueur se resserre.
- **Fin** : confettis, les chats sautillent, puis un gros ▶️ (nouvelle partie, nouveau tirage) et les 2 tableaux pour changer.

Aucun texte, aucune voix (bruitages synthétisés), jeu compréhensible son coupé.

## Contenu

| Tableau | Clé | Cachettes |
|---|---|---|
| La cour du café (Méditerranée) | `cour` | 14 : toit, rebords du mur, mur du fond, branche du figuier, panier du vélo, pot du citronnier, bassin, marches, chaises vides, carrelage |
| Le marché de Noël | `marche` | 17 : 5 jardinières enneigées, clocher, banc, congère, sous la charrette, traîneau, tonneau, marche du kiosque, brouette, panier de pommes de pin, neige de la place |

12 chats peints (même style que les tableaux) : assis (roux, noir, crème, tigré, chaton blanc), couchés (gris en boule, siamois, calico), qui marchent / s'étirent (smoking, blanc et roux), têtes qui dépassent (roux, gris).

Tableaux et chats peints par Gemini (consignes dans `art-src/`, gitignoré), à valider par Alban sur la tablette.

## Fichiers

`index.html`, `style.css`, `game.js` (moteur), `content.js` (chats, tableaux, cachettes, réglages), `art/`, `sounds/`, `vendor/` (GSAP 3.15.1 + Draggable, InertiaPlugin, MotionPathPlugin ; Howler 2.2.4 ; canvas-confetti 1.9.4), `thea-kit.js` (kit commun), `sw.js` + `manifest.json` + `icons/` (hors ligne, appli), `tools/` (tests, captures, outils de fabrication).

## Tests

```sh
node tools/play-check.js 2>&1 | tail -20      # parties complètes au doigt simulé, 3 tailles d'écran
node tools/shot.js /tmp/chat-shots             # captures
```
