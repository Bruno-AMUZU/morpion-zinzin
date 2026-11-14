// IA : négamax avec élagage alpha-bêta, profondeur et taux d'erreur selon l'adversaire.
import { LINES, applyMove, getMoves, getResult, other, top } from './engine';

const WIN = 1000;
const ORDER = [4, 0, 2, 6, 8, 1, 3, 5, 7];
const RANK = ORDER.reduce((acc, idx, i) => { acc[idx] = i; return acc; }, {});

function orderMoves(moves) {
  return moves.slice().sort((a, b) => (b.size - a.size) || (RANK[a.idx] - RANK[b.idx]));
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Évaluation heuristique du point de vue de `me`.
function evaluate(s, me) {
  let score = 0;
  for (const line of LINES) {
    let mine = 0;
    let theirs = 0;
    for (const i of line) {
      const t = top(s.cells[i]);
      if (!t) continue;
      if (t.p === me) mine += 1 + t.s * 0.25;
      else theirs += 1 + t.s * 0.25;
    }
    if (mine && !theirs) score += mine * mine;
    else if (theirs && !mine) score -= theirs * theirs;
  }
  return score;
}

function negamax(s, depth, alpha, beta, ply) {
  const r = getResult(s);
  if (r.winner === 'draw') return 0;
  if (r.winner) return r.winner === s.turn ? WIN - ply : -(WIN - ply);
  if (depth <= 0) return evaluate(s, s.turn);
  const moves = getMoves(s);
  if (!moves.length) return 0;
  let best = -Infinity;
  for (const m of orderMoves(moves)) {
    const v = -negamax(applyMove(s, m), depth - 1, -beta, -alpha, ply + 1);
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}

export function chooseMove(state, level) {
  const moves = getMoves(state);
  if (!moves.length) return null;
  if (moves.length === 1) return moves[0];
  if (Math.random() < level.mistake) {
    return moves[Math.floor(Math.random() * moves.length)];
  }
  const depth = level.depth[state.mode] || 2;

  // Plateau vide en mode classique : inutile de tout calculer, on varie l'ouverture.
  if (state.moveCount === 0 && state.mode !== 'gobble' && depth >= 6) {
    const openings = [4, 0, 2, 6, 8];
    return { idx: openings[Math.floor(Math.random() * openings.length)], size: 1 };
  }

  let best = -Infinity;
  let bestMoves = [];
  for (const m of shuffle(moves)) {
    // Fenêtre complète à la racine pour départager équitablement les coups équivalents.
    const v = -negamax(applyMove(state, m), depth - 1, -Infinity, Infinity, 1);
    if (v > best) {
      best = v;
      bestMoves = [m];
    } else if (v === best) {
      bestMoves.push(m);
    }
  }
  // À score égal en mode Gloutons, on économise les gros pions.
  if (state.mode === 'gobble' && bestMoves.length > 1 && best < WIN - 10) {
    const minSize = Math.min(...bestMoves.map((m) => m.size));
    const frugal = bestMoves.filter((m) => m.size === minSize);
    if (frugal.length) bestMoves = frugal;
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

// Le joueur vient-il de bloquer une victoire imminente de `ai` ? (pour les répliques)
export function wasBlock(prevState, move, ai) {
  if (prevState.turn !== other(ai)) return false;
  for (const line of LINES) {
    if (!line.includes(move.idx)) continue;
    let mine = 0;
    let empty = 0;
    for (const i of line) {
      const t = top(prevState.cells[i]);
      if (!t) empty++;
      else if (t.p === ai) mine++;
    }
    if (mine === 2 && empty === 1) return true;
  }
  return false;
}
