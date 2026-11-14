// Pions et plateau.
import React, { useEffect } from 'react';
import { useAnim } from './useAnim';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { C, playerColor, playerDark } from './theme';
import { canPlace, top } from './game/engine';

const ND = true;
const GOBBLE_SCALE = [0.42, 0.66, 0.92];

// Dessin statique d'un pion (sans animation) — réutilisé partout (scores, boutique, bac…).
export function PieceArt({ player, skin, d }) {
  const color = playerColor(player);
  const emoji = skin && (player === 'X' ? skin.x : skin.o);
  if (emoji) {
    return (
      <View
        style={{
          width: d, height: d, borderRadius: d / 2, alignItems: 'center', justifyContent: 'center',
          backgroundColor: color + '3D', borderWidth: Math.max(2, d * 0.055), borderColor: color,
        }}
      >
        <Text allowFontScaling={false} style={{ fontSize: d * 0.6, lineHeight: d * 0.76, textAlign: 'center' }}>{emoji}</Text>
      </View>
    );
  }
  if (player === 'X') {
    const t = d * 0.24;
    const bar = {
      position: 'absolute', left: -d * 0.08, top: (d - t) / 2, width: d * 1.16, height: t, borderRadius: t / 2,
    };
    return (
      <View style={{ width: d, height: d }}>
        <View style={[bar, { backgroundColor: playerDark('X'), top: bar.top + d * 0.05, transform: [{ rotate: '45deg' }] }]} />
        <View style={[bar, { backgroundColor: playerDark('X'), top: bar.top + d * 0.05, transform: [{ rotate: '-45deg' }] }]} />
        <View style={[bar, { backgroundColor: color, transform: [{ rotate: '45deg' }] }]} />
        <View style={[bar, { backgroundColor: color, transform: [{ rotate: '-45deg' }] }]} />
      </View>
    );
  }
  const bw = d * 0.22;
  return (
    <View style={{ width: d, height: d }}>
      <View style={{ position: 'absolute', top: d * 0.05, width: d, height: d, borderRadius: d / 2, borderWidth: bw, borderColor: playerDark('O') }} />
      <View style={{ width: d, height: d, borderRadius: d / 2, borderWidth: bw, borderColor: color }} />
    </View>
  );
}

// Pion animé sur le plateau.
export function Piece({ piece, skin, box, gobble, fading, winning }) {
  const pop = useAnim(0);
  const loop = useAnim(0);
  const hasEmoji = !!(skin && skin.x);
  const d = box * (gobble ? GOBBLE_SCALE[piece.s] : hasEmoji ? 0.76 : 0.6);

  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 4.5, tension: 140, useNativeDriver: ND }).start();
  }, [pop]);

  useEffect(() => {
    if (!fading && !winning) {
      loop.setValue(0);
      return undefined;
    }
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(loop, { toValue: 1, duration: winning ? 320 : 520, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }),
        Animated.timing(loop, { toValue: 0, duration: winning ? 320 : 520, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [fading, winning, loop]);

  const scale = Animated.multiply(
    pop.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }),
    loop.interpolate({ inputRange: [0, 1], outputRange: [1, winning ? 1.16 : 1] })
  );
  const rotate = pop.interpolate({ inputRange: [0, 1], outputRange: ['-40deg', '0deg'] });
  const opacity = fading ? loop.interpolate({ inputRange: [0, 1], outputRange: [0.75, 0.25] }) : 1;

  return (
    <Animated.View style={{ opacity, transform: [{ scale }, { rotate }] }}>
      <PieceArt player={piece.p} skin={skin} d={d} />
    </Animated.View>
  );
}

function Cell({ cell, idx, box, skin, gobble, frozen, winning, dimmed, fading, hint, onPress, disabled }) {
  const t = top(cell);
  return (
    <Pressable
      onPress={() => onPress && onPress(idx)}
      disabled={disabled}
      style={({ pressed }) => ({
        width: box, height: box, borderRadius: box * 0.2, alignItems: 'center', justifyContent: 'center',
        backgroundColor: winning ? 'rgba(255,210,63,0.30)' : frozen ? 'rgba(150,225,255,0.30)' : pressed ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.10)',
        borderWidth: 2,
        borderColor: winning ? C.gold : frozen ? 'rgba(180,235,255,0.8)' : hint ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.06)',
        borderStyle: hint && !winning && !frozen ? 'dashed' : 'solid',
        opacity: dimmed ? 0.4 : 1,
      })}
    >
      {t ? <Piece key={t.id} piece={t} skin={skin} box={box} gobble={gobble} fading={fading} winning={winning} /> : null}
      {frozen && !t ? <Text allowFontScaling={false} style={{ fontSize: box * 0.42 }}>🧊</Text> : null}
      {gobble && cell.length > 1 ? (
        <View style={{ position: 'absolute', right: 5, bottom: 4, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 }}>
          <Text allowFontScaling={false} style={{ fontSize: 10, color: '#fff', fontWeight: '800' }}>×{cell.length}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export function Board({ game, skin, size, onCellPress, winLine, disabled, hintSize, vanishIdx }) {
  const gap = Math.round(size * 0.028);
  const pad = Math.round(size * 0.035);
  const box = Math.floor((size - pad * 2 - gap * 2) / 3);
  const gobble = game.mode === 'gobble';
  return (
    <View
      style={{
        width: size, height: size, padding: pad, borderRadius: size * 0.09,
        backgroundColor: 'rgba(0,0,0,0.28)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.14)',
        flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignContent: 'space-between',
      }}
    >
      {game.cells.map((cell, i) => {
        const winning = !!winLine && winLine.includes(i);
        const t = top(cell);
        const hint = hintSize != null && !disabled && (gobble ? !!t && canPlace(game, i, hintSize) : false);
        return (
          <Cell
            key={i}
            idx={i}
            cell={cell}
            box={box}
            skin={skin}
            gobble={gobble}
            frozen={game.frozen[i] > 0}
            winning={winning}
            dimmed={!!winLine && !winning}
            fading={vanishIdx === i && !winLine}
            hint={hint}
            onPress={onCellPress}
            disabled={disabled || !onCellPress}
          />
        );
      })}
    </View>
  );
}
