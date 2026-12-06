# Trouve le chat 🐱

Un jeu de Théa (3 ans, tablette) : un grand tableau peint, plein de gens et de choses, où 10 chats sont cachés. On les cherche et on les tape.

## Règles du jeu

- **Menu** : les 2 tableaux en grandes miniatures, une tape lance la partie (lien direct : `#s=cour`, `#s=marche`).
- **Tableau** : il remplit tout l'écran sous la barre, recadré sans jamais être étiré (une image peinte pour le paysage, une autre pour le portrait). Rien ne défile.
- **Partie** : 10 chats tous différents tirés au hasard parmi les cachettes visibles à l'écran (cachettes, robes et sens différents à chaque partie). En haut, 10 silhouettes grises (2 rangées de 5 en portrait).
- **Tape sur un chat** : miaou, le chat grossit, fait un bond et s'envole dans sa case : il disparaît du tableau.
- **Tape à côté** : une petite onde sous le doigt, rien d'autre (pas d'échec). Un glisser du doigt ne fait rien.
- **Tourner la tablette** en pleine partie : l'image change, les chats qui restent sont replacés, les trouvés restent trouvés.
- **Aide** : seulement sur demande, bouton main 👆 dans la barre du haut (kit commun). Après 10 s sans rien trouver, seul ce bouton bouge ; une tape dessus fait pulser une lueur autour d'un chat restant, jusqu'à ce qu'on le trouve.
- **Fin** : confettis, les vignettes sautillent, puis un gros ▶️ (nouvelle partie, nouveau tirage) et les 2 tableaux pour changer.

Aucun texte, aucune voix (bruitages synthétisés), jeu compréhensible son coupé.

## Contenu

| Tableau | Clé | Cachettes paysage | Cachettes portrait |
|---|---|---|---|
| La cour du café (Méditerranée) | `cour` | 24 : toit, balcon, rebords et haut des murs, figuier, escalier, panier du vélo, pots, caisse, bassin, chaises vides, carrelage | 22 : toit, fenêtres, balcon, muret, figuier, escalier, panier du vélo, fontaine, caisse, pot du citronnier, chaises vides, carrelage, panier d'oranges, tapis |
| Le marché de Noël | `marche` | 27 : jardinières enneigées, lucarne, clocher, chalet, banc, congère, charrette, traîneau, tonneau, kiosque, brouette, paniers, caisse d'oranges, neige de la place | 22 : cheminées, fenêtres, jardinières, toits des chalets, panier de branches, kiosque, cadeaux, pavés, banc, caisse, panier de bonnets |

36 chats peints (même style que les tableaux, 3 planches) : assis (roux, noir, crème, tigré, chartreux, blanc, écaille, gris et blanc, smoking, argenté, persan, chatons blanc / roux / noir / siamois), couchés (gris, siamois, calico, noir, chaton crème, tigré et blanc, angora roux, blanc en boule, écaille), qui marchent (smoking, blanc et roux, roux, tacheté, tigré gris, crème), têtes qui dépassent (roux, gris, noir, siamois, calico, smoking).

Tableaux et chats peints par Gemini (consignes dans `art-src/`, gitignoré), à valider par Alban sur la tablette.

## Fichiers

`index.html`, `style.css`, `game.js` (moteur), `content.js` (chats, tableaux, cachettes, réglages), `art/` (`<tableau>/bg-l.webp`, `bg-p.webp`, `thumb.webp` ; `chats/*.webp`), `sounds/`, `vendor/` (GSAP 3.15.1 + MotionPathPlugin ; Howler 2.2.4 ; canvas-confetti 1.9.4), `thea-kit.js` (kit commun), `sw.js` + `manifest.json` + `icons/` (hors ligne, appli), `tools/` (tests, captures, outils de fabrication).

## Tests

```sh
node tools/play-check.js 2>&1 | tail -20      # parties complètes au doigt simulé, 5 tailles d'écran, rotation en pleine partie
node tools/shot.js /tmp/chat-shots             # captures (menu, début, 3 trouvés, une cachette = un chat)
```
