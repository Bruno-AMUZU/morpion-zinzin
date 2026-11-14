// État global persistant : pièces, XP, boutique, stats, trophées, réglages.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACHIEVEMENTS, SKINS, getOpponent } from './data/content';
import { THEMES } from './theme';
import { setFxPrefs } from './fx';

const KEY = 'morpion-zinzin/v1';

const DEFAULT = {
  coins: 40,
  xp: 0,
  skin: 'classic',
  ownedSkins: ['classic'],
  theme: 'night',
  ownedThemes: ['night'],
  stats: {
    games: 0, wins: 0, losses: 0, draws: 0,
    streak: 0, bestStreak: 0,
    byOpp: {}, byMode: {},
    drawsVsAlien: 0, flashWins: 0, chaosWins: 0, marathonWins: 0,
    purchases: 0, bestDaily: 0,
  },
  achievements: {},
  settings: { sound: true, haptics: true },
  daily: { last: null, streak: 0 },
  seenRules: {},
};

const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function merge(saved) {
  if (!saved || typeof saved !== 'object') return DEFAULT;
  return {
    ...DEFAULT,
    ...saved,
    stats: { ...DEFAULT.stats, ...(saved.stats || {}) },
    settings: { ...DEFAULT.settings, ...(saved.settings || {}) },
    daily: { ...DEFAULT.daily, ...(saved.daily || {}) },
    achievements: { ...(saved.achievements || {}) },
    seenRules: { ...(saved.seenRules || {}) },
  };
}

// Débloque les trophées mérités ; renvoie [nouvel état, liste des nouveaux trophées].
function unlockAchievements(state) {
  const unlocked = [];
  let coins = state.coins;
  const achievements = { ...state.achievements };
  for (const a of ACHIEVEMENTS) {
    if (!achievements[a.id] && a.test(state.stats)) {
      achievements[a.id] = true;
      coins += a.reward;
      unlocked.push(a);
    }
  }
  return [unlocked.length ? { ...state, coins, achievements } : state, unlocked];
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(DEFAULT);
  const [loaded, setLoaded] = useState(false);
  const [toasts, setToasts] = useState([]);
  const ref = useRef(DEFAULT);
  const toastId = useRef(1);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!alive) return;
        let parsed = null;
        try { parsed = raw ? JSON.parse(raw) : null; } catch { parsed = null; }
        const next = merge(parsed);
        ref.current = next;
        setFxPrefs(next.settings);
        setState(next);
      })
      .catch(() => {})
      .finally(() => { if (alive) setLoaded(true); });
    return () => { alive = false; };
  }, []);

  const commit = useCallback((next) => {
    ref.current = next;
    setState(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const pushToast = useCallback((toast) => {
    const id = toastId.current++;
    setToasts((list) => [...list, { ...toast, id }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const announce = useCallback((unlocked) => {
    unlocked.forEach((a) => pushToast({ emoji: a.emoji, title: 'Trophée débloqué !', text: `${a.title}  +${a.reward} 🪙` }));
  }, [pushToast]);

  // outcome : 'win' | 'loss' | 'draw' (du point de vue du joueur 1 ; en duo, toujours 'duo')
  const recordResult = useCallback(({ mode, oppId, outcome, moves, viaChaos }) => {
    const prev = ref.current;
    const opp = getOpponent(oppId);
    const stats = { ...prev.stats, byOpp: { ...prev.stats.byOpp }, byMode: { ...prev.stats.byMode } };
    stats.games += 1;
    let coins = 0;
    let xp = 0;
    let streakBonus = 0;

    if (oppId === 'duo') {
      coins = opp.reward;
      xp = 5;
    } else if (outcome === 'win') {
      stats.wins += 1;
      stats.streak += 1;
      stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
      stats.byOpp[oppId] = (stats.byOpp[oppId] || 0) + 1;
      stats.byMode[mode] = (stats.byMode[mode] || 0) + 1;
      if (moves <= 6 && mode !== 'chaos') stats.flashWins += 1;
      if (viaChaos) stats.chaosWins += 1;
      if (mode === 'infinite' && moves > 20) stats.marathonWins += 1;
      coins = opp.reward;
      if (stats.streak >= 2) streakBonus = Math.min(stats.streak - 1, 5) * 5;
      xp = 10 + Math.round(opp.reward / 2);
    } else if (outcome === 'draw') {
      stats.draws += 1;
      if (oppId === 'zorglax') stats.drawsVsAlien += 1;
      coins = Math.round(opp.reward / 3);
      xp = 6;
    } else {
      stats.losses += 1;
      stats.streak = 0;
      coins = 2;
      xp = 3;
    }

    const base = { ...prev, stats, coins: prev.coins + coins + streakBonus, xp: prev.xp + xp };
    const [next, unlocked] = unlockAchievements(base);
    commit(next);
    announce(unlocked);
    return { coins, streakBonus, xp, streak: stats.streak, unlocked };
  }, [commit, announce]);

  const buy = useCallback((kind, id) => {
    const prev = ref.current;
    const list = kind === 'skin' ? SKINS : THEMES;
    const item = list.find((i) => i.id === id);
    const ownedKey = kind === 'skin' ? 'ownedSkins' : 'ownedThemes';
    if (!item || prev[ownedKey].includes(id) || prev.coins < item.price) return false;
    const base = {
      ...prev,
      coins: prev.coins - item.price,
      [ownedKey]: [...prev[ownedKey], id],
      [kind]: id,
      stats: { ...prev.stats, purchases: prev.stats.purchases + 1 },
    };
    const [next, unlocked] = unlockAchievements(base);
    commit(next);
    announce(unlocked);
    return true;
  }, [commit, announce]);

  const equip = useCallback((kind, id) => {
    const prev = ref.current;
    const ownedKey = kind === 'skin' ? 'ownedSkins' : 'ownedThemes';
    if (!prev[ownedKey].includes(id)) return;
    commit({ ...prev, [kind]: id });
  }, [commit]);

  const setSetting = useCallback((key, value) => {
    const prev = ref.current;
    const settings = { ...prev.settings, [key]: value };
    setFxPrefs(settings);
    commit({ ...prev, settings });
  }, [commit]);

  const markRulesSeen = useCallback((mode) => {
    const prev = ref.current;
    if (prev.seenRules[mode]) return;
    commit({ ...prev, seenRules: { ...prev.seenRules, [mode]: true } });
  }, [commit]);

  const claimDaily = useCallback(() => {
    const prev = ref.current;
    const today = dayKey();
    if (prev.daily.last === today) return null;
    const y = new Date();
    y.setDate(y.getDate() - 1);
    const streak = prev.daily.last === dayKey(y) ? prev.daily.streak + 1 : 1;
    const amount = Math.min(20 + (streak - 1) * 10, 80);
    const base = {
      ...prev,
      coins: prev.coins + amount,
      daily: { last: today, streak },
      stats: { ...prev.stats, bestDaily: Math.max(prev.stats.bestDaily, streak) },
    };
    const [next, unlocked] = unlockAchievements(base);
    commit(next);
    announce(unlocked);
    return { amount, streak };
  }, [commit, announce]);

  const resetAll = useCallback(() => {
    const next = { ...DEFAULT, settings: ref.current.settings };
    commit(next);
  }, [commit]);

  const dailyAvailable = state.daily.last !== dayKey();

  const value = useMemo(() => ({
    state, loaded, toasts, dailyAvailable,
    recordResult, buy, equip, setSetting, markRulesSeen, claimDaily, resetAll, pushToast, dismissToast,
  }), [state, loaded, toasts, dailyAvailable, recordResult, buy, equip, setSetting, markRulesSeen, claimDaily, resetAll, pushToast, dismissToast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
