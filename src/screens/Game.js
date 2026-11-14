import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAnim } from '../useAnim';
import { Animated, Easing, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, playerColor, shadow } from '../theme';
import { Btn, Confetti, GhostBtn, Header, IconBtn, Overlay, Screen, Txt } from '../ui';
import { Board, PieceArt } from '../Board';
import { useStore } from '../store';
import { MODE_INFO, RESULT_TITLES, getOpponent, getSkin, pickLine } from '../data/content';
import {
  CHAOS_EVENTS, CHAOS_EVERY, applyChaos, applyMove, canPlace, createGame, getResult,
  needsCleanup, nextToVanish, pickChaosType, shouldTriggerChaos,
} from '../game/engine';
import { chooseMove, wasBlock } from '../game/ai';
import { buzz, sfx } from '../fx';

const HUMAN = 'X';
const AI = 'O';
const SIZE_NAMES = ['Petit', 'Moyen', 'Gros'];
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ----------------------------- Sous-composants ----------------------------- */

function PlayerCard({ player, name, avatar, skin, score, active, align, thinking, stock }) {
  const color = playerColor(player);
  const glow = useAnim(0);
  useEffect(() => {
    Animated.spring(glow, { toValue: active ? 1 : 0, friction: 6, useNativeDriver: true }).start();
  }, [active, glow]);
  const scale = glow.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] });
  const opacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });
  const right = align === 'right';
  return (
    <Animated.View
      style={{
        flex: 1, flexDirection: right ? 'row-reverse' : 'row', alignItems: 'center',
        backgroundColor: active ? 'rgba(255,255,255,0.16)' : C.card, borderRadius: 20, padding: 10,
        borderWidth: 2.5, borderColor: active ? color : 'transparent', opacity, transform: [{ scale }],
      }}
    >
      <View style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
        {avatar ? <Text style={{ fontSize: 32 }}>{avatar}</Text> : <PieceArt player={player} skin={skin} d={32} />}
      </View>
      <View style={{ flex: 1, marginHorizontal: 8, alignItems: right ? 'flex-end' : 'flex-start' }}>
        <Txt size={14} numberOfLines={1} adjustsFontSizeToFit>{name}</Txt>
        <View style={{ flexDirection: right ? 'row-reverse' : 'row', alignItems: 'center', marginTop: 3 }}>
          <PieceArt player={player} skin={skin} d={14} />
          <Txt size={11} color={active ? color : C.faint} style={{ marginHorizontal: 5 }}>
            {stock ? (thinking ? 'réfléchit…' : `P×${stock[0]} M×${stock[1]} G×${stock[2]}`) : active ? (thinking ? 'réfléchit…' : 'à jouer !') : 'attend'}
          </Txt>
        </View>
      </View>
      <Txt size={30} color={color}>{score}</Txt>
    </Animated.View>
  );
}

function Bubble({ avatar, text, thinking }) {
  const a = useAnim(1);
  const bob = useAnim(0);
  useEffect(() => {
    a.setValue(0.6);
    Animated.spring(a, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, [text, a]);
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: thinking ? 260 : 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: thinking ? 260 : 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [bob, thinking]);
  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });
  const rotate = bob.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '4deg'] });
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, minHeight: 64 }}>
      <Animated.Text style={{ fontSize: 46, transform: [{ translateY }, { rotate }] }}>{avatar}</Animated.Text>
      <View style={{ width: 0, height: 0, marginLeft: 6, borderTopWidth: 7, borderBottomWidth: 7, borderRightWidth: 10, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: '#fff' }} />
      <Animated.View style={{ flex: 1, backgroundColor: '#fff', borderRadius: 18, paddingVertical: 10, paddingHorizontal: 14, transform: [{ scale: a }] }}>
        <Txt size={14.5} color={C.ink} style={{ lineHeight: 19 }} numberOfLines={3}>{text}</Txt>
      </Animated.View>
    </View>
  );
}

function SizeTray({ player, stock, selected, onSelect, skin, locked }) {
  const color = playerColor(player);
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', opacity: locked ? 0.5 : 1 }}>
      {[0, 1, 2].map((s) => {
        const left = stock[s];
        const on = selected === s && left > 0;
        return (
          <Pressable
            key={s}
            disabled={locked || left <= 0}
            onPress={() => { sfx('click'); buzz('select'); onSelect(s); }}
            style={{
              width: 92, height: 74, marginHorizontal: 5, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
              backgroundColor: on ? 'rgba(255,255,255,0.22)' : C.card,
              borderWidth: 2.5, borderColor: on ? color : 'transparent', opacity: left > 0 ? 1 : 0.3,
            }}
          >
            <View style={{ height: 42, justifyContent: 'center' }}>
              <PieceArt player={player} skin={skin} d={[18, 28, 38][s]} />
            </View>
            <Txt size={11.5} color={C.dim} style={{ marginTop: 3 }}>{SIZE_NAMES[s]} ×{left}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

function ChaosMeter({ moveCount }) {
  const filled = moveCount % CHAOS_EVERY;
  const left = CHAOS_EVERY - filled;
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {Array.from({ length: CHAOS_EVERY }, (_, i) => (
          <View
            key={i}
            style={{
              width: 34, height: 12, borderRadius: 6, marginHorizontal: 3,
              backgroundColor: i < filled ? C.gold : C.shade, borderWidth: 1.5, borderColor: 'rgba(255,210,63,0.5)',
            }}
          />
        ))}
        <Text style={{ fontSize: 22, marginLeft: 6 }}>💥</Text>
      </View>
      <Txt size={13} color={C.dim} style={{ marginTop: 6 }}>
        {left === 1 ? 'Chaos au prochain coup !' : `Chaos dans ${left} coups`}
      </Txt>
    </View>
  );
}

function ChaosBanner({ event }) {
  const a = useAnim(0);
  useEffect(() => {
    Animated.spring(a, { toValue: 1, friction: 4, tension: 90, useNativeDriver: true }).start();
  }, [a]);
  const scale = a.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });
  const rotate = a.interpolate({ inputRange: [0, 1], outputRange: ['-12deg', '-3deg'] });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', zIndex: 20 }}>
      <Animated.View
        style={[
          {
            backgroundColor: C.gold, borderRadius: 26, paddingVertical: 14, paddingHorizontal: 22, alignItems: 'center', maxWidth: 300,
            borderBottomWidth: 6, borderBottomColor: C.goldDark, opacity: a, transform: [{ scale }, { rotate }],
          },
          shadow(16),
        ]}
      >
        <Text style={{ fontSize: 54 }}>{event.emoji}</Text>
        <Txt size={24} color={C.ink} center>{event.title}</Txt>
        <Txt size={14} color="#5A4300" center style={{ marginTop: 2 }}>{event.text}</Txt>
      </Animated.View>
    </View>
  );
}

function RulesSheet({ mode, onClose }) {
  const info = MODE_INFO[mode];
  return (
    <View>
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: 54 }}>{info.emoji}</Text>
        <Txt size={26} center>Mode {info.name}</Txt>
      </View>
      <View style={{ marginTop: 14 }}>
        {info.rules.map(([emoji, text], i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
              <Text style={{ fontSize: 22 }}>{emoji}</Text>
            </View>
            <Txt size={15} style={{ flex: 1, lineHeight: 20 }}>{text}</Txt>
          </View>
        ))}
      </View>
      <Btn label="Compris !" onPress={onClose} style={{ marginTop: 6 }} />
    </View>
  );
}

/* --------------------------------- Écran --------------------------------- */

export default function Game({ go, mode, oppId }) {
  const { state, recordResult, markRulesSeen } = useStore();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const opp = getOpponent(oppId);
  const vsAI = oppId !== 'duo';
  const skin = getSkin(state.skin);
  const info = MODE_INFO[mode];

  const [game, setGame] = useState(() => createGame(mode, 'X'));
  const gameRef = useRef(game);
  const [phase, setPhaseState] = useState('play'); // play | chaos | over
  const phaseRef = useRef('play');
  const [result, setResult] = useState(null);
  const [rewards, setRewards] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState({ X: 0, O: 0 });
  const [round, setRound] = useState(0);
  const [bubble, setBubble] = useState(() => pickLine(opp, 'intro'));
  const [selSize, setSelSize] = useState(1);
  const [banner, setBanner] = useState(null);
  const [chaosTick, setChaosTick] = useState(0);
  const [showRules, setShowRules] = useState(() => !state.seenRules[mode]);
  const [confettiKey, setConfettiKey] = useState(0);

  const timers = useRef([]);
  const shake = useAnim(0);
  const spin = useAnim(1);

  const later = useCallback((fn, ms) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
    return t;
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const setPhase = (p) => { phaseRef.current = p; setPhaseState(p); };
  const commitGame = (g) => { gameRef.current = g; setGame(g); };

  const finish = (r, viaChaos) => {
    setPhase('over');
    setResult(r);
    const isDraw = r.winner === 'draw';
    const outcome = isDraw ? 'draw' : r.winner === HUMAN ? 'win' : 'loss';
    if (!isDraw) setScore((s) => ({ ...s, [r.winner]: s[r.winner] + 1 }));
    const rew = recordResult({
      mode, oppId, outcome, moves: gameRef.current.moveCount, viaChaos: !!viaChaos && outcome === 'win',
    });
    const celebrate = vsAI ? outcome === 'win' : !isDraw;
    setRewards({ ...rew, outcome, winner: r.winner, title: rand(RESULT_TITLES[outcome]) });
    if (vsAI) setBubble(pickLine(opp, outcome === 'win' ? 'lose' : outcome === 'loss' ? 'win' : 'draw'));
    else setBubble(pickLine(opp, isDraw ? 'draw' : 'win'));
    later(() => {
      sfx(isDraw ? 'draw' : celebrate ? 'win' : 'lose');
      buzz(celebrate ? 'success' : isDraw ? 'warning' : 'error');
      if (celebrate) setConfettiKey((k) => k + 1);
    }, 250);
    later(() => setShowResult(true), 1250);
  };

  const playMove = (move) => {
    if (phaseRef.current !== 'play') return;
    const prev = gameRef.current;
    const mover = prev.turn;
    const next = applyMove(prev, move);
    commitGame(next);
    sfx(mover === 'X' ? 'pop' : 'pop2');
    buzz(vsAI && mover === AI ? 'light' : 'medium');
    if (next.vanished != null) later(() => sfx('vanish'), 140);

    const r = getResult(next);
    if (r.winner) { finish(r, false); return; }
    if (shouldTriggerChaos(next)) { setPhase('chaos'); return; }

    if (vsAI) {
      if (mover === HUMAN && wasBlock(prev, move, AI)) setBubble(pickLine(opp, 'blocked'));
      else if (mover === AI && Math.random() < 0.3) setBubble(pickLine(opp, 'good'));
    } else {
      setBubble(pickLine(opp, next.turn === 'X' ? 'turnX' : 'turnO'));
    }
  };

  // Tour de l'IA
  useEffect(() => {
    if (!vsAI || phase !== 'play' || game.turn !== AI || showRules) return undefined;
    const t0 = setTimeout(() => {
      if (Math.random() < 0.3) setBubble(pickLine(opp, 'think'));
    }, 120);
    const t = setTimeout(() => {
      const move = chooseMove(gameRef.current, opp.level);
      if (move) playMove(move);
    }, 700 + Math.random() * 600);
    return () => { clearTimeout(t0); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vsAI, phase, game.turn, game.moveCount, showRules]);

  // Événements du mode Chaos
  useEffect(() => {
    if (phase !== 'chaos') return undefined;
    let t2;
    let t3;
    const t1 = setTimeout(() => {
      const g = gameRef.current;
      const type = pickChaosType(g);
      const ev = applyChaos(g, type);
      commitGame(ev.state);
      setBanner({ ...CHAOS_EVENTS[type], key: `${g.moveCount}-${type}-${Date.now()}` });
      sfx(type === 'bomb' || type === 'cleanup' ? 'boom' : 'magic');
      buzz('heavy');
      setBubble(pickLine(opp, 'chaos'));
      if (type === 'tornado') {
        spin.setValue(0);
        Animated.timing(spin, { toValue: 1, duration: 650, easing: Easing.out(Easing.back(1.2)), useNativeDriver: true }).start();
      } else {
        Animated.sequence([
          Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
          Animated.timing(shake, { toValue: -1, duration: 60, useNativeDriver: true }),
          Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
          Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
        ]).start();
      }
      t3 = setTimeout(() => setBanner(null), 1150);
      t2 = setTimeout(() => {
        const r = getResult(ev.state);
        if (r.winner) finish(r, true);
        else if (needsCleanup(ev.state)) setChaosTick((n) => n + 1);
        else setPhase('play');
      }, 1900);
    }, 500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, chaosTick]);

  const thinking = vsAI && phase === 'play' && game.turn === AI && !showRules;
  const humanTurn = phase === 'play' && (!vsAI || game.turn === HUMAN) && !showRules;
  const trayPlayer = vsAI ? HUMAN : game.turn;
  const trayStock = game.stock[trayPlayer];
  const effSize = trayStock[selSize] > 0 ? selSize : [1, 0, 2].find((s) => trayStock[s] > 0);

  const onCellPress = (idx) => {
    if (!humanTurn || phaseRef.current !== 'play') return;
    const g = gameRef.current;
    const size = mode === 'gobble' ? effSize : 1;
    if (size == null || !canPlace(g, idx, size)) {
      sfx('error');
      buzz('error');
      Animated.sequence([
        Animated.timing(shake, { toValue: 1, duration: 45, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -1, duration: 45, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0, duration: 45, useNativeDriver: true }),
      ]).start();
      return;
    }
    playMove({ idx, size });
  };

  const rematch = () => {
    const nextRound = round + 1;
    const starter = nextRound % 2 === 0 ? 'X' : 'O';
    setRound(nextRound);
    commitGame(createGame(mode, starter));
    setResult(null);
    setRewards(null);
    setShowResult(false);
    setBanner(null);
    setSelSize(1);
    setConfettiKey(0);
    setPhase('play');
    if (vsAI) setBubble(starter === AI ? 'Cette fois, c’est moi qui commence !' : pickLine(opp, 'intro'));
    else setBubble(starter === 'X' ? 'Le joueur 1 ouvre le bal !' : 'Le joueur 2 ouvre le bal !');
  };

  const closeRules = () => {
    markRulesSeen(mode);
    setShowRules(false);
  };

  // Mise en page : le plateau prend la place qui reste.
  const usableH = height - insets.top - insets.bottom;
  const boardSize = Math.floor(Math.max(220, Math.min(width - 28, 420, usableH - 360)));
  const vanishIdx = phase === 'play' ? nextToVanish(game, game.turn) : null;
  const nameX = vsAI ? 'Toi' : 'Joueur 1';
  const nameO = vsAI ? opp.name : 'Joueur 2';
  const activeX = phase === 'play' && game.turn === 'X';
  const activeO = phase === 'play' && game.turn === 'O';

  const translateX = shake.interpolate({ inputRange: [-1, 1], outputRange: [-9, 9] });
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] });

  let hint = 'Aligne 3 pions pour gagner.';
  if (mode === 'infinite') hint = '💨 Le pion qui clignote disparaît au prochain coup.';

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Header
          title={`${info.emoji} ${info.name}`}
          onBack={() => go('setup')}
          right={<IconBtn emoji="❓" onPress={() => setShowRules(true)} />}
        />

        <View style={{ flexDirection: 'row', paddingHorizontal: 14, marginTop: 6 }}>
          <PlayerCard player="X" name={nameX} skin={skin} score={score.X} active={activeX} stock={mode === 'gobble' ? game.stock.X : null} />
          <View style={{ width: 10 }} />
          <PlayerCard player="O" name={nameO} avatar={vsAI ? opp.emoji : null} skin={skin} score={score.O} active={activeO} align="right" thinking={thinking} stock={mode === 'gobble' ? game.stock.O : null} />
        </View>

        <View style={{ marginTop: 10 }}>
          <Bubble avatar={vsAI ? opp.emoji : '🎙️'} text={bubble} thinking={thinking} />
        </View>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={{ transform: [{ translateX }, { rotate }] }}>
            <Board
              game={game}
              skin={skin}
              size={boardSize}
              onCellPress={onCellPress}
              winLine={result ? result.line : null}
              disabled={phase === 'over'}
              hintSize={mode === 'gobble' && humanTurn ? effSize : null}
              vanishIdx={vanishIdx}
            />
          </Animated.View>
          {banner ? <ChaosBanner key={banner.key} event={banner} /> : null}
        </View>

        <View style={{ minHeight: 84, justifyContent: 'center', paddingHorizontal: 14 }}>
          {phase === 'over' && !showResult ? null : mode === 'gobble' ? (
            <SizeTray player={trayPlayer} stock={trayStock} selected={effSize} onSelect={setSelSize} skin={skin} locked={!humanTurn} />
          ) : mode === 'chaos' ? (
            <ChaosMeter moveCount={game.moveCount} />
          ) : (
            <Txt size={14} color={C.dim} center>{hint}</Txt>
          )}
        </View>
      </Screen>

      {confettiKey > 0 ? <Confetti key={confettiKey} emojis={['🎉', '⭐', '🪙']} /> : null}

      <Overlay visible={showResult && !!rewards} dismissable={false}>
        {rewards ? (
          <View style={{ alignItems: 'center' }}>
            {vsAI ? (
              <Text style={{ fontSize: 68 }}>{rewards.outcome === 'win' ? '🏆' : rewards.outcome === 'loss' ? opp.emoji : '🤝'}</Text>
            ) : rewards.winner === 'draw' ? (
              <Text style={{ fontSize: 68 }}>🤝</Text>
            ) : (
              <PieceArt player={rewards.winner} skin={skin} d={72} />
            )}
            <Txt size={30} center style={{ marginTop: 8 }} numberOfLines={1} adjustsFontSizeToFit>
              {vsAI ? rewards.title : rewards.winner === 'draw' ? 'MATCH NUL' : `JOUEUR ${rewards.winner === 'X' ? 1 : 2} GAGNE !`}
            </Txt>
            <View style={{ backgroundColor: C.shade, borderRadius: 16, padding: 12, marginTop: 10, alignSelf: 'stretch' }}>
              <Txt size={14} color={C.dim} center style={{ lineHeight: 19 }}>
                {vsAI ? `${opp.emoji} « ${bubble} »` : `🎙️ ${bubble}`}
              </Txt>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', marginTop: 12 }}>
              <View style={{ backgroundColor: C.card, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7, margin: 4 }}>
                <Txt size={16} color={C.gold}>+{rewards.coins} 🪙</Txt>
              </View>
              {rewards.streakBonus > 0 ? (
                <View style={{ backgroundColor: C.card, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7, margin: 4 }}>
                  <Txt size={16} color="#FF8A3D">🔥 Série ×{rewards.streak} +{rewards.streakBonus}</Txt>
                </View>
              ) : null}
              <View style={{ backgroundColor: C.card, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7, margin: 4 }}>
                <Txt size={16} color="#B79CFF">+{rewards.xp} XP</Txt>
              </View>
            </View>
            <Btn
              label={vsAI && rewards.outcome === 'loss' ? 'REVANCHE !' : 'REJOUER'}
              emoji="🔁"
              size="lg"
              onPress={rematch}
              style={{ alignSelf: 'stretch', marginTop: 16 }}
            />
            <View style={{ flexDirection: 'row', alignSelf: 'stretch', marginTop: 12 }}>
              <GhostBtn label="Changer" emoji="🎲" onPress={() => go('setup')} style={{ flex: 1, marginRight: 10 }} size={15} />
              <GhostBtn label="Accueil" emoji="🏠" onPress={() => go('home')} style={{ flex: 1 }} size={15} />
            </View>
          </View>
        ) : null}
      </Overlay>

      <Overlay visible={showRules} onClose={closeRules}>
        <RulesSheet mode={mode} onClose={closeRules} />
      </Overlay>
    </View>
  );
}
