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
    teinte: 'saturate(.8) contrast(.9) brightness(.98) sepia(.12)',   // soleil chaud
    l: { w: 2560, h: 1429, hides: [   // paysage (bg-l.webp)
      { id: 'toit', x: 28, y: 6.2, s: 3.8, p: 'sit lie walk' },   // faîte du toit de tuiles
      { id: 'rebord-g', x: 27.5, y: 29.7, s: 4.2, p: 'sit lie walk' },   // haut du mur bleu, sous la fenêtre de la fille
      { id: 'rebord-d', x: 78.4, y: 29.4, s: 3.8, p: 'sit lie' },   // bout du rebord, après les pots
      { id: 'mur-fond', x: 72.8, y: 28.6, s: 3.8, p: 'sit lie peek' },   // haut du mur blanc du fond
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
      { id: 'balcon', x: 5.5, y: 29.5, s: 3.8, p: 'sit lie walk' },   // dalle du balcon de gauche, devant la rambarde
      { id: 'rebord-milieu', x: 41.5, y: 29, s: 3.6, p: 'sit peek' },   // haut du mur bleu, entre les bougainvilliers et les feuilles du figuier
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
      { id: 'toit-tuiles', x: 33, y: 8.3, s: 3, p: 'sit lie walk' },   // bas du toit de tuiles, au-dessus de la fenêtre de la fillette
      { id: 'rebord-fillette', x: 29, y: 21.7, s: 3, p: 'sit' },   // rebord de la fenêtre, à gauche de la fillette
      { id: 'jardiniere-balcon', x: 20, y: 23, s: 3.8, p: 'peek' },   // derrière la jardinière de géraniums du balcon
      { id: 'rebord-petite-fenetre', x: 69, y: 24.5, s: 2.8, p: 'sit' },   // rebord de la petite fenêtre du fond à droite
      { id: 'haut-mur-jardin', x: 78, y: 21.2, s: 2.8, p: 'sit lie walk peek' },   // haut du mur blanc du jardin, sous le linge
      { id: 'muret-pots-gauche', x: 33, y: 30.5, s: 3.4, p: 'sit lie walk' },   // dessus du muret, entre les pots de fleurs
      { id: 'muret-pots-centre', x: 54.5, y: 30.9, s: 3.4, p: 'sit lie walk' },   // dessus du muret, sous la fenêtre de la grand-mère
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
    teinte: 'saturate(.72) contrast(.88) brightness(.9) sepia(.08)',   // crépuscule sous la neige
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
      { id: 'cheminee-milieu', x: 53.5, y: 18.3, s: 1.6, p: 'sit' },   // haut de la cheminée en briques de la maison du milieu
      { id: 'cheminee-pignon', x: 61.5, y: 18, s: 1.8, p: 'sit' },   // haut de la cheminée derrière le grand pignon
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
  plage: {
    bgc: '#e8c98a',
    teinte: 'saturate(.85) contrast(.9) brightness(1.02) sepia(.1)',   // plein soleil
    l: { w: 2560, h: 1429, hides: [   // paysage (bg-l.webp)
      { id: 'ponton', x: 31, y: 19.3, s: 2.8, p: 'sit lie walk' },   // planches du ponton, entre les promeneurs
      { id: 'tour', x: 62.5, y: 28.3, s: 4, p: 'sit lie' },   // plancher de la tour de surveillance
      { id: 'comptoir', x: 37.5, y: 35.7, s: 4.3, p: 'sit lie' },   // comptoir du kiosque à glaces
      { id: 'panneau', x: 32, y: 38.9, s: 4, p: 'peek' },   // derrière le chevalet ardoise du kiosque
      { id: 'jetee', x: 67, y: 38.5, s: 4.5, p: 'sit lie walk' },   // dalles de la jetée, au pied de la tour
      { id: 'rocher-mer', x: 79, y: 42.3, s: 3.8, p: 'sit' },   // rocher au bout de la jetée
      { id: 'jetee-transats', x: 47, y: 43.5, s: 4.5, p: 'sit lie walk' },   // dalles devant les transats de la jetée
      { id: 'terrasse-jaune', x: 11.5, y: 46.6, s: 4.8, p: 'sit lie' },   // terrasse en bois de la cabine jaune
      { id: 'terrasse-rose', x: 22.5, y: 45.8, s: 4.8, p: 'sit lie' },   // terrasse en bois de la cabine rose
      { id: 'caisses', x: 61, y: 46.3, s: 4.5, p: 'sit lie peek' },   // dessus de la pile de caisses
      { id: 'barque-blanche', x: 79, y: 47.8, s: 4.2, p: 'sit lie' },   // banc de la barque blanche
      { id: 'barque', x: 72.5, y: 51, s: 4.8, p: 'sit lie' },   // banc de la barque en bois
      { id: 'promenade', x: 22, y: 52, s: 5, p: 'sit lie walk' },   // trottoir de la promenade, devant les cabines
      { id: 'rocher', x: 35.3, y: 57.3, s: 5, p: 'sit' },   // rocher au pied de la digue
      { id: 'muret', x: 10, y: 59.2, s: 5.5, p: 'sit lie walk' },   // haut du muret de la digue
      { id: 'banc', x: 8, y: 70.8, s: 6.5, p: 'sit lie walk' },   // assise du banc
      { id: 'serviette-homme', x: 71.5, y: 69, s: 5.5, p: 'sit lie' },   // serviette roulée à côté du monsieur
      { id: 'serviette-rouge', x: 93, y: 68.5, s: 5.5, p: 'sit lie walk' },   // serviette rouge à droite
      { id: 'serviette-rayee', x: 40, y: 72.5, s: 6.5, p: 'sit lie walk' },   // serviette rayée sous le parasol
      { id: 'sable-centre', x: 33, y: 76, s: 6.5, p: 'sit lie walk' },   // sable libre entre le lecteur et le château
      { id: 'sable-g', x: 9, y: 77.5, s: 7, p: 'sit lie walk' },   // sable libre devant le banc
      { id: 'sable-fille', x: 60, y: 79, s: 6.5, p: 'sit lie walk' },   // sable entre la fillette au seau et les transats
      { id: 'sable-milieu', x: 72, y: 80.5, s: 6.5, p: 'sit lie walk' },   // sable libre sous le garçon au cerf-volant
      { id: 'glaciere', x: 23.5, y: 82.3, s: 5.5, p: 'sit lie peek' },   // couvercle de la glacière bleue
      { id: 'sable-chateau', x: 46.5, y: 85, s: 7, p: 'sit lie walk' },   // sable à droite du château de sable
      { id: 'chateau', x: 38.5, y: 87.3, s: 6.5, p: 'peek' },   // derrière le rempart du château de sable
      { id: 'transat-rouge', x: 81, y: 89.2, s: 6.5, p: 'sit lie' },   // toile du transat rayé rouge, vide
      { id: 'bouee', x: 68, y: 89.5, s: 7, p: 'sit lie' },   // dans la bouée orange
      { id: 'panier', x: 7, y: 89.8, s: 5.5, p: 'peek' },   // panier du pique-nique
      { id: 'transat-bleu', x: 93.5, y: 90.8, s: 6.5, p: 'sit lie' },   // toile du transat bleu, vide
      { id: 'serviette-bleue', x: 59, y: 91, s: 7.5, p: 'sit lie walk' },   // grande serviette bleue
    ] },
    p: { w: 1600, h: 2385, hides: [   // portrait repeint (bg-p.webp)
      { id: 'ponton', x: 66.5, y: 21.6, s: 1.3, p: 'sit lie walk' },   // planches du ponton du phare
      { id: 'barque-loin', x: 79, y: 26.7, s: 1.4, p: 'sit lie' },   // barque blanche du fond
      { id: 'barque-blanche', x: 70.6, y: 28.9, s: 1.5, p: 'sit lie' },   // banc de la barque blanche
      { id: 'barque', x: 60.5, y: 31.6, s: 1.7, p: 'sit lie' },   // banc de la barque en bois
      { id: 'sable-mer', x: 30, y: 36, s: 1.7, p: 'sit lie walk' },   // sable au bord de l'eau
      { id: 'sable-drapeau', x: 70, y: 36.5, s: 1.7, p: 'sit lie walk' },   // sable près du drapeau rouge
      { id: 'grand-rocher', x: 50, y: 37.5, s: 2, p: 'sit lie walk' },   // dessus du grand rocher plat
      { id: 'rocher-d', x: 62.7, y: 39, s: 2, p: 'sit lie' },   // rocher de droite
      { id: 'rocher-g', x: 35.5, y: 39.8, s: 2, p: 'sit lie' },   // rocher de gauche
      { id: 'sable-g', x: 24, y: 41.6, s: 2.2, p: 'sit lie walk' },   // sable au-dessus des cabines
      { id: 'tour', x: 86, y: 42.6, s: 2.2, p: 'sit lie' },   // plancher de la tour de surveillance
      { id: 'sable-kiosque', x: 55, y: 44.5, s: 2.4, p: 'sit lie walk' },   // sable derrière le kiosque
      { id: 'comptoir', x: 57.5, y: 53.2, s: 3.2, p: 'sit lie' },   // comptoir du kiosque à glaces
      { id: 'panneau', x: 51.5, y: 55.7, s: 3, p: 'peek' },   // derrière le chevalet ardoise
      { id: 'promenade', x: 69, y: 58, s: 3.6, p: 'sit lie walk' },   // dalles de la promenade, devant les planches de surf
      { id: 'terrasse-rose', x: 36.5, y: 60.3, s: 3.4, p: 'sit lie' },   // terrasse en bois de la cabine rose
      { id: 'terrasse-jaune', x: 26, y: 61, s: 3.4, p: 'sit lie' },   // terrasse en bois de la cabine jaune
      { id: 'rocher-mur', x: 80.6, y: 63.8, s: 3.8, p: 'sit' },   // gros rocher au pied de la digue
      { id: 'promenade-g', x: 44, y: 63.4, s: 3.8, p: 'sit lie walk' },   // dalles de la promenade, devant les cabines
      { id: 'caisses', x: 90, y: 63.4, s: 3.8, p: 'sit lie peek' },   // dessus des caisses
      { id: 'muret', x: 55, y: 65.6, s: 4, p: 'sit lie walk peek' },   // haut du muret de la digue
      { id: 'muret-g', x: 18, y: 69, s: 4.4, p: 'sit lie walk' },   // haut du muret de gauche
      { id: 'serviette-jaune', x: 76, y: 78.5, s: 5, p: 'sit lie' },   // serviette jaune près du chapeau
      { id: 'sable-parasol', x: 32, y: 79, s: 5.5, p: 'sit lie walk' },   // sable à l'ombre du parasol orange
      { id: 'banc', x: 12.5, y: 79.4, s: 5.5, p: 'sit lie' },   // assise du banc
      { id: 'sable-ombre', x: 52, y: 80, s: 5.5, p: 'sit lie walk' },   // sable à l'ombre, à côté du lecteur
      { id: 'serviette-rayee', x: 62.5, y: 80, s: 5.5, p: 'sit lie walk' },   // serviette rayée
      { id: 'sable-banc', x: 23, y: 81.5, s: 5.5, p: 'sit lie walk' },   // sable entre le banc et le pique-nique
      { id: 'sable-chateau', x: 72, y: 86, s: 6, p: 'sit lie walk' },   // sable entre le château et les transats
      { id: 'glaciere', x: 37.2, y: 87.6, s: 5, p: 'sit lie peek' },   // couvercle de la glacière bleue
      { id: 'sable-d', x: 82, y: 88.5, s: 6, p: 'sit lie walk' },   // sable près du seau rouge
      { id: 'chateau', x: 57, y: 90.8, s: 5, p: 'peek' },   // derrière le rempart du château de sable
      { id: 'panier', x: 11, y: 93.3, s: 5, p: 'peek' },   // panier du pique-nique
      { id: 'serviette-bleue', x: 87, y: 94, s: 6.5, p: 'sit lie walk' },   // grande serviette bleue
      { id: 'sable-bas', x: 50, y: 97, s: 6.5, p: 'sit lie walk' },   // sable entre les jouets, devant le château
    ] },
  },
  chambre: {
    bgc: '#f0d9b5',
    teinte: 'saturate(.7) contrast(.85) brightness(1.02) sepia(.15)',   // pastel doux, intérieur
    l: { w: 2560, h: 1429, hides: [   // paysage (bg-l.webp)
      { id: 'etagere', x: 30.2, y: 21.3, s: 4, p: 'sit' },   // étagère du bas, entre les voitures et la fusée
      { id: 'armoire', x: 39.5, y: 26, s: 4.5, p: 'sit lie peek' },   // dessus de l'armoire, après la boîte verte
      { id: 'lit-haut', x: 18, y: 38.5, s: 5, p: 'peek' },   // barrière du lit du haut
      { id: 'fenetre-g', x: 58.3, y: 38.8, s: 4, p: 'sit' },   // rebord de la fenêtre, avant la fougère
      { id: 'fenetre-d', x: 69, y: 38.8, s: 4, p: 'sit' },   // rebord de la fenêtre, entre les pots
      { id: 'commode', x: 60.8, y: 46.5, s: 4.5, p: 'sit' },   // dessus de la commode, entre la grue et les anneaux
      { id: 'bureau', x: 64.5, y: 51.5, s: 4.5, p: 'sit lie' },   // bout du petit bureau
      { id: 'lit-bas', x: 19, y: 61.5, s: 6, p: 'sit lie walk peek' },   // matelas du lit du bas
      { id: 'sol-tipi', x: 43.5, y: 63, s: 5.5, p: 'sit lie walk' },   // plancher devant la maison de poupée
      { id: 'chaise', x: 66.5, y: 62.5, s: 5, p: 'sit lie' },   // assise de la petite chaise
      { id: 'coffre', x: 73, y: 63.5, s: 5.5, p: 'peek' },   // bord du coffre à jouets
      { id: 'coussins', x: 87, y: 64.5, s: 6, p: 'sit lie' },   // pile de coussins par terre
      { id: 'sol-ballon', x: 33.5, y: 68.5, s: 6, p: 'sit lie walk' },   // plancher près du ballon, devant le tipi
      { id: 'pouf', x: 87, y: 75, s: 6.5, p: 'sit lie peek' },   // dessus du pouf violet
      { id: 'tambour', x: 25, y: 75.3, s: 6, p: 'peek' },   // derrière le tambour
      { id: 'tapis', x: 33.5, y: 80, s: 7, p: 'sit lie walk' },   // tapis, à côté du tambour
      { id: 'sol-g', x: 6, y: 80, s: 7, p: 'sit lie walk' },   // plancher sous le lit
      { id: 'panier-linge', x: 5, y: 85, s: 6, p: 'peek' },   // bord du panier à linge
      { id: 'garage', x: 79, y: 84.5, s: 6, p: 'sit lie' },   // toit du garage
      { id: 'table-the', x: 24.8, y: 88, s: 6.5, p: 'sit' },   // bout gauche de la table de la dînette
      { id: 'fauteuil', x: 94, y: 86, s: 7, p: 'sit lie' },   // assise du fauteuil
      { id: 'coussin-rose', x: 40, y: 93.5, s: 7, p: 'sit lie' },   // gros coussin rose par terre
    ] },
    p: { w: 1600, h: 2385, hides: [   // portrait repeint (bg-p.webp)
      { id: 'etagere', x: 42, y: 28.8, s: 3.5, p: 'sit' },   // étagère du bas, entre les voitures et la fusée
      { id: 'armoire-g', x: 23.5, y: 33.2, s: 3.8, p: 'sit' },   // dessus de l'armoire, avant les couvertures
      { id: 'armoire-d', x: 47, y: 33.2, s: 3.8, p: 'sit lie peek' },   // dessus de l'armoire, après la boîte verte
      { id: 'lit-haut', x: 25, y: 38.6, s: 4, p: 'peek' },   // barrière du lit du haut
      { id: 'fenetre', x: 83.5, y: 38.5, s: 3.5, p: 'sit' },   // rebord de la fenêtre, entre les pots
      { id: 'commode', x: 79.5, y: 46.5, s: 3.5, p: 'sit' },   // dessus de la commode, entre les cubes et les anneaux
      { id: 'lit-bas', x: 27, y: 57.5, s: 4.5, p: 'sit lie walk peek' },   // drap du lit du bas
      { id: 'tipi', x: 81, y: 57.5, s: 4, p: 'sit lie' },   // coussins dans le tipi
      { id: 'sol-commode', x: 67.5, y: 59.5, s: 4, p: 'sit lie walk' },   // plancher entre la maison de poupée et le tipi
      { id: 'chaise', x: 50, y: 63.3, s: 4.5, p: 'sit lie' },   // assise de la petite chaise
      { id: 'coffre', x: 88, y: 63.5, s: 4, p: 'peek' },   // bord du coffre à jouets
      { id: 'sol-cubes', x: 46, y: 67.5, s: 4.5, p: 'sit lie walk' },   // plancher au bord du tapis
      { id: 'tambour', x: 14.5, y: 72.6, s: 4.5, p: 'sit' },   // dessus du tambour
      { id: 'tapis-g', x: 24.5, y: 80.5, s: 5, p: 'sit lie walk' },   // tapis, dans la boucle du circuit
      { id: 'tapis-d', x: 86, y: 80, s: 5, p: 'sit lie walk' },   // tapis, après le pont
      { id: 'tapis-centre', x: 41, y: 83, s: 5, p: 'sit lie walk' },   // tapis, entre la dînette et le xylophone
      { id: 'tunnel', x: 62.8, y: 82, s: 4.5, p: 'peek' },   // derrière le tunnel du train
      { id: 'table-the', x: 26.5, y: 89.5, s: 5, p: 'sit lie' },   // devant de la table de la dînette
      { id: 'panier-linge', x: 11, y: 89.5, s: 5, p: 'peek' },   // bord du panier à linge
      { id: 'fauteuil', x: 88.5, y: 91.5, s: 6, p: 'sit lie' },   // assise du fauteuil
      { id: 'coussin-rose', x: 52, y: 95, s: 6, p: 'sit lie walk' },   // gros coussin rose par terre
    ] },
  },
  potager: {
    bgc: '#b18247',
    teinte: 'saturate(.8) contrast(.9) brightness(.97) sepia(.25)',   // automne doré
    l: { w: 2560, h: 1429, hides: [   // paysage (bg-l.webp)
      { id: 'grenier', x: 70.3, y: 21.5, s: 3.2, p: 'sit lie' },   // foin du grenier de la grange
      { id: 'toit-cabane', x: 32, y: 23.5, s: 3.8, p: 'sit lie walk' },   // faîte du toit de la cabane
      { id: 'foin-grange', x: 77.2, y: 30, s: 3.5, p: 'sit lie' },   // bottes de foin devant la grange
      { id: 'toit-puits', x: 46.5, y: 31.5, s: 3.8, p: 'sit lie' },   // petit toit du puits
      { id: 'seuil', x: 60.2, y: 34, s: 3.2, p: 'sit' },   // seuil de la porte de la ferme
      { id: 'muret-g', x: 77, y: 41.3, s: 4.2, p: 'sit lie walk' },   // haut du mur de pierres sèches
      { id: 'muret-d', x: 87, y: 42.5, s: 4.2, p: 'sit lie walk' },   // haut du mur, près du pommier
      { id: 'puits', x: 44.8, y: 44, s: 4, p: 'sit' },   // margelle du puits
      { id: 'herbe-cabane', x: 31.5, y: 50, s: 4.2, p: 'sit lie walk' },   // herbe devant la cabane à outils
      { id: 'brouette', x: 40.5, y: 51.8, s: 4, p: 'peek' },   // bord de la brouette de citrouilles
      { id: 'bac-tournesols', x: 55, y: 56.3, s: 4.8, p: 'sit lie walk' },   // terre du bac des tournesols, au pied du treillis
      { id: 'jardiniere-serre', x: 8, y: 58, s: 4.5, p: 'peek' },   // jardinière devant la serre
      { id: 'caisses-mur', x: 78.4, y: 53.5, s: 4, p: 'peek' },   // pile de caisses de pommes devant le mur
      { id: 'caisse-pommes', x: 72.5, y: 59.5, s: 4.5, p: 'peek' },   // caisse de pommes au bout du bac
      { id: 'herbe-pommier', x: 85, y: 62, s: 5, p: 'sit lie walk' },   // herbe sous le pommier
      { id: 'dalles-serre', x: 21.9, y: 62.3, s: 5, p: 'sit lie walk' },   // dalles devant la porte de la serre
      { id: 'coin-bac', x: 33.6, y: 64.7, s: 5.5, p: 'sit lie' },   // coin du bac des choux
      { id: 'herbe-arrosoir', x: 66.5, y: 66.5, s: 5.5, p: 'sit lie walk' },   // herbe près de l'arrosoir
      { id: 'foin-banc', x: 18.4, y: 69.5, s: 6, p: 'sit lie' },   // botte de foin à côté du banc
      { id: 'allee', x: 32.4, y: 70, s: 6, p: 'sit lie walk' },   // allée entre la grand-mère et le panier
      { id: 'banc-pique-nique', x: 73.4, y: 82, s: 6.5, p: 'sit lie' },   // banc libre de la table de pique-nique
      { id: 'chariot', x: 9.4, y: 83.3, s: 6.5, p: 'peek' },   // bord du chariot de citrouilles
      { id: 'terre-devant', x: 56.6, y: 89.6, s: 7.5, p: 'sit lie walk' },   // terre du bac du premier plan
    ] },
    p: { w: 1600, h: 2385, hides: [   // portrait repeint (bg-p.webp)
      { id: 'grenier', x: 56.4, y: 23.3, s: 3, p: 'sit lie' },   // foin du grenier de la grange
      { id: 'foin-grange', x: 69.5, y: 28.7, s: 3.2, p: 'sit lie' },   // bottes de foin devant la grange
      { id: 'seuil', x: 37.3, y: 31.9, s: 3, p: 'sit' },   // seuil de la porte de la ferme
      { id: 'herbe-grange', x: 62, y: 33.5, s: 3.3, p: 'sit lie walk' },   // herbe devant la grange
      { id: 'toit-cabane', x: 46.9, y: 33.8, s: 3.5, p: 'sit lie walk' },   // faîte du toit de la cabane
      { id: 'puits', x: 72, y: 42.6, s: 3.5, p: 'sit' },   // margelle du puits
      { id: 'herbe-puits', x: 62.5, y: 46.2, s: 3.8, p: 'sit lie walk' },   // herbe entre la cabane et le puits
      { id: 'muret', x: 81, y: 51.7, s: 3.8, p: 'sit lie walk' },   // haut du mur de pierres sèches
      { id: 'pot-serre', x: 39, y: 53.3, s: 2.8, p: 'peek' },   // pot devant la serre
      { id: 'caisses-mur', x: 83, y: 60, s: 3.5, p: 'peek' },   // pile de caisses de pommes devant le mur
      { id: 'brouette', x: 16, y: 61, s: 3.5, p: 'peek' },   // bord de la brouette de citrouilles
      { id: 'allee-serre', x: 38, y: 59, s: 4.2, p: 'sit lie walk' },   // allée devant la serre
      { id: 'bac-tournesols', x: 60, y: 64.5, s: 4, p: 'sit lie walk' },   // terre du bac des tournesols
      { id: 'caisse-pommes', x: 75.3, y: 64.8, s: 3.5, p: 'peek' },   // caisse de pommes au bout du bac
      { id: 'coin-bac', x: 21, y: 67.8, s: 4.2, p: 'sit lie walk' },   // herbe au coin du bac des choux
      { id: 'arrosoir', x: 79, y: 71, s: 4.5, p: 'sit lie walk' },   // herbe près de l'arrosoir
      { id: 'foin-banc', x: 24.5, y: 73, s: 4.5, p: 'sit lie' },   // botte de foin à côté du banc
      { id: 'citrouilles', x: 69.5, y: 75.3, s: 5, p: 'sit lie walk' },   // herbe derrière les citrouilles
      { id: 'panier', x: 38.9, y: 79, s: 3.5, p: 'peek' },   // panier de tomates sur l'allée
      { id: 'allee-panier', x: 50.5, y: 77, s: 5, p: 'sit lie walk' },   // allée près du panier
      { id: 'herbe-fermier', x: 67.6, y: 80.8, s: 5, p: 'sit lie walk' },   // herbe entre les citrouilles et la table
      { id: 'banc-pique-nique', x: 75, y: 86.4, s: 5.5, p: 'sit lie' },   // banc libre de la table de pique-nique
      { id: 'allee-devant', x: 45, y: 90.5, s: 5.5, p: 'sit lie walk' },   // allée derrière le garçon, devant la fillette à la citrouille
      { id: 'chariot', x: 8.5, y: 90.6, s: 5, p: 'peek' },   // bord du chariot de citrouilles
      { id: 'herbe-devant', x: 61, y: 94.5, s: 6, p: 'sit lie walk' },   // herbe au bord du bac du premier plan
    ] },
  },
  port: {
    bgc: '#b1ad9a',
    teinte: 'saturate(.82) contrast(.9) brightness(.98) sepia(.06)',   // ciel clair, bord de mer
    l: { w: 2560, h: 1429, hides: [   // paysage (bg-l.webp)
      { id: 'toit-beige', x: 56, y: 15.8, s: 3, p: 'sit lie walk' },   // faîte du toit de la maison beige, à droite de l'église
      { id: 'quai-fond', x: 49, y: 32.5, s: 3.2, p: 'sit lie walk' },   // pavés du quai du haut, devant les tonneaux de la maison blanche
      { id: 'tonneaux-grue', x: 61.7, y: 30.5, s: 3, p: 'sit' },   // dessus des tonneaux près de la grue
      { id: 'jetee-phare', x: 74, y: 25.8, s: 2.8, p: 'sit lie walk' },   // haut de la jetée du phare
      { id: 'quai-eglise', x: 40, y: 33, s: 3.5, p: 'sit lie walk' },   // quai du haut, devant l'église
      { id: 'quai-grue', x: 69, y: 34.6, s: 3.5, p: 'sit lie' },   // jetée ronde de la grue, devant la bitte
      { id: 'ponton', x: 55, y: 39.8, s: 3.8, p: 'sit lie walk' },   // planches du ponton, entre deux promeneurs
      { id: 'quai-terrasse', x: 24, y: 45, s: 4.2, p: 'sit lie walk' },   // quai de la terrasse du café, au bord du mur
      { id: 'muret-droit', x: 94, y: 40, s: 3.5, p: 'sit lie walk' },   // haut du muret derrière la barque retournée
      { id: 'tonneau-quai', x: 82.6, y: 43, s: 3.8, p: 'sit' },   // dessus d'un tonneau du quai de droite
      { id: 'quai-cordage', x: 77.5, y: 51.5, s: 4.5, p: 'sit lie' },   // quai de droite, à côté du cordage
      { id: 'pont-bateau', x: 30, y: 61.5, s: 4.5, p: 'sit lie' },   // pont arrière du bateau bleu à cabine blanche
      { id: 'cabine-verte', x: 68.5, y: 60.5, s: 4, p: 'sit lie' },   // toit rouge de la cabine du bateau vert
      { id: 'marche-haut', x: 84, y: 59, s: 5, p: 'sit lie' },   // marche du haut de l'escalier du quai
      { id: 'marche-bas', x: 86, y: 68.3, s: 5.5, p: 'sit lie' },   // marche du bas de l'escalier
      { id: 'brouette', x: 9, y: 64.8, s: 3.5, p: 'peek' },   // bord de la brouette de légumes
      { id: 'quai-gauche', x: 8, y: 75, s: 6.5, p: 'sit lie walk' },   // pavés entre l'ancre et le pêcheur
      { id: 'caisse-filet', x: 30, y: 75.5, s: 5, p: 'sit' },   // caisse à côté du pêcheur en ciré jaune
      { id: 'quai-bitte', x: 37.5, y: 79, s: 6, p: 'sit lie' },   // pavés entre la bitte d'amarrage et le marin
      { id: 'paves-centre', x: 49.5, y: 83, s: 6.5, p: 'sit lie walk' },   // pavés entre le marin et les deux enfants
      { id: 'cordage', x: 67, y: 80, s: 6.5, p: 'sit lie' },   // dessus du gros cordage enroulé
      { id: 'paves-mamie', x: 71, y: 85.5, s: 7, p: 'sit lie walk' },   // pavés devant la grand-mère au panier
      { id: 'paves-peintre', x: 82, y: 90, s: 7.5, p: 'sit lie walk' },   // pavés entre la grand-mère et le chevalet
      { id: 'paves-filet', x: 20.5, y: 88.5, s: 7.5, p: 'sit lie walk' },   // pavés sous le filet, devant les cagettes
      { id: 'tonneau-gauche', x: 2.8, y: 86, s: 6, p: 'sit' },   // dessus du tonneau de gauche
      { id: 'banc', x: 43, y: 95, s: 6, p: 'sit lie' },   // bout de l'assise du banc, à côté des enfants
      { id: 'panier-rames', x: 54, y: 91.5, s: 5, p: 'peek' },   // bord du panier aux rames
    ] },
    p: { w: 1600, h: 2385, hides: [   // portrait repeint (bg-p.webp)
      { id: 'toit-beige', x: 61, y: 20.2, s: 2, p: 'sit lie walk' },   // faîte du toit de la maison beige
      { id: 'jetee-phare', x: 78, y: 24.7, s: 1.6, p: 'sit lie walk' },   // haut de la jetée du phare
      { id: 'paves-marche', x: 53, y: 33, s: 2, p: 'sit lie walk' },   // pavés devant les tonneaux de l'étal de légumes
      { id: 'tonneau-grue', x: 64.2, y: 33.7, s: 2.2, p: 'sit' },   // dessus des tonneaux près de la grue
      { id: 'quai-haut', x: 40, y: 34, s: 2.3, p: 'sit lie walk' },   // pavés du quai du haut, après la terrasse
      { id: 'quai-terrasse', x: 32, y: 40.5, s: 2.8, p: 'sit lie walk' },   // quai de la terrasse, au bord du mur
      { id: 'ponton', x: 61, y: 41.8, s: 2.8, p: 'sit lie walk' },   // planches du ponton, entre deux promeneurs
      { id: 'muret-droit', x: 92, y: 48, s: 3, p: 'sit lie walk' },   // haut du muret derrière les tonneaux
      { id: 'tonneau-quai', x: 77, y: 51.3, s: 3.2, p: 'sit' },   // dessus d'un tonneau du quai de droite
      { id: 'cordage-quai', x: 77.5, y: 55, s: 3.8, p: 'sit lie' },   // dessus du cordage du quai de droite
      { id: 'cabine-jaune', x: 68, y: 57.9, s: 3.5, p: 'sit lie' },   // toit de la cabine jaune
      { id: 'pont-bateau', x: 29, y: 61.4, s: 3.8, p: 'sit lie' },   // pont arrière du bateau à cabine blanche
      { id: 'cabine-verte', x: 64, y: 63.3, s: 3.8, p: 'sit lie' },   // toit rouge de la cabine du bateau vert
      { id: 'marche-haut', x: 80.5, y: 58.8, s: 4, p: 'sit lie' },   // marche du haut de l'escalier
      { id: 'marche-bas', x: 85, y: 65, s: 4.5, p: 'sit lie' },   // marche du bas de l'escalier
      { id: 'brouette', x: 10, y: 66, s: 3.5, p: 'peek' },   // bord de la brouette du haut
      { id: 'quai-pecheurs', x: 24, y: 72, s: 4.5, p: 'sit lie walk' },   // pavés entre les deux pêcheurs, derrière le filet
      { id: 'cordage', x: 88.5, y: 72, s: 4.5, p: 'sit lie' },   // dessus du gros cordage à droite
      { id: 'caisse-pecheur', x: 11.5, y: 74.8, s: 4.5, p: 'sit' },   // caisse du pêcheur à casquette
      { id: 'caisse-filet', x: 38.5, y: 75.2, s: 4.5, p: 'sit' },   // caisse à côté du pêcheur en ciré jaune
      { id: 'paves-enfants', x: 58, y: 87.5, s: 5.5, p: 'sit lie walk' },   // pavés entre le banc et la grand-mère
      { id: 'paves-peintre', x: 84, y: 89.5, s: 5.5, p: 'sit lie walk' },   // pavés entre l'ancre et le tabouret du peintre
      { id: 'banc', x: 45, y: 90.5, s: 5, p: 'sit lie' },   // bout de l'assise du banc
      { id: 'panier-rames', x: 59, y: 90.8, s: 3.8, p: 'peek' },   // bord du panier aux rames
      { id: 'tonneau-gauche', x: 5, y: 91.3, s: 5.5, p: 'sit' },   // dessus du tonneau de gauche
      { id: 'barque', x: 85, y: 94.5, s: 5, p: 'sit lie' },   // banc de la barque en bois
    ] },
  },
  camping: {
    bgc: '#86904a',
    teinte: 'saturate(.78) contrast(.9) brightness(.95) sepia(.22)',   // fin de journée en forêt
    l: { w: 2560, h: 1429, hides: [   // paysage (bg-l.webp)
      { id: 'cheminee', x: 25.6, y: 12, s: 4, p: 'sit' },   // haut de la cheminée de la cabane
      { id: 'plateforme', x: 38, y: 16.2, s: 4, p: 'sit lie' },   // plancher de la cabane dans l'arbre
      { id: 'hamac-g', x: 35.5, y: 33.8, s: 3.5, p: 'lie' },   // creux du hamac derrière la cabane
      { id: 'porche', x: 23.5, y: 40.6, s: 4.3, p: 'sit lie' },   // plancher du porche de la cabane
      { id: 'marche-cabane', x: 28.2, y: 40.5, s: 4.5, p: 'sit lie' },   // marche du porche
      { id: 'herbe-cabane', x: 32, y: 41.5, s: 4.5, p: 'sit lie walk' },   // herbe entre la cabane et le van
      { id: 'toit-van', x: 37.8, y: 40.6, s: 4.5, p: 'sit lie walk' },   // toit du van
      { id: 'ponton', x: 64.5, y: 33.8, s: 3.5, p: 'sit lie walk' },   // planches du ponton
      { id: 'bois', x: 80.5, y: 50.3, s: 4.5, p: 'sit lie' },   // haut du tas de bûches
      { id: 'hamac-d', x: 84.5, y: 48.3, s: 4, p: 'lie' },   // creux du hamac de droite
      { id: 'herbe-tentes', x: 73, y: 50, s: 4.5, p: 'sit lie walk' },   // herbe entre la tente jaune et les bûches
      { id: 'souche', x: 44.5, y: 58.3, s: 5.5, p: 'sit lie walk' },   // dessus de la grosse souche
      { id: 'table', x: 22.5, y: 62.8, s: 5.5, p: 'sit' },   // bord de la table de pique-nique, devant les tasses
      { id: 'banc-g', x: 15.5, y: 66, s: 6, p: 'sit lie' },   // bout du banc du fond
      { id: 'banc-d', x: 34.5, y: 64.7, s: 6, p: 'sit lie walk' },   // bout droit du banc de devant
      { id: 'chaise', x: 55.5, y: 67.8, s: 5, p: 'sit lie' },   // siège de la chaise pliante vide
      { id: 'herbe-table', x: 37.5, y: 67.5, s: 6, p: 'sit lie walk' },   // herbe entre le banc et le feu
      { id: 'rondin-fond', x: 37, y: 77.8, s: 6.5, p: 'sit lie' },   // bout libre du rondin de gauche, près du feu
      { id: 'rondin-feu', x: 55, y: 75.1, s: 6, p: 'sit lie' },   // rondin à droite du feu
      { id: 'canoe', x: 84, y: 65.3, s: 5, p: 'peek' },   // bord du canoë posé dans l'herbe
      { id: 'herbe-canoe', x: 90, y: 71, s: 6, p: 'sit lie walk' },   // herbe au bout du canoë
      { id: 'panneau', x: 93.2, y: 76.5, s: 5, p: 'sit' },   // haut de la planche du panneau
      { id: 'herbe-centre', x: 75.5, y: 83.5, s: 7, p: 'sit lie walk' },   // herbe entre la mamie et la fille aux jumelles
      { id: 'glaciere', x: 26, y: 83.8, s: 6.5, p: 'sit' },   // couvercle de la glacière, à côté de la lanterne
      { id: 'rocher', x: 9, y: 85, s: 7.5, p: 'sit lie walk' },   // dessus du gros rocher moussu
      { id: 'rondin-bas', x: 58.8, y: 85.6, s: 7, p: 'sit' },   // bout libre du rondin de devant à droite
      { id: 'sac-couchage', x: 79.5, y: 89.2, s: 7, p: 'sit lie' },   // sac de couchage roulé
      { id: 'petit-rocher', x: 17, y: 90.2, s: 7.5, p: 'sit lie' },   // dessus du petit rocher moussu
      { id: 'panier', x: 66.8, y: 91.3, s: 6, p: 'peek' },   // bord du panier de pique-nique
    ] },
    p: { w: 1600, h: 2385, hides: [   // portrait (bg-p.webp)
      { id: 'cheminee', x: 26.5, y: 28.7, s: 2, p: 'sit' },   // haut de la cheminée de la cabane
      { id: 'plateforme', x: 38, y: 30.6, s: 2, p: 'sit lie' },   // plancher de la cabane dans l'arbre
      { id: 'hamac-g', x: 36.5, y: 40.6, s: 1.8, p: 'lie' },   // creux du hamac derrière la cabane
      { id: 'porche', x: 27, y: 43.8, s: 2.2, p: 'sit lie' },   // plancher du porche de la cabane
      { id: 'marche-cabane', x: 31, y: 44.8, s: 2.3, p: 'sit lie' },   // marche du porche
      { id: 'herbe-cabane', x: 28, y: 47, s: 2.4, p: 'sit lie walk' },   // herbe entre la cabane et le van
      { id: 'toit-van', x: 38.5, y: 48, s: 2.4, p: 'sit lie walk' },   // toit du van
      { id: 'ponton', x: 65.5, y: 41, s: 1.6, p: 'sit lie walk' },   // planches du ponton
      { id: 'bois', x: 79.5, y: 51.3, s: 2.2, p: 'sit lie' },   // haut du tas de bûches
      { id: 'hamac-d', x: 84.5, y: 50.3, s: 2, p: 'lie' },   // creux du hamac de droite
      { id: 'herbe-tentes-g', x: 19, y: 50.5, s: 2.6, p: 'sit lie walk' },   // herbe entre la tente orange et la tente verte
      { id: 'herbe-tentes', x: 77, y: 58.5, s: 2.8, p: 'sit lie walk' },   // herbe entre la grande tente et les bûches
      { id: 'souche', x: 48, y: 61.2, s: 3.2, p: 'sit lie walk' },   // dessus de la grosse souche
      { id: 'canoe', x: 84, y: 64.5, s: 3, p: 'peek' },   // bord du canoë posé dans l'herbe
      { id: 'table', x: 17, y: 66.3, s: 3, p: 'sit' },   // bord de la table de pique-nique, à côté des tasses
      { id: 'banc-g', x: 14, y: 67.8, s: 3.2, p: 'sit lie' },   // bout du banc du fond
      { id: 'banc-d', x: 38, y: 67.8, s: 3.5, p: 'sit lie walk' },   // bout droit du banc de devant
      { id: 'herbe-tente', x: 62, y: 67, s: 3.2, p: 'sit lie walk' },   // herbe entre la chaise vide et la tente bleue
      { id: 'chaise', x: 56.5, y: 68.8, s: 3, p: 'sit lie' },   // siège de la chaise pliante vide
      { id: 'rondin-fond', x: 32.8, y: 76.6, s: 3.6, p: 'sit lie' },   // bout libre du rondin de gauche, près du feu
      { id: 'rondin-feu', x: 58.5, y: 75.6, s: 3.6, p: 'sit lie' },   // rondin à droite du feu
      { id: 'herbe-centre', x: 26, y: 79, s: 4.2, p: 'sit lie walk' },   // herbe entre les enfants et le feu
      { id: 'herbe-mamie', x: 82.6, y: 79, s: 4.2, p: 'sit lie walk' },   // herbe entre la mamie et la fille aux jumelles
      { id: 'rondin-bas', x: 65, y: 81.8, s: 4.2, p: 'sit' },   // bout libre du rondin de devant à droite
      { id: 'rondin-homme', x: 43.5, y: 84.8, s: 4.2, p: 'sit' },   // bout libre du rondin de devant à gauche
      { id: 'herbe-feu', x: 70.3, y: 84.8, s: 4.2, p: 'sit lie walk' },   // herbe devant le rondin, au-dessus de la nappe
      { id: 'sac-couchage', x: 77.7, y: 86.6, s: 4.2, p: 'sit lie' },   // sac de couchage roulé
      { id: 'glaciere', x: 31.5, y: 87.4, s: 4.2, p: 'sit' },   // couvercle de la glacière, à côté de la lanterne
      { id: 'rocher', x: 13, y: 89.8, s: 4.8, p: 'sit lie walk' },   // dessus du gros rocher moussu
      { id: 'panier', x: 58.4, y: 90, s: 3.6, p: 'peek' },   // bord du panier de pique-nique
      { id: 'nappe', x: 81, y: 92.4, s: 4.6, p: 'sit lie walk' },   // coin libre de la nappe, à côté du sac de couchage
      { id: 'rondin-bouilloire', x: 46, y: 92.8, s: 4.6, p: 'sit' },   // bout du rondin de la bouilloire
    ] },
  },
};

const SETTINGS = {
  count: 10,        // chats par partie (10 robes différentes)
  scale: 1,         // pas de grossissement : la taille vient de `s` (perspective du tableau)
  minPx: 16,        // plancher d'un chat assis en px : ne joue que sur téléphone (tablette : ≥ 20 px déjà)
  teinte: 'saturate(.8) contrast(.9) brightness(.97)',   // filtre CSS par défaut (fondu dans la peinture) ; `teinte` d'un tableau le remplace
  hit: 12.5,        // zone de tape minimale (vmin ; ≥ 12 vmin, vérifié par le test)
  hitK: 1.3,        // zone de tape = 1,3 × le côté le plus long du chat (si plus grand)
  aide: 10,         // s sans rien trouver → le bouton d'aide 👆 bouge (l'aide ne vient jamais seule)
  glow: 18,         // diamètre de la lueur d'aide autour d'un chat (vmin)
};
