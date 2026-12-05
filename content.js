/* Trouve le chat : CONTENU (données seulement, pas de logique).
 *
 * CHATS : autocollants peints (art/chats/*.webp, détourés de art-src/spr/chats1.png).
 *   w, h  : taille de l'image en px (proportions) ;
 *   pose  : sit (assis), lie (couché), walk (marche / s'étire : surface longue), peek (tête qui dépasse,
 *           bord bas coupé net, posé SUR l'arête d'un mur, d'un rebord, d'un panier) ;
 *   k     : hauteur relative à un chat assis (assis = 1).
 *
 * SCENES : les tableaux (art/<clé>/bg.webp 2560×1429, thumb.webp).
 *   hides : cachettes en % de l'image, mesurées sur l'image :
 *     x, y : pied du chat (milieu du bas de l'autocollant ; pour peek : l'arête) ;
 *     s    : hauteur d'un chat assis à cet endroit, en % de la hauteur de l'image (perspective) ;
 *     p    : poses possibles.
 */
const CHATS = {
  roux:          { w: 207, h: 360, pose: 'sit',  k: 1 },
  noir:          { w: 229, h: 360, pose: 'sit',  k: 1 },
  creme:         { w: 232, h: 360, pose: 'sit',  k: 1 },
  tabby:         { w: 267, h: 360, pose: 'sit',  k: 1 },
  chaton:        { w: 239, h: 360, pose: 'sit',  k: 0.85 },
  gris:          { w: 360, h: 274, pose: 'lie',  k: 0.62 },
  siamois:       { w: 360, h: 267, pose: 'lie',  k: 0.66 },
  calico:        { w: 360, h: 245, pose: 'lie',  k: 0.56 },
  tuxedo:        { w: 359, h: 360, pose: 'walk', k: 1 },
  'tigre-blanc': { w: 331, h: 360, pose: 'walk', k: 0.86 },
  'tete-roux':   { w: 317, h: 176, pose: 'peek', k: 0.6 },
  'tete-gris':   { w: 313, h: 174, pose: 'peek', k: 0.6 },
};

const SCENES = {
  cour: {
    w: 2560, h: 1429, bgc: '#d9a27c',
    hides: [
      { id: 'toit',       x: 28,   y: 6.2,  s: 4.4,   p: 'sit lie walk' },       // faîte du toit de tuiles
      { id: 'rebord-g',   x: 27.5, y: 29.7, s: 5.5, p: 'sit lie walk' },       // haut du mur bleu, sous la fenêtre de la fille
      { id: 'rebord-d',   x: 78.4, y: 29.4, s: 5.2, p: 'sit lie' },            // bout du rebord, après les pots
      { id: 'mur-fond',   x: 71.5, y: 21.9, s: 4.5, p: 'sit lie peek' },       // haut du mur blanc du fond
      { id: 'figuier',    x: 58,   y: 39.6, s: 5,   p: 'lie' },            // branche du figuier
      { id: 'panier-velo',x: 62.6, y: 59.3, s: 6,   p: 'peek' },               // panier du vélo
      { id: 'pot-citron', x: 23.6, y: 61.4, s: 5.5, p: 'sit peek' },           // bord du grand pot du citronnier
      { id: 'fontaine',   x: 75,   y: 65,   s: 6,   p: 'sit lie' },            // bord du bassin
      { id: 'marche-h',   x: 93,   y: 69.6, s: 6.5, p: 'sit lie' },            // marche de l'escalier
      { id: 'marche-b',   x: 93.5, y: 77.4, s: 7,   p: 'sit lie walk' },       // dernière marche
      { id: 'chaise-d',   x: 43.6, y: 79.5, s: 7,   p: 'sit lie' },            // chaise vide (table de l'ordinateur)
      { id: 'chaise-g',   x: 23,   y: 82.8, s: 7.5, p: 'sit lie' },            // chaise vide (table de la lectrice)
      { id: 'sol-g',      x: 30.5, y: 84.8, s: 8,   p: 'sit lie walk' },       // carrelage entre les tables
      { id: 'sol-d',      x: 59.5, y: 91.5, s: 8.5, p: 'sit lie walk' },       // carrelage près des oranges
    ],
  },
  marche: {
    w: 2560, h: 1429, bgc: '#3c4f78',
    hides: [
      { id: 'jardiniere-1', x: 3.6,  y: 30.7, s: 4.5, p: 'sit lie peek' },     // jardinières enneigées
      { id: 'jardiniere-2', x: 29.7, y: 30.6, s: 4.3, p: 'sit lie peek' },
      { id: 'jardiniere-3', x: 34.6, y: 30.5, s: 4.3, p: 'sit lie peek' },
      { id: 'jardiniere-4', x: 46.6, y: 29.7, s: 4.3, p: 'sit lie peek' },
      { id: 'jardiniere-5', x: 77.2, y: 26.8, s: 4,   p: 'sit lie peek' },
      { id: 'clocher',      x: 16,   y: 22.7, s: 3.6, p: 'sit lie' },          // corniche du clocher
      { id: 'banc',         x: 12.5, y: 89.8, s: 7,   p: 'sit lie walk' },     // banc
      { id: 'congere',      x: 27,   y: 92,   s: 7.5, p: 'sit lie peek' },     // tas de neige
      { id: 'charrette',    x: 42,   y: 95,   s: 8,   p: 'lie' },              // sous la charrette à marrons
      { id: 'traineau',     x: 71.5, y: 63.2, s: 6,   p: 'sit lie' },          // siège du traîneau
      { id: 'tonneau',      x: 97.3, y: 61.5, s: 6,   p: 'sit lie' },          // dessus du tonneau
      { id: 'kiosque',      x: 84,   y: 66.4, s: 6,   p: 'sit lie walk' },     // marche du kiosque
      { id: 'brouette',     x: 89,   y: 85,   s: 7,   p: 'peek' },             // bord de la brouette
      { id: 'pommes',       x: 84.5, y: 80.5, s: 8,   p: 'sit lie walk' },     // neige devant les cagettes
      { id: 'luges',        x: 12.5, y: 70.5, s: 7,   p: 'sit lie walk' },     // neige à côté des luges
      { id: 'place',        x: 25.3, y: 83.5, s: 8,   p: 'sit lie' },          // milieu de la place
      { id: 'pommes-pin',   x: 24.8, y: 62.2, s: 6,   p: 'peek' },             // panier de pommes de pin
    ],
  },
};

const SETTINGS = {
  count: 5,         // chats par partie
  scale: 1.25,      // grossissement de tous les chats (repérables par une enfant de 3 ans, sans être énormes)
  hit: 14.5,        // zone de tape minimale (% de la hauteur de l'image ; ≥ 12 vmin, vérifié par le test)
  hitK: 1.3,        // zone de tape = 1,3 × le côté le plus long du chat (si plus grand)
  hint1: 15, hint2: 30,   // indices (s sans trouver) : lueur large puis resserrée
  glow1: 46, glow2: 20,   // diamètre de la lueur (% de la hauteur de l'image)
  colors: ['#ff7a59', '#ffc93c', '#5ec27a', '#4fb3ff', '#c77dff'],   // rond autour de chaque chat trouvé
};
