// Moteur de jeu pur (sans React) pour les 4 modes.
// Chaque case est une pile de pions { p: 'X'|'O', s: taille 0..2, id }.
// Hors mode Gloutons, une pile contient au plus un pion.

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export const MODES = ['classic', 'infinite', 'gobble', 'chaos'];
export const CHAOS_EVERY = 3;

let nextId = 1;
const newId = () => nextId++;

export const other = (p) => (p === 'X' ? 'O' : 'X');
export const top = (cell) => (cell.length ? cell[cell.length - 1] : null);

export function createGame(mode, starter = 'X') {
  return {
    mode,
    cells: Array.from({ length: 9 }, () => []),
    turn: starter,
    moveCount: 0,
    queue: { X: [], O: [] }, // mode infini : ordre de pose
    stock: { X: [2, 2, 2], O: [2, 2, 2] }, // mode gloutons : pions restants par taille
    frozen: Array(9).fill(0), // mode chaos : cases gelées (nb de coups restants)
    last: null,
  };
}

function clone(s) {
  return {
    ...s,
    cells: s.cells.map((c) => c.slice()),
    queue: { X: s.queue.X.slice(), O: s.queue.O.slice() },
    stock: { X: s.stock.X.slice(), O: s.stock.O.slice() },
    frozen: s.frozen.slice(),
  };
}

export function canPlace(s, idx, size = 1) {
  const t = top(s.cells[idx]);
  if (s.mode === 'gobble') {
    if (s.stock[s.turn][size] <= 0) return false;
    return !t || t.s < size;
  }
  if (t) return false;
  if (s.mode === 'chaos' && s.frozen[idx] > 0) return false;
  return true;
}

export function getMoves(s) {
  const moves = [];
  if (s.mode === 'gobble') {
    for (let size = 2; size >= 0; size--) {
      if (s.stock[s.turn][size] <= 0) continue;
      for (let i = 0; i < 9; i++) {
        if (canPlace(s, i, size)) moves.push({ idx: i, size });
      }
    }
    return moves;
  }
  for (let i = 0; i < 9; i++) {
    if (canPlace(s, i, 1)) moves.push({ idx: i, size: 1 });
  }
  return moves;
}

// Applique un coup et renvoie un NOUVEL état. `vanished` = case effacée (mode infini).
export function applyMove(s, move) {
  const n = clone(s);
  const p = s.turn;
  const size = s.mode === 'gobble' ? move.size : 1;
  n.cells[move.idx].push({ p, s: size, id: newId() });
  n.vanished = null;

  if (s.mode === 'gobble') {
    n.stock[p][size] -= 1;
  } else if (s.mode === 'infinite') {
    n.queue[p].push(move.idx);
    if (n.queue[p].length > 3) {
      const old = n.queue[p].shift();
      n.cells[old] = [];
      n.vanished = old;
    }
  } else if (s.mode === 'chaos') {
    for (let i = 0; i < 9; i++) if (n.frozen[i] > 0) n.frozen[i] -= 1;
  }

  n.last = move.idx;
  n.moveCount = s.moveCount + 1;
  n.turn = other(p);
  return n;
}

// Mode infini : la case du joueur `p` qui disparaîtra à son prochain coup.
export function nextToVanish(s, p) {
  if (s.mode !== 'infinite') return null;
  return s.queue[p].length >= 3 ? s.queue[p][0] : null;
}

function findLines(s) {
  const found = { X: null, O: null };
  for (const line of LINES) {
    const a = top(s.cells[line[0]]);
    if (!a) continue;
    const b = top(s.cells[line[1]]);
    const c = top(s.cells[line[2]]);
    if (b && c && a.p === b.p && a.p === c.p && !found[a.p]) found[a.p] = line;
  }
  return found;
}

// { winner: 'X' | 'O' | 'draw' | null, line }
export function getResult(s) {
  const f = findLines(s);
  if (f.X && f.O) return { winner: 'draw', line: null };
  if (f.X) return { winner: 'X', line: f.X };
  if (f.O) return { winner: 'O', line: f.O };
  if (s.mode === 'classic' && s.cells.every((c) => c.length > 0)) {
    return { winner: 'draw', line: null };
  }
  if (s.mode === 'gobble' && getMoves(s).length === 0) {
    return { winner: 'draw', line: null };
  }
  return { winner: null, line: null };
}

/* ------------------------------ MODE CHAOS ------------------------------ */

export const CHAOS_EVENTS = {
  bomb: { emoji: '💣', title: 'BOUM !', text: 'Une bombe pulvérise un pion.' },
  swap: { emoji: '🔄', title: 'VOLTE-FACE !', text: 'Tous les pions changent de camp.' },
  tornado: { emoji: '🌪️', title: 'TORNADE !', text: 'Le plateau tourne d’un quart de tour.' },
  freeze: { emoji: '🧊', title: 'GLAGLA !', text: 'Une case est gelée pour 2 coups.' },
  ghost: { emoji: '👻', title: 'BOUH !', text: 'Un fantôme retourne un pion.' },
  cleanup: { emoji: '🧹', title: 'GRAND MÉNAGE !', text: 'Plateau bloqué ? On balaie tout ça.' },
};

const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];

export function needsCleanup(s) {
  return s.mode === 'chaos' && getMoves(s).length === 0;
}

export function shouldTriggerChaos(s) {
  if (s.mode !== 'chaos') return false;
  return needsCleanup(s) || (s.moveCount > 0 && s.moveCount % CHAOS_EVERY === 0);
}

export function pickChaosType(s, rnd = Math.random) {
  if (needsCleanup(s)) return 'cleanup';
  const occupied = s.cells.filter((c) => c.length).length;
  const free = s.cells.filter((c, i) => !c.length && !s.frozen[i]).length;
  const pool = [];
  const add = (type, w) => { for (let i = 0; i < w; i++) pool.push(type); };
  if (occupied >= 1) add('bomb', 5);
  if (occupied >= 2) add('tornado', 5);
  if (occupied >= 2) add('swap', 3);
  if (occupied >= 1) add('ghost', 3);
  if (free >= 3) add('freeze', 4);
  return pool.length ? pick(pool, rnd) : 'cleanup';
}

// Applique un événement chaos. Renvoie { state, type, cells } (cells = cases touchées).
export function applyChaos(s, type, rnd = Math.random) {
  const n = clone(s);
  const occupied = [];
  const free = [];
  for (let i = 0; i < 9; i++) {
    if (n.cells[i].length) occupied.push(i);
    else if (!n.frozen[i]) free.push(i);
  }
  let cells = [];

  if (type === 'bomb') {
    const i = pick(occupied, rnd);
    n.cells[i] = [];
    cells = [i];
  } else if (type === 'ghost') {
    const i = pick(occupied, rnd);
    const t = top(n.cells[i]);
    n.cells[i] = [{ p: other(t.p), s: t.s, id: newId() }];
    cells = [i];
  } else if (type === 'swap') {
    for (const i of occupied) {
      n.cells[i] = n.cells[i].map((pc) => ({ p: other(pc.p), s: pc.s, id: newId() }));
    }
    cells = occupied;
  } else if (type === 'tornado') {
    // rotation horaire : (r, c) -> (c, 2 - r)
    const cellsCopy = n.cells.map((c) => c.slice());
    const frozenCopy = n.frozen.slice();
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const from = r * 3 + c;
        const to = c * 3 + (2 - r);
        n.cells[to] = cellsCopy[from];
        n.frozen[to] = frozenCopy[from];
      }
    }
    cells = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  } else if (type === 'freeze') {
    const i = pick(free, rnd);
    n.frozen[i] = 2;
    cells = [i];
  } else {
    // cleanup : dégèle tout et retire 4 pions au hasard
    n.frozen = Array(9).fill(0);
    const pool = occupied.slice();
    for (let k = 0; k < 4 && pool.length; k++) {
      const j = Math.floor(rnd() * pool.length);
      const i = pool.splice(j, 1)[0];
      n.cells[i] = [];
      cells.push(i);
    }
  }
  return { state: n, type, cells };
}
