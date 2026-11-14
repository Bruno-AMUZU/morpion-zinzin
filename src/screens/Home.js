import React, { useEffect, useState } from 'react';
import { useAnim } from '../useAnim';
import { Animated, Easing, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { C } from '../theme';
import { Btn, CoinChip, GhostBtn, IconBtn, Overlay, Pulse, Screen, Txt } from '../ui';
import { Board } from '../Board';
import { useStore } from '../store';
import { getSkin, levelFromXp } from '../data/content';
import { applyMove, createGame } from '../game/engine';
import { buzz, sfx } from '../fx';

// Petite partie de démonstration qui tourne en boucle sur l'accueil.
const DEMO = [4, 1, 0, 8, 6, 2, 3];
const DEMO_LINE = [0, 3, 6];

function DemoBoard({ size, skin }) {
  const [step, setStep] = useState(0);
  const [game, setGame] = useState(() => createGame('classic', 'X'));
  useEffect(() => {
    const done = step >= DEMO.length;
    const t = setTimeout(() => {
      if (done) {
        setGame(createGame('classic', 'X'));
        setStep(0);
      } else {
        setGame((g) => applyMove(g, { idx: DEMO[step], size: 1 }));
        setStep(step + 1);
      }
    }, done ? 1900 : step === 0 ? 700 : 520);
    return () => clearTimeout(t);
  }, [step]);
  return <Board game={game} skin={skin} size={size} winLine={step >= DEMO.length ? DEMO_LINE : null} disabled />;
}

function Logo() {
  const a = useAnim(0);
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(a, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(a, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [a]);
  const rotate = a.interpolate({ inputRange: [0, 1], outputRange: ['-5deg', '-1deg'] });
  const scale = a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });
  return (
    <View style={{ alignItems: 'center' }}>
      <Txt size={46} style={{ letterSpacing: 2, textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 4 }, textShadowRadius: 0 }}>
        MORPION
      </Txt>
      <Animated.View
        style={{
          marginTop: -6, backgroundColor: C.gold, paddingHorizontal: 18, paddingVertical: 2, borderRadius: 14,
          borderBottomWidth: 5, borderBottomColor: C.goldDark, transform: [{ rotate }, { scale }],
        }}
      >
        <Txt size={34} color={C.ink} style={{ letterSpacing: 3 }}>ZINZIN</Txt>
      </Animated.View>
    </View>
  );
}

export default function Home({ go }) {
  const { state, dailyAvailable, claimDaily, setSetting } = useStore();
  const { width, height } = useWindowDimensions();
  const skin = getSkin(state.skin);
  const lvl = levelFromXp(state.xp);
  const [gift, setGift] = useState(null);
  const boardSize = Math.max(140, Math.min(width * 0.52, height * 0.26, 230));

  const openGift = () => {
    const g = claimDaily();
    if (g) {
      sfx('coin');
      buzz('success');
      setGift(g);
    }
  };

  return (
    <Screen>
      {/* Barre du haut : niveau + pièces */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 }}>
        <Pressable onPress={() => go('trophies')} style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: C.goldDark }}>
            <Txt size={20} color={C.ink}>{lvl.level}</Txt>
          </View>
          <View style={{ flex: 1, marginLeft: 10, marginRight: 14 }}>
            <Txt size={14} numberOfLines={1}>{lvl.title}</Txt>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: C.shade, marginTop: 5, overflow: 'hidden' }}>
              <View style={{ width: `${Math.max(4, lvl.progress * 100)}%`, height: 8, borderRadius: 4, backgroundColor: C.gold }} />
            </View>
          </View>
        </Pressable>
        <CoinChip onPress={() => go('shop')} />
      </View>

      {/* Logo + démo */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-evenly', paddingVertical: 8 }}>
        <Logo />
        <View style={{ transform: [{ rotate: '3deg' }] }}>
          <DemoBoard size={boardSize} skin={skin} />
        </View>
        {state.stats.streak >= 2 ? (
          <View style={{ backgroundColor: C.shade, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6 }}>
            <Txt size={14}>🔥 Série de {state.stats.streak} victoires</Txt>
          </View>
        ) : (
          <Txt size={14} color={C.dim} center>Le morpion, mais en beaucoup moins sage.</Txt>
        )}
      </View>

      {/* Actions */}
      <View style={{ paddingHorizontal: 22 }}>
        {dailyAvailable ? (
          <Pulse to={1.04} duration={700} style={{ marginBottom: 14 }}>
            <Btn label="Cadeau du jour à ouvrir !" emoji="🎁" size="sm" color="#FF8AD8" dark="#C04A9A" onPress={openGift} sound={null} />
          </Pulse>
        ) : null}
        <Btn label="JOUER" emoji="🎮" size="lg" onPress={() => go('setup')} />
        <View style={{ flexDirection: 'row', marginTop: 14 }}>
          <GhostBtn label="Boutique" emoji="🛍️" onPress={() => go('shop')} style={{ flex: 1, marginRight: 10 }} size={15} />
          <GhostBtn label="Trophées" emoji="🏆" onPress={() => go('trophies')} style={{ flex: 1 }} size={15} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 14 }}>
          <IconBtn emoji={state.settings.sound ? '🔊' : '🔇'} active={state.settings.sound} onPress={() => setSetting('sound', !state.settings.sound)} />
          <View style={{ width: 14 }} />
          <IconBtn emoji="📳" active={state.settings.haptics} onPress={() => setSetting('haptics', !state.settings.haptics)} />
        </View>
      </View>

      <Overlay visible={!!gift} onClose={() => setGift(null)}>
        {gift ? (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 72 }}>🎁</Text>
            <Txt size={26} center style={{ marginTop: 6 }}>Cadeau du jour !</Txt>
            <Txt size={40} color={C.gold} style={{ marginVertical: 8 }}>+{gift.amount} 🪙</Txt>
            <Txt size={15} color={C.dim} center>
              {gift.streak > 1 ? `${gift.streak} jours d’affilée ! Le cadeau grossit chaque jour.` : 'Reviens demain : le cadeau grossit chaque jour.'}
            </Txt>
            <Btn label="Merci !" onPress={() => setGift(null)} style={{ alignSelf: 'stretch', marginTop: 18 }} />
          </View>
        ) : null}
      </Overlay>
    </Screen>
  );
}
