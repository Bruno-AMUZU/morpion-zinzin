// Briques d'interface partagées.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAnim } from './useAnim';
import { Animated, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, FONT, getTheme, shadow } from './theme';
import { buzz, sfx } from './fx';
import { useStore } from './store';

const ND = true; // useNativeDriver

/* ------------------------------- Texte ------------------------------- */

export function Txt({ style, size = 16, color = C.text, center, children, ...rest }) {
  return (
    <Text
      maxFontSizeMultiplier={1.15}
      {...rest}
      style={[{ fontFamily: FONT, fontSize: size, color }, center && { textAlign: 'center' }, style]}
    >
      {children}
    </Text>
  );
}

/* -------------------------------- Fond -------------------------------- */

const FLOATERS = [
  { ch: '✕', x: 0.08, y: 0.1, s: 54, d: 5200, r: -18 },
  { ch: '◯', x: 0.78, y: 0.06, s: 46, d: 6100, r: 12 },
  { ch: '◯', x: 0.12, y: 0.42, s: 70, d: 7000, r: 0 },
  { ch: '✕', x: 0.84, y: 0.36, s: 40, d: 4600, r: 22 },
  { ch: '✕', x: 0.7, y: 0.7, s: 76, d: 6600, r: -10 },
  { ch: '◯', x: 0.06, y: 0.78, s: 44, d: 5600, r: 8 },
  { ch: '✕', x: 0.4, y: 0.9, s: 36, d: 4900, r: 30 },
];

function Floater({ f, w, h }) {
  const v = useAnim(0);
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: f.d, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
        Animated.timing(v, { toValue: 0, duration: f.d, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [v, f.d]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [-14, 14] });
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: [`${f.r - 8}deg`, `${f.r + 8}deg`] });
  return (
    <Animated.Text
      style={{
        position: 'absolute', left: f.x * w, top: f.y * h,
        fontSize: f.s, color: '#fff', opacity: 0.07, fontWeight: '900',
        transform: [{ translateY }, { rotate }],
      }}
    >
      {f.ch}
    </Animated.Text>
  );
}

export function Background() {
  const { state } = useStore();
  const theme = getTheme(state.theme);
  const { width, height } = useWindowDimensions();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={theme.bg} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
      {FLOATERS.map((f, i) => <Floater key={i} f={f} w={width} h={height} />)}
    </View>
  );
}

/* ------------------------------- Écran ------------------------------- */

export function Screen({ children, style }) {
  const insets = useSafeAreaInsets();
  const a = useAnim(0);
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: ND }).start();
  }, [a]);
  const translateY = a.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });
  return (
    <Animated.View
      style={[
        { flex: 1, paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 14), opacity: a, transform: [{ translateY }] },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

/* ------------------------------ Boutons ------------------------------ */

export function Btn({
  label, emoji, onPress, color = C.gold, dark = C.goldDark, textColor = C.ink,
  size = 'md', disabled, style, sound = 'click', children, depth = 5, radius,
}) {
  const press = useAnim(0);
  const pad = size === 'lg' ? 18 : size === 'sm' ? 9 : 13;
  const font = size === 'lg' ? 24 : size === 'sm' ? 14 : 18;
  const r = radius != null ? radius : size === 'lg' ? 24 : 18;
  const to = (v) => Animated.timing(press, { toValue: v, duration: 70, useNativeDriver: ND }).start();
  const translateY = press.interpolate({ inputRange: [0, 1], outputRange: [0, depth] });
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => to(1)}
      onPressOut={() => to(0)}
      onPress={() => {
        if (sound) sfx(sound);
        buzz('light');
        if (onPress) onPress();
      }}
      style={[{ opacity: disabled ? 0.45 : 1 }, style]}
    >
      <View style={{ backgroundColor: dark, borderRadius: r, paddingBottom: depth }}>
        <Animated.View
          style={{
            backgroundColor: color, borderRadius: r, paddingVertical: pad, paddingHorizontal: pad + 8,
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', transform: [{ translateY }],
          }}
        >
          {children || (
            <>
              {emoji ? <Text style={{ fontSize: font + 2, marginRight: label ? 8 : 0 }}>{emoji}</Text> : null}
              {label ? <Txt size={font} color={textColor} numberOfLines={1} adjustsFontSizeToFit>{label}</Txt> : null}
            </>
          )}
        </Animated.View>
      </View>
    </Pressable>
  );
}

export function GhostBtn({ label, emoji, onPress, style, size = 16 }) {
  return (
    <Pressable
      onPress={() => { sfx('click'); buzz('light'); if (onPress) onPress(); }}
      style={({ pressed }) => [
        {
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
          paddingVertical: 12, paddingHorizontal: 16, borderRadius: 18,
          backgroundColor: pressed ? C.cardStrong : C.card, borderWidth: 1.5, borderColor: C.stroke,
        },
        style,
      ]}
    >
      {emoji ? <Text style={{ fontSize: size + 2, marginRight: label ? 8 : 0 }}>{emoji}</Text> : null}
      {label ? <Txt size={size} numberOfLines={1} adjustsFontSizeToFit>{label}</Txt> : null}
    </Pressable>
  );
}

export function IconBtn({ emoji, onPress, active = true, size = 44 }) {
  return (
    <Pressable
      hitSlop={8}
      onPress={() => { sfx('click'); buzz('light'); if (onPress) onPress(); }}
      style={({ pressed }) => ({
        width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center',
        backgroundColor: pressed ? C.cardStrong : C.card, borderWidth: 1.5, borderColor: C.stroke,
        opacity: active ? 1 : 0.45,
      })}
    >
      <Text style={{ fontSize: size * 0.45 }}>{emoji}</Text>
    </Pressable>
  );
}

/* ------------------------------ En-tête ------------------------------ */

export function CoinChip({ onPress }) {
  const { state } = useStore();
  const pop = useAnim(1);
  const prev = useRef(state.coins);
  useEffect(() => {
    if (state.coins !== prev.current) {
      prev.current = state.coins;
      pop.setValue(1.25);
      Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: ND }).start();
    }
  }, [state.coins, pop]);
  return (
    <Pressable onPress={onPress} disabled={!onPress}>
      <Animated.View
        style={{
          flexDirection: 'row', alignItems: 'center', backgroundColor: C.shade, borderRadius: 22,
          paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1.5, borderColor: 'rgba(255,210,63,0.5)',
          transform: [{ scale: pop }],
        }}
      >
        <Text style={{ fontSize: 17, marginRight: 6 }}>🪙</Text>
        <Txt size={17} color={C.gold}>{state.coins}</Txt>
      </Animated.View>
    </Pressable>
  );
}

export function Header({ title, onBack, right }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 52 }}>
      <View style={{ width: 96, alignItems: 'flex-start' }}>
        {onBack ? <IconBtn emoji="←" onPress={onBack} /> : null}
      </View>
      <Txt size={20} center style={{ flex: 1 }} numberOfLines={1} adjustsFontSizeToFit>{title}</Txt>
      <View style={{ width: 96, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

/* ------------------------------ Overlay ------------------------------ */

export function Overlay({ visible, onClose, children, dismissable = true }) {
  const a = useAnim(0);
  const { state } = useStore();
  const theme = getTheme(state.theme);
  useEffect(() => {
    if (visible) {
      a.setValue(0);
      Animated.spring(a, { toValue: 1, friction: 7, tension: 70, useNativeDriver: ND }).start();
    }
  }, [visible, a]);
  if (!visible) return null;
  const scale = a.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });
  const opacity = a.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] });
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 50, alignItems: 'center', justifyContent: 'center', padding: 22 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8,4,24,0.72)', opacity }]}>
        <Pressable style={{ flex: 1 }} onPress={dismissable ? onClose : undefined} />
      </Animated.View>
      <Animated.View
        style={[
          {
            width: '100%', maxWidth: 400, backgroundColor: theme.sheet, borderRadius: 30, padding: 22,
            borderWidth: 2, borderColor: C.stroke, opacity, transform: [{ scale }],
          },
          shadow(20),
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

/* ------------------------------ Confettis ------------------------------ */

const CONFETTI_COLORS = [C.X, C.O, C.gold, C.green, '#B79CFF', '#FFFFFF', '#FF8A3D'];

function ConfettiPiece({ w, h, i, emojis }) {
  const v = useAnim(0);
  const [cfg] = useState(() => ({
    x: Math.random() * w,
    drift: (Math.random() - 0.5) * 160,
    size: 8 + Math.random() * 8,
    delay: Math.random() * 700,
    dur: 2000 + Math.random() * 1600,
    spin: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 720),
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    emoji: emojis && i % 5 === 0 ? emojis[Math.floor(Math.random() * emojis.length)] : null,
    round: Math.random() > 0.6,
  }));
  useEffect(() => {
    const anim = Animated.timing(v, { toValue: 1, duration: cfg.dur, delay: cfg.delay, easing: Easing.in(Easing.quad), useNativeDriver: ND });
    anim.start();
    return () => anim.stop();
  }, [v, cfg]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [-40, h + 40] });
  const translateX = v.interpolate({ inputRange: [0, 1], outputRange: [0, cfg.drift] });
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${cfg.spin}deg`] });
  const style = { position: 'absolute', left: cfg.x, top: 0, transform: [{ translateY }, { translateX }, { rotate }] };
  if (cfg.emoji) return <Animated.Text style={[style, { fontSize: 24 }]}>{cfg.emoji}</Animated.Text>;
  return (
    <Animated.View
      style={[style, { width: cfg.size, height: cfg.size * (cfg.round ? 1 : 1.7), borderRadius: cfg.round ? cfg.size : 2, backgroundColor: cfg.color }]}
    />
  );
}

export function Confetti({ count = 46, emojis }) {
  const { width, height } = useWindowDimensions();
  const items = useMemo(() => Array.from({ length: count }, (_, i) => i), [count]);
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 60 }]} pointerEvents="none">
      {items.map((i) => <ConfettiPiece key={i} i={i} w={width} h={height} emojis={emojis} />)}
    </View>
  );
}

/* ------------------------------- Toasts ------------------------------- */

function Toast({ toast, onDone }) {
  const a = useAnim(0);
  const insets = useSafeAreaInsets();
  useEffect(() => {
    sfx('coin');
    const anim = Animated.sequence([
      Animated.spring(a, { toValue: 1, friction: 7, useNativeDriver: ND }),
      Animated.delay(2300),
      Animated.timing(a, { toValue: 0, duration: 220, useNativeDriver: ND }),
    ]);
    anim.start(({ finished }) => { if (finished) onDone(); });
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const translateY = a.interpolate({ inputRange: [0, 1], outputRange: [-120, 0] });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute', top: insets.top + 10, left: 16, right: 16, zIndex: 100,
          backgroundColor: '#FFF7DA', borderRadius: 20, padding: 12, flexDirection: 'row', alignItems: 'center',
          borderWidth: 2, borderColor: C.gold, opacity: a, transform: [{ translateY }],
        },
        shadow(12),
      ]}
    >
      <Text style={{ fontSize: 34, marginRight: 12 }}>{toast.emoji}</Text>
      <View style={{ flex: 1 }}>
        <Txt size={13} color="#9A6B00">{toast.title}</Txt>
        <Txt size={16} color={C.ink}>{toast.text}</Txt>
      </View>
    </Animated.View>
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useStore();
  const first = toasts[0];
  if (!first) return null;
  return <Toast key={first.id} toast={first} onDone={() => dismissToast(first.id)} />;
}

/* ------------------------------ Divers ------------------------------ */

// Fait "respirer" son contenu (boucle d'échelle douce).
export function Pulse({ children, from = 1, to = 1.06, duration = 800, style }) {
  const v = useAnim(0);
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }),
        Animated.timing(v, { toValue: 0, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [v, duration]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
}

export function Tag({ label, color }) {
  return (
    <View style={{ backgroundColor: color, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <Txt size={11} color={C.ink}>{label}</Txt>
    </View>
  );
}
