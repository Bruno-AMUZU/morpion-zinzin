import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { C } from '../theme';
import { Header, Screen, Txt } from '../ui';
import { ACHIEVEMENTS, OPPONENTS, levelFromXp } from '../data/content';
import { useStore } from '../store';

function Stat({ emoji, value, label }) {
  return (
    <View style={{ width: '31.5%', backgroundColor: C.card, borderRadius: 18, paddingVertical: 12, alignItems: 'center', marginBottom: 8 }}>
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
      <Txt size={22} style={{ marginTop: 2 }}>{value}</Txt>
      <Txt size={11.5} color={C.dim}>{label}</Txt>
    </View>
  );
}

export default function Trophies({ go }) {
  const { state } = useStore();
  const s = state.stats;
  const lvl = levelFromXp(state.xp);
  const decided = s.wins + s.losses + s.draws;
  const rate = decided ? Math.round((s.wins / decided) * 100) : 0;
  const unlockedCount = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;

  return (
    <Screen>
      <Header title="Trophées & stats" onBack={() => go('home')} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: C.shade, borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, borderBottomColor: C.goldDark }}>
            <Txt size={26} color={C.ink}>{lvl.level}</Txt>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Txt size={19}>{lvl.title}</Txt>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.12)', marginTop: 8, overflow: 'hidden' }}>
              <View style={{ width: `${Math.max(3, lvl.progress * 100)}%`, height: 10, borderRadius: 5, backgroundColor: C.gold }} />
            </View>
            <Txt size={12} color={C.dim} style={{ marginTop: 5 }}>{lvl.current} / {lvl.needed} XP avant le niveau {lvl.level + 1}</Txt>
          </View>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <Stat emoji="🎮" value={s.games} label="Parties" />
          <Stat emoji="🏆" value={s.wins} label="Victoires" />
          <Stat emoji="📈" value={`${rate}%`} label="Réussite" />
          <Stat emoji="🔥" value={s.streak} label="Série en cours" />
          <Stat emoji="🚀" value={s.bestStreak} label="Record de série" />
          <Stat emoji="🤝" value={s.draws} label="Matchs nuls" />
        </View>

        <Txt size={15} color={C.dim} style={{ marginTop: 10, marginBottom: 8, marginLeft: 4 }}>TABLEAU DE CHASSE</Txt>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {OPPONENTS.map((o) => {
            const n = s.byOpp[o.id] || 0;
            return (
              <View key={o.id} style={{ width: '23.5%', backgroundColor: C.card, borderRadius: 18, paddingVertical: 10, alignItems: 'center', opacity: n ? 1 : 0.5 }}>
                <Text style={{ fontSize: 28 }}>{o.emoji}</Text>
                <Txt size={15} color={n ? C.gold : C.faint} style={{ marginTop: 2 }}>×{n}</Txt>
              </View>
            );
          })}
        </View>

        <Txt size={15} color={C.dim} style={{ marginTop: 18, marginBottom: 8, marginLeft: 4 }}>
          TROPHÉES · {unlockedCount}/{ACHIEVEMENTS.length}
        </Txt>
        {ACHIEVEMENTS.map((a) => {
          const done = !!state.achievements[a.id];
          return (
            <View
              key={a.id}
              style={{
                flexDirection: 'row', alignItems: 'center', backgroundColor: done ? 'rgba(255,210,63,0.16)' : C.card,
                borderRadius: 18, padding: 12, marginBottom: 8, borderWidth: 1.5, borderColor: done ? 'rgba(255,210,63,0.6)' : 'transparent',
              }}
            >
              <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: C.shade, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                <Text style={{ fontSize: 24, opacity: done ? 1 : 0.35 }}>{done ? a.emoji : '🔒'}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Txt size={15.5} color={done ? C.text : C.dim}>{a.title}</Txt>
                <Txt size={12.5} color={C.dim} style={{ marginTop: 2, lineHeight: 16 }}>{a.desc}</Txt>
              </View>
              <Txt size={13} color={done ? C.green : C.gold} style={{ marginLeft: 8 }}>{done ? '✓' : `+${a.reward} 🪙`}</Txt>
            </View>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
