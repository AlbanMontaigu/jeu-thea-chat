/* Trouve le chat : CONTENU (données seulement, pas de logique).
 *
 * CHATS : autocollants peints (art/chats/*.webp, détourés de art-src/spr/chats1.png, chats2.png, chats3.png).
 *   w, h  : taille de l'image en px (proportions) ;
 *   pose  : sit (assis), lie (couché), walk (marche / s'étire : surface longue), peek (tête qui dépasse,
 *           bord bas coupé net, posé SUR l'arête d'un mur, d'un rebord, d'un panier) ;
 *   k     : hauteur relative à un chat assis (assis = 1).
 *
 * SCENES : les tableaux, une image par orientation : l = paysage (art/<clé>/bg-l.webp 2560×1429), p = portrait
 *   repeint (bg-p.webp 1600×2385) ; thumb.webp pour le menu. Recadrage cover : une cachette rognée n'est pas tirée.
 *   hides (par orientation) : cachettes en % de l'image, mesurées sur l'image :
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
  'tete-roux':   { w: 264, h: 176, pose: 'peek', k: 0.55 },
  'tete-gris':   { w: 260, h: 174, pose: 'peek', k: 0.55 },
  // planche 2
  chartreux:      { w: 231, h: 360, pose: 'sit',  k: 1 },
  'noir-couche':  { w: 360, h: 260, pose: 'lie',  k: 0.62 },
  'roux-marche':  { w: 357, h: 360, pose: 'walk', k: 1 },
  blanc:          { w: 221, h: 360, pose: 'sit',  k: 1 },
  'tete-noir':    { w: 222, h: 168, pose: 'peek', k: 0.55 },
  ecaille:        { w: 213, h: 360, pose: 'sit',  k: 1 },
  tachete:        { w: 360, h: 230, pose: 'walk', k: 0.7 },
  'chaton-creme': { w: 360, h: 241, pose: 'lie',  k: 0.56 },
  'tete-siamois': { w: 232, h: 181, pose: 'peek', k: 0.55 },
  'gris-blanc':   { w: 255, h: 360, pose: 'sit',  k: 1 },
  'chaton-roux':  { w: 212, h: 360, pose: 'sit',  k: 0.82 },
  'tigre-couche': { w: 360, h: 220, pose: 'lie',  k: 0.56 },
  // planche 3
  'tuxedo-assis': { w: 218, h: 360, pose: 'sit',  k: 1 },
  'roux-angora':  { w: 360, h: 249, pose: 'lie',  k: 0.6 },
  'gris-marche':  { w: 360, h: 336, pose: 'walk', k: 0.95 },
  'chaton-noir':  { w: 261, h: 360, pose: 'sit',  k: 0.82 },
  'tete-calico':  { w: 220, h: 174, pose: 'peek', k: 0.55 },
  'blanc-boule':  { w: 360, h: 284, pose: 'lie',  k: 0.58 },
  'creme-marche': { w: 360, h: 237, pose: 'walk', k: 0.72 },
  argente:        { w: 248, h: 360, pose: 'sit',  k: 1 },
  'tete-tuxedo':  { w: 222, h: 176, pose: 'peek', k: 0.55 },
  'chaton-siamois': { w: 265, h: 360, pose: 'sit', k: 0.82 },
  'ecaille-couche': { w: 360, h: 265, pose: 'lie', k: 0.6 },
  persan:         { w: 267, h: 360, pose: 'sit',  k: 1 },
};

const SCENES = {
  cour: {
    bgc: '#d9a27c',
    l: { w: 2560, h: 1429, hides: [   // paysage (bg-l.webp)
      { id: 'toit', x: 28, y: 6.2, s: 4.4, p: 'sit lie walk' },   // faîte du toit de tuiles
      { id: 'rebord-g', x: 27.5, y: 29.7, s: 5.5, p: 'sit lie walk' },   // haut du mur bleu, sous la fenêtre de la fille
      { id: 'rebord-d', x: 78.4, y: 29.4, s: 4.2, p: 'sit lie' },   // bout du rebord, après les pots
      { id: 'mur-fond', x: 72.8, y: 28.6, s: 4.5, p: 'sit lie peek' },   // haut du mur blanc du fond
      { id: 'figuier', x: 59.8, y: 40.7, s: 5, p: 'lie' },   // branche du figuier
      { id: 'panier-velo', x: 62.6, y: 59.5, s: 4.2, p: 'peek' },   // panier du vélo
      { id: 'pot-citron', x: 23.6, y: 61.4, s: 5.5, p: 'sit peek' },   // bord du grand pot du citronnier
      { id: 'fontaine', x: 75.5, y: 65.3, s: 6, p: 'sit lie' },   // bord du bassin
      { id: 'marche-h', x: 93, y: 66.1, s: 6.5, p: 'sit lie' },   // marche de l'escalier
      { id: 'marche-b', x: 93.5, y: 77.4, s: 7, p: 'sit lie walk' },   // dernière marche
      { id: 'chaise-d', x: 43.6, y: 80, s: 7, p: 'sit lie' },   // chaise vide (table de l'ordinateur)
      { id: 'chaise-g', x: 23, y: 83.4, s: 7.5, p: 'sit lie' },   // chaise vide (table de la lectrice)
      { id: 'sol-g', x: 30.5, y: 84.8, s: 8, p: 'sit lie walk' },   // carrelage entre les tables
      { id: 'sol-d', x: 59.5, y: 91.5, s: 6.8, p: 'sit lie walk' },   // carrelage près des oranges
      { id: 'balcon', x: 5.5, y: 29.5, s: 4.5, p: 'sit lie walk' },   // dalle du balcon de gauche, devant la rambarde
      { id: 'rebord-milieu', x: 41.5, y: 29, s: 4, p: 'sit peek' },   // haut du mur bleu, entre les bougainvilliers et les feuilles du figuier
      { id: 'marche-haut', x: 86.5, y: 43, s: 4.5, p: 'sit lie' },   // marche du haut de l'escalier, entre la rampe et un pot
      { id: 'fourche-figuier', x: 51.5, y: 55.5, s: 5, p: 'sit lie' },   // fourche du tronc du figuier
      { id: 'caisse-bouteilles', x: 40, y: 65.8, s: 5, p: 'peek' },   // bord de la caisse de bouteilles près des cageots
      { id: 'pot-lavande', x: 17.3, y: 69.7, s: 5.5, p: 'peek' },   // bord du grand pot de lavande à gauche
      { id: 'sol-pots', x: 28.5, y: 73.5, s: 5.5, p: 'sit lie walk' },   // sol libre entre les pots de lavande et la chaise du garçon
      { id: 'bord-figuier', x: 49.5, y: 71.5, s: 5, p: 'sit lie walk' },   // bord en pierre au pied du figuier
      { id: 'sol-velo', x: 66.5, y: 72, s: 5, p: 'sit lie walk' },   // sol devant les roues du vélo
      { id: 'sol-centre', x: 50, y: 83.5, s: 6, p: 'sit lie walk' },   // sol entre la chaise vide et la table du couple
    ] },
    p: { w: 1600, h: 2385, hides: [   // portrait repeint (bg-p.webp)
      { id: 'toit-tuiles', x: 33, y: 8.3, s: 4, p: 'sit lie walk' },   // bas du toit de tuiles, au-dessus de la fenêtre de la fillette
      { id: 'rebord-fillette', x: 29, y: 21.7, s: 4, p: 'sit' },   // rebord de la fenêtre, à gauche de la fillette
      { id: 'jardiniere-balcon', x: 20, y: 23, s: 4.5, p: 'peek' },   // derrière la jardinière de géraniums du balcon
      { id: 'rebord-petite-fenetre', x: 69, y: 24.5, s: 3.5, p: 'sit' },   // rebord de la petite fenêtre du fond à droite
      { id: 'haut-mur-jardin', x: 78, y: 21.2, s: 2.8, p: 'sit lie walk peek' },   // haut du mur blanc du jardin, sous le linge
      { id: 'muret-pots-gauche', x: 33, y: 30.5, s: 4, p: 'sit lie walk' },   // dessus du muret, entre les pots de fleurs
      { id: 'muret-pots-centre', x: 54.5, y: 30.9, s: 4, p: 'sit lie walk' },   // dessus du muret, sous la fenêtre de la grand-mère
      { id: 'fourche-figuier', x: 61, y: 44.5, s: 4.5, p: 'sit' },   // fourche du tronc du figuier
      { id: 'branche-figuier', x: 75.5, y: 41.2, s: 4.5, p: 'sit lie' },   // grosse branche du figuier, près des figues
      { id: 'rebord-fenetre-bleue', x: 73.5, y: 55.2, s: 4.5, p: 'sit' },   // rebord de la fenêtre du mur bleu, entre les deux pots
      { id: 'marche-escalier', x: 89.3, y: 52.8, s: 4.5, p: 'sit' },   // marche de l'escalier de pierre, derrière la rampe
      { id: 'panier-velo', x: 64.3, y: 58.2, s: 2.9, p: 'peek' },   // dans le panier du vélo
      { id: 'bord-fontaine', x: 78.8, y: 64.5, s: 4.5, p: 'sit' },   // rebord du bassin de la fontaine
      { id: 'caisse-bouteilles', x: 43.8, y: 62.2, s: 3, p: 'peek' },   // derrière la caisse de bouteilles
      { id: 'pot-citronnier', x: 21.5, y: 59.2, s: 4, p: 'peek' },   // bord du grand pot du citronnier
      { id: 'sol-pots-lavande', x: 20, y: 72, s: 4.4, p: 'sit lie walk' },   // carrelage près des pots de lavande
      { id: 'chaise-vide-ordi', x: 46, y: 75.5, s: 5, p: 'sit lie' },   // assise de la chaise vide à côté de la table à l'ordinateur
      { id: 'chaise-vide-avant', x: 29, y: 83.5, s: 4.4, p: 'sit lie' },   // assise de la chaise vide près de la table aux fruits
      { id: 'sol-centre', x: 39, y: 86, s: 4.8, p: 'sit walk' },   // carrelage entre les chaises
      { id: 'sol-droite', x: 57.5, y: 80.5, s: 5.5, p: 'sit walk' },   // carrelage près de la chaise du garçon au t-shirt rayé
      { id: 'panier-oranges', x: 55.5, y: 92.1, s: 3.9, p: 'peek' },   // bord du panier d'oranges
      { id: 'tapis', x: 68.5, y: 95.7, s: 7, p: 'sit lie walk' },   // tapis rayé à côté de la pile de livres
    ] },
  },
  marche: {
    bgc: '#3c4f78',
    l: { w: 2560, h: 1429, hides: [   // paysage (bg-l.webp)
      { id: 'jardiniere-1', x: 3.6, y: 30.7, s: 4.5, p: 'sit lie peek' },   // jardinières enneigées
      { id: 'jardiniere-2', x: 29.7, y: 30.6, s: 4.3, p: 'sit lie peek' },
      { id: 'jardiniere-3', x: 34.6, y: 30.5, s: 4.3, p: 'sit lie peek' },
      { id: 'jardiniere-4', x: 46.6, y: 29.7, s: 4.3, p: 'sit lie peek' },
      { id: 'jardiniere-5', x: 77.2, y: 26.8, s: 4, p: 'sit lie peek' },
      { id: 'clocher', x: 16, y: 22.7, s: 2.9, p: 'sit lie' },   // corniche du clocher
      { id: 'banc', x: 12.8, y: 90.9, s: 7, p: 'sit lie' },   // banc
      { id: 'congere', x: 27, y: 92, s: 6, p: 'sit lie peek' },   // tas de neige
      { id: 'charrette', x: 42, y: 95, s: 8, p: 'lie' },   // sous la charrette à marrons
      { id: 'traineau', x: 71.5, y: 63.2, s: 6, p: 'sit lie' },   // siège du traîneau
      { id: 'tonneau', x: 97.3, y: 62, s: 6, p: 'sit lie' },   // dessus du tonneau
      { id: 'kiosque', x: 84, y: 66.4, s: 6, p: 'sit lie walk' },   // marche du kiosque
      { id: 'brouette', x: 89, y: 85, s: 5.3, p: 'peek' },   // bord de la brouette
      { id: 'pommes', x: 84.5, y: 80.5, s: 6.4, p: 'sit lie walk' },   // neige devant les cagettes
      { id: 'luges', x: 12.5, y: 70.5, s: 5.6, p: 'sit lie walk' },   // neige à côté des luges
      { id: 'place', x: 25.3, y: 83.5, s: 6.4, p: 'sit lie' },   // milieu de la place
      { id: 'pommes-pin', x: 24.8, y: 63.9, s: 4.5, p: 'peek' },   // panier de pommes de pin
      { id: 'lucarne', x: 5.5, y: 16.5, s: 2.5, p: 'sit' },   // rebord enneigé de la petite lucarne du toit à gauche
      { id: 'jardiniere-haute', x: 44, y: 18, s: 3, p: 'sit lie peek' },   // jardinière du dernier étage de la grande maison du milieu
      { id: 'jardiniere-sapin', x: 53.8, y: 30.5, s: 3, p: 'sit peek' },   // jardinière de la fenêtre juste à gauche de l'étoile du sapin
      { id: 'jardiniere-droite', x: 93, y: 27, s: 3, p: 'sit lie walk peek' },   // jardinière de la maison derrière le kiosque, à droite
      { id: 'fenetre-chalet', x: 67.5, y: 42.3, s: 2.5, p: 'sit' },   // rebord de la petite fenêtre du pignon du chalet des boissons chaudes
      { id: 'panier-osier', x: 39, y: 61.5, s: 4, p: 'peek' },   // bord du grand panier en osier devant le chalet des tricots
      { id: 'sol-sapin', x: 47, y: 64.5, s: 4.5, p: 'sit lie walk' },   // neige libre entre le chalet des gâteaux et le sapin
      { id: 'caisse-oranges', x: 89, y: 71.5, s: 5.5, p: 'peek' },   // bord avant de la caisse d'oranges près du kiosque
      { id: 'sol-lampadaire', x: 6.5, y: 76, s: 6, p: 'sit lie walk' },   // pavés enneigés à droite du lampadaire
      { id: 'sol-paves', x: 54, y: 86.5, s: 7, p: 'sit lie walk' },   // pavés libres entre la charrette de marrons et le bonhomme de neige
    ] },
    p: { w: 1600, h: 2385, hides: [   // portrait repeint (bg-p.webp)
      { id: 'cheminee-milieu', x: 53.5, y: 18.3, s: 2.1, p: 'sit' },   // haut de la cheminée en briques de la maison du milieu
      { id: 'cheminee-pignon', x: 61.5, y: 18, s: 2.6, p: 'sit' },   // haut de la cheminée derrière le grand pignon
      { id: 'rebord-fenetre-haute', x: 28.5, y: 27, s: 2.8, p: 'sit' },   // rebord enneigé de la petite fenêtre haute de la maison jaune
      { id: 'jardiniere-lucarne', x: 42.8, y: 26.1, s: 2.8, p: 'sit lie peek' },   // jardinière sous la fenêtre du haut de la maison blanche
      { id: 'jardiniere-pignon', x: 65.4, y: 26.7, s: 2.8, p: 'sit lie peek' },   // jardinière sous la fenêtre éclairée du grand pignon
      { id: 'rebord-maison-rose', x: 81.8, y: 26.3, s: 2.8, p: 'sit' },   // rebord enneigé de la fenêtre haute de la maison rose
      { id: 'jardiniere-petite-fenetre', x: 54.4, y: 33.5, s: 3, p: 'sit lie peek' },   // jardinière de la petite fenêtre entre deux maisons
      { id: 'rebord-fenetre-basse', x: 25.1, y: 40.2, s: 3, p: 'sit' },   // rebord de la petite fenêtre au-dessus du chalet à la couronne
      { id: 'toit-chalet-boules', x: 38.7, y: 38.6, s: 3, p: 'sit lie' },   // haut du toit enneigé du chalet des boules de Noël
      { id: 'toit-chalet-chocolat', x: 69.3, y: 39.3, s: 3, p: 'sit lie walk' },   // haut du toit enneigé du chalet du chocolat chaud
      { id: 'rebord-rose-bas', x: 79, y: 41.1, s: 3, p: 'sit' },   // rebord enneigé de la fenêtre basse de la maison rose
      { id: 'panier-branches', x: 36.4, y: 61.5, s: 2.7, p: 'peek' },   // grand panier de branches de sapin devant le chalet des écharpes
      { id: 'bord-kiosque', x: 79.4, y: 62.7, s: 3.8, p: 'sit walk' },   // rebord en pierre du kiosque des musiciens
      { id: 'paves-gauche', x: 28, y: 68, s: 4, p: 'sit lie walk' },   // pavés dans la neige entre les chalets et le sapin
      { id: 'cadeau-vert', x: 40, y: 71.5, s: 2.9, p: 'sit peek' },   // dessus du cadeau vert à gauche sous le sapin
      { id: 'cadeau-droite', x: 65.2, y: 71, s: 3.2, p: 'sit peek' },   // dessus du cadeau vert à droite sous le sapin
      { id: 'paves-droite', x: 75, y: 72.5, s: 4.2, p: 'sit lie walk' },   // pavés libres entre le sapin et les caisses d'oranges
      { id: 'neige-traces', x: 22.5, y: 85, s: 4.1, p: 'sit walk' },   // neige avec des traces de pas entre la famille et le couple
      { id: 'banc-bout', x: 27.5, y: 93, s: 4.4, p: 'sit lie' },   // bout droit de l'assise du banc, près de l'accoudoir
      { id: 'paves-devant', x: 54.7, y: 92.3, s: 5.5, p: 'sit lie walk' },   // pavés libres devant le bonhomme de neige
      { id: 'caisse-bois', x: 65, y: 94.2, s: 5.5, p: 'sit lie peek' },   // dessus de la caisse en bois posée dans la neige
      { id: 'panier-bonnets', x: 74, y: 94.4, s: 3.3, p: 'peek' },   // bord du panier de bonnets près de la brouette
    ] },
  },
};

const SETTINGS = {
  count: 10,        // chats par partie (10 robes différentes)
  minS: 4,          // un chat assis ne descend jamais sous 4 vmin (petit écran, cachette lointaine), avant scale
  scale: 1.25,      // grossissement de tous les chats (repérables par une enfant de 3 ans, sans être énormes)
  hit: 12.5,        // zone de tape minimale (vmin ; ≥ 12 vmin, vérifié par le test)
  hitK: 1.3,        // zone de tape = 1,3 × le côté le plus long du chat (si plus grand)
  aide: 10,         // s sans rien trouver → le bouton d'aide 👆 bouge (l'aide ne vient jamais seule)
  glow: 18,         // diamètre de la lueur d'aide autour d'un chat (vmin)
};
