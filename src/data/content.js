// Tout le contenu "éditorial" du jeu : modes, adversaires, répliques, pions, trophées.

export const MODE_INFO = {
  classic: {
    id: 'classic',
    emoji: '🎯',
    name: 'Classique',
    tagline: 'L’original, indémodable.',
    color: '#FF5C7A',
    rules: [
      ['👆', 'Chacun pose un pion à tour de rôle.'],
      ['🎯', 'Le premier qui en aligne 3 gagne.'],
      ['🤝', 'Plateau plein sans alignement ? Match nul.'],
    ],
  },
  infinite: {
    id: 'infinite',
    emoji: '♾️',
    name: 'Infini',
    tagline: '3 pions max. Jamais de match nul !',
    color: '#35D6FF',
    rules: [
      ['3️⃣', 'Tu n’as droit qu’à 3 pions sur le plateau.'],
      ['💨', 'Quand tu poses le 4e, ton plus vieux pion disparaît.'],
      ['👀', 'Le pion qui clignote est le prochain à partir.'],
      ['🏆', 'Pas de match nul : ça dure jusqu’à ce que quelqu’un craque.'],
    ],
  },
  gobble: {
    id: 'gobble',
    emoji: '😋',
    name: 'Gloutons',
    tagline: 'Les gros mangent les petits.',
    color: '#4ADE80',
    rules: [
      ['📏', 'Chacun a 6 pions : 2 petits, 2 moyens, 2 gros.'],
      ['😋', 'Un pion peut recouvrir n’importe quel pion plus petit.'],
      ['🧠', 'Seul le pion du dessus compte pour l’alignement.'],
      ['👇', 'Choisis ta taille en bas, puis touche une case.'],
    ],
  },
  chaos: {
    id: 'chaos',
    emoji: '🌪️',
    name: 'Chaos',
    tagline: 'Bombes, tornades et fantômes.',
    color: '#FFD23F',
    rules: [
      ['💥', 'Tous les 3 coups, un événement surprise frappe le plateau.'],
      ['💣', 'Bombe, tornade, gel, fantôme, volte-face… tout peut arriver.'],
      ['😈', 'Un événement peut même offrir la victoire. C’est injuste, et c’est ça qui est bon.'],
      ['🧹', 'Plateau bloqué ? Grand ménage, et ça repart.'],
    ],
  },
};

export const MODE_LIST = ['classic', 'infinite', 'gobble', 'chaos'].map((id) => MODE_INFO[id]);

export const OPPONENTS = [
  {
    id: 'poulette',
    emoji: '🐔',
    name: 'Poulette',
    tag: 'Facile',
    tagColor: '#4ADE80',
    reward: 10,
    level: { mistake: 0.7, depth: { classic: 1, infinite: 1, gobble: 1, chaos: 1 } },
    bio: 'Joue avec ses pattes. Au hasard, surtout.',
    lines: {
      intro: ['Cot cot ! On joue à quoi déjà ?', 'J’ai pondu une stratégie. Enfin, un œuf.', 'Attention, je picore fort !'],
      think: ['Cot… cot… cot…', 'Là ? Non, là. Ou là ?', 'Je réfléchis avec mon bec.'],
      blocked: ['Hé ! C’était ma case !', 'Cot ?! Comment t’as vu ça ?'],
      good: ['Cot cot codeeeet !', 'Oh, j’ai fait exprès ? J’ai fait exprès !'],
      win: ['J’AI GAGNÉ ?! Appelez le poulailler !', 'Cot cot COUAC, dans tes plumes !'],
      lose: ['Bon… je retourne pondre.', 'Normal, j’ai un cerveau de poule.', 'Tu t’attaques à une poule. Bravo, champion.'],
      draw: ['Égalité ? Pour une poule, c’est une victoire.'],
      chaos: ['COT COT PANIQUE !', 'Le ciel nous tombe sur la crête !'],
    },
  },
  {
    id: 'kevin',
    emoji: '😎',
    name: 'Kévin',
    tag: 'Moyen',
    tagColor: '#FFD23F',
    reward: 20,
    level: { mistake: 0.3, depth: { classic: 2, infinite: 2, gobble: 2, chaos: 2 } },
    bio: '14 ans, « meilleur joueur du collège ».',
    lines: {
      intro: ['Wesh, prépare-toi à pleurer.', 'J’ai regardé 3 tutos, t’es cuit.', 'Fais vite, j’ai un devoir de maths à pas faire.'],
      think: ['Attends, je calcule… genre.', 'Easy. Trop easy.', 'Bouge pas, coup de génie en approche.'],
      blocked: ['Pfff, coup de chance.', 'Ouais ouais, je t’ai laissé faire.', 'T’as triché, j’en suis sûr.'],
      good: ['Trop fort le mec.', 'Ça, c’est du niveau pro.'],
      win: ['GG EZ. Retourne t’entraîner.', 'Je te l’avais dit. Le GOAT.', 'Screenshot ! Je l’envoie à tout le collège.'],
      lose: ['Ça lag de ouf ici !', 'Ma mère m’a appelé, ça compte pas.', 'J’avais le soleil dans les yeux.'],
      draw: ['Égalité… donc j’ai presque gagné.', 'On dit que j’ai gagné aux points ?'],
      chaos: ['C’est quoi ce bug ?!', 'Wesh, c’est truqué ce jeu !'],
    },
  },
  {
    id: 'mamie',
    emoji: '👵',
    name: 'Mamie Ginette',
    short: 'Mamie',
    tag: 'Difficile',
    tagColor: '#FF8A3D',
    reward: 35,
    level: { mistake: 0.08, depth: { classic: 9, infinite: 5, gobble: 2, chaos: 4 } },
    bio: 'Championne du club de Trifouilly depuis 1962.',
    lines: {
      intro: ['Installe-toi mon lapin, Mamie va te plumer.', 'Tu veux un biscuit avant de perdre ?', 'De mon temps, on jouait pour de l’argent.'],
      think: ['Voyons voir, mon chéri…', 'Je mets mes lunettes, une seconde.', 'Hmm, comme en 1962…'],
      blocked: ['Oh, le petit malin !', 'Tiens tiens, tu n’es pas si bête.', 'Bien vu mon poussin. Ça ne suffira pas.'],
      good: ['Et hop, comme une lettre à la poste.', 'Mamie tricote sa victoire.'],
      win: ['Mamie gagne toujours, mon lapin.', 'Allez, viens faire un bisou à la championne.', 'Tu diras à ta mère que tu as perdu contre une vieille.'],
      lose: ['Oh ! Petit galopin !', 'Je t’ai laissé gagner, tu es si mignon.', 'Plus de dessert pour toi ce soir.'],
      draw: ['Match nul. Tu progresses, mon trésor.', 'Pas mal ! Reprends un biscuit.'],
      chaos: ['Jésus Marie Joseph !', 'Qu’est-ce que c’est que ce cirque ?'],
    },
  },
  {
    id: 'zorglax',
    emoji: '👽',
    name: 'Zorglax',
    tag: 'Imbattable',
    tagColor: '#FF5C7A',
    reward: 60,
    level: { mistake: 0, depth: { classic: 9, infinite: 8, gobble: 3, chaos: 5 } },
    bio: 'A conquis 12 galaxies. Au morpion.',
    lines: {
      intro: ['Terrien. J’ai calculé 14 millions de parties. Tu en gagnes zéro.', 'Ton cerveau pèse 1,4 kg. C’est touchant.', 'Si tu perds, je garde ta planète.'],
      think: ['Analyse en cours… terminé depuis longtemps.', 'Bip. Boup. Je plaisante, je ne fais pas bip.', 'Je te laisse le temps d’espérer.'],
      blocked: ['Prévisible. Scénario n°8 472.', 'Tu bloques. C’est mignon.', 'Tu ne fais que retarder l’inévitable.'],
      good: ['Conforme à mes calculs.', 'La résistance est futile.'],
      win: ['Humanité : 0. Zorglax : 1.', 'Je prends la Terre. Garde la Lune, cadeau.', 'C’était écrit dans les étoiles. Par moi.'],
      lose: ['IMPOSSIBLE. Erreur de l’univers.', 'Je… je dois appeler ma mère-vaisseau.', 'Garde ta planète. Pour l’instant.'],
      draw: ['Match nul. Pour un Terrien, c’est un exploit.', 'Égalité. Je note ton nom sur ma liste.'],
      chaos: ['Ce paramètre n’était pas dans mes calculs !', 'Qui a touché aux lois de la physique ?'],
    },
  },
];

export const DUO = {
  id: 'duo',
  emoji: '👥',
  name: '2 joueurs',
  tag: 'Duo',
  tagColor: '#B79CFF',
  reward: 5,
  bio: 'Défie un ami, un collègue, ou ta belle-mère.',
  lines: {
    intro: ['Mesdames et messieurs, le match du siècle !', 'Pas de coups bas. Enfin, pas trop.', 'Que le moins mauvais gagne !'],
    turnX: ['Au tour du joueur 1 !', 'Joueur 1, c’est à toi de briller.', 'Joueur 1, on t’attend…'],
    turnO: ['Au tour du joueur 2 !', 'Joueur 2, montre-lui qui est le patron.', 'Joueur 2, la pression est sur toi.'],
    win: ['Quel match ! Quel talent ! Quelle humiliation !', 'Et c’est la victoire ! La foule est en délire !'],
    draw: ['Match nul ! Personne ne paie sa tournée.', 'Égalité parfaite. Vous êtes aussi nuls l’un que l’autre.'],
    chaos: ['Oh là là, quel retournement !', 'Le public adore !'],
  },
};

export const getOpponent = (id) => (id === 'duo' ? DUO : OPPONENTS.find((o) => o.id === id) || OPPONENTS[0]);

export const pickLine = (opp, key) => {
  const arr = opp.lines[key];
  if (!arr || !arr.length) return '';
  return arr[Math.floor(Math.random() * arr.length)];
};

export const SKINS = [
  { id: 'classic', name: 'Classique', x: null, o: null, price: 0 },
  { id: 'pets', name: 'Chat vs Chien', x: '🐱', o: '🐶', price: 60 },
  { id: 'food', name: 'Pizza vs Burger', x: '🍕', o: '🍔', price: 60 },
  { id: 'elements', name: 'Feu vs Eau', x: '🔥', o: '💧', price: 90 },
  { id: 'sky', name: 'Soleil vs Lune', x: '🌞', o: '🌚', price: 90 },
  { id: 'sport', name: 'Foot vs Basket', x: '⚽', o: '🏀', price: 120 },
  { id: 'spooky', name: 'Fantôme vs Citrouille', x: '👻', o: '🎃', price: 150 },
  { id: 'myth', name: 'Licorne vs Dragon', x: '🦄', o: '🐲', price: 200 },
  { id: 'space', name: 'Alien vs Robot', x: '👾', o: '🤖', price: 250 },
  { id: 'poop', name: 'Le Duel Ultime', x: '💩', o: '🧻', price: 400 },
];

export const getSkin = (id) => SKINS.find((s) => s.id === id) || SKINS[0];

export const LEVEL_TITLES = [
  'Gribouilleur',
  'Aligneur du dimanche',
  'Apprenti stratège',
  'Poseur de croix',
  'Dompteur de ronds',
  'Tacticien futé',
  'Maître du carreau',
  'Génie du morpion',
  'Légende Zinzin',
];

// Niveau n atteint à 25 * n * (n - 1) XP : 0, 50, 150, 300, 500…
export function levelFromXp(xp) {
  let level = 1;
  while (25 * (level + 1) * level <= xp) level++;
  const base = 25 * level * (level - 1);
  const next = 25 * (level + 1) * level;
  return {
    level,
    title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    progress: (xp - base) / (next - base),
    current: xp - base,
    needed: next - base,
  };
}

export const ACHIEVEMENTS = [
  { id: 'first_win', emoji: '🥇', title: 'Première victoire', desc: 'Gagne une partie.', reward: 20, test: (s) => s.wins >= 1 },
  { id: 'streak3', emoji: '🔥', title: 'En feu', desc: '3 victoires d’affilée.', reward: 30, test: (s) => s.bestStreak >= 3 },
  { id: 'streak5', emoji: '🚀', title: 'Inarrêtable', desc: '5 victoires d’affilée.', reward: 60, test: (s) => s.bestStreak >= 5 },
  { id: 'beat_poulette', emoji: '🍗', title: 'Chasseur de poulet', desc: 'Bats Poulette.', reward: 10, test: (s) => (s.byOpp.poulette || 0) >= 1 },
  { id: 'beat_kevin', emoji: '🧢', title: 'Kévin, ça va ?', desc: 'Bats Kévin.', reward: 20, test: (s) => (s.byOpp.kevin || 0) >= 1 },
  { id: 'beat_mamie', emoji: '🧶', title: 'Désolé Mamie', desc: 'Bats Mamie Ginette.', reward: 40, test: (s) => (s.byOpp.mamie || 0) >= 1 },
  { id: 'draw_alien', emoji: '🛸', title: 'Trêve intergalactique', desc: 'Fais match nul contre Zorglax.', reward: 40, test: (s) => s.drawsVsAlien >= 1 },
  { id: 'beat_alien', emoji: '🌍', title: 'Sauveur de l’humanité', desc: 'Bats Zorglax (indice : pas en Classique).', reward: 120, test: (s) => (s.byOpp.zorglax || 0) >= 1 },
  { id: 'flash', emoji: '⚡', title: 'Éclair', desc: 'Gagne en seulement 3 coups.', reward: 25, test: (s) => s.flashWins >= 1 },
  { id: 'all_modes', emoji: '🎪', title: 'Touche-à-tout', desc: 'Gagne dans les 4 modes.', reward: 50, test: (s) => ['classic', 'infinite', 'gobble', 'chaos'].every((m) => (s.byMode[m] || 0) >= 1) },
  { id: 'chaos_luck', emoji: '🍀', title: 'Merci le chaos', desc: 'Gagne grâce à un événement Chaos.', reward: 30, test: (s) => s.chaosWins >= 1 },
  { id: 'marathon', emoji: '🏃', title: 'Marathonien', desc: 'Gagne une partie Infini de plus de 20 coups.', reward: 40, test: (s) => s.marathonWins >= 1 },
  { id: 'games10', emoji: '🎮', title: 'Accro', desc: 'Joue 10 parties.', reward: 25, test: (s) => s.games >= 10 },
  { id: 'games50', emoji: '🛋️', title: 'Sans vie sociale', desc: 'Joue 50 parties.', reward: 100, test: (s) => s.games >= 50 },
  { id: 'loser', emoji: '🤡', title: 'Bon perdant', desc: 'Perds 5 parties. Ça arrive aux meilleurs.', reward: 15, test: (s) => s.losses >= 5 },
  { id: 'shopper', emoji: '🛍️', title: 'Fashion victim', desc: 'Achète 3 articles en boutique.', reward: 30, test: (s) => s.purchases >= 3 },
  { id: 'daily3', emoji: '📅', title: 'Fidèle au poste', desc: 'Récupère ton cadeau 3 jours de suite.', reward: 40, test: (s) => s.bestDaily >= 3 },
];

export const RESULT_TITLES = {
  win: ['VICTOIRE !', 'BIEN JOUÉ !', 'QUEL TALENT !', 'ÉCRASANT !', 'TROP FORT !'],
  loss: ['AÏE…', 'OUPS.', 'RATÉ !', 'DOMMAGE…', 'LA HONTE.'],
  draw: ['MATCH NUL', 'ÉGALITÉ !', 'PERSONNE NE GAGNE'],
};
