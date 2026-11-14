import React from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { C } from '../theme';
import { Btn, CoinChip, Header, Screen, Tag, Txt } from '../ui';
import { DUO, MODE_INFO, MODE_LIST, OPPONENTS, getOpponent } from '../data/content';
import { useStore } from '../store';
import { buzz, sfx } from '../fx';

function ModeCard({ mode, selected, onPress, wins, compact }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        width: '48.5%', marginBottom: 10, borderRadius: 22, padding: compact ? 10 : 14, minHeight: compact ? 92 : 118,
        backgroundColor: selected ? 'rgba(255,255,255,0.2)' : C.card,
        borderWidth: 2.5, borderColor: selected ? mode.color : 'transparent',
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Text style={{ fontSize: compact ? 26 : 34 }}>{mode.emoji}</Text>
        {wins > 0 ? <Txt size={12} color={C.dim}>🏆 {wins}</Txt> : null}
      </View>
      <Txt size={compact ? 16 : 18} style={{ marginTop: compact ? 2 : 6 }}>{mode.name}</Txt>
      <Txt size={12.5} color={C.dim} style={{ marginTop: 2, lineHeight: 16 }}>{mode.tagline}</Txt>
    </Pressable>
  );
}

function OppCard({ opp, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 116, marginRight: 10, borderRadius: 22, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center',
        backgroundColor: selected ? 'rgba(255,255,255,0.2)' : C.card,
        borderWidth: 2.5, borderColor: selected ? opp.tagColor : 'transparent',
      }}
    >
      <Text style={{ fontSize: 40 }}>{opp.emoji}</Text>
      <Txt size={13} center numberOfLines={1} adjustsFontSizeToFit style={{ marginTop: 4, marginBottom: 6 }}>{opp.short || opp.name}</Txt>
      <View style={{ alignItems: 'center' }}><Tag label={opp.tag} color={opp.tagColor} /></View>
      <Txt size={12} color={C.gold} style={{ marginTop: 6 }}>+{opp.reward} 🪙</Txt>
    </Pressable>
  );
}

export default function Setup({ go, choice, setChoice }) {
  const { state } = useStore();
  const { height } = useWindowDimensions();
  const compact = height < 740;
  const opp = getOpponent(choice.oppId);
  const mode = MODE_INFO[choice.mode];
  const pick = (patch) => {
    sfx('click');
    buzz('select');
    setChoice({ ...choice, ...patch });
  };

  return (
    <Screen>
      <Header title="Nouvelle partie" onBack={() => go('home')} right={<CoinChip />} />
      <ScrollView contentContainerStyle={{ paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
        <Txt size={15} color={C.dim} style={{ marginLeft: 20, marginTop: 10, marginBottom: 10 }}>1 · CHOISIS TON MODE</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 16 }}>
          {MODE_LIST.map((m) => (
            <ModeCard key={m.id} compact={compact} mode={m} selected={choice.mode === m.id} wins={state.stats.byMode[m.id] || 0} onPress={() => pick({ mode: m.id })} />
          ))}
        </View>

        <Txt size={15} color={C.dim} style={{ marginLeft: 20, marginTop: 10, marginBottom: 10 }}>2 · CHOISIS TON ADVERSAIRE</Txt>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 16, paddingRight: 6 }}>
          {[...OPPONENTS, DUO].map((o) => (
            <OppCard key={o.id} opp={o} selected={choice.oppId === o.id} onPress={() => pick({ oppId: o.id })} />
          ))}
        </ScrollView>

        <View style={{ marginHorizontal: 16, marginTop: 14, backgroundColor: C.shade, borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 34, marginRight: 12 }}>{opp.emoji}</Text>
          <View style={{ flex: 1 }}>
            <Txt size={15}>{opp.name}</Txt>
            <Txt size={13} color={C.dim} style={{ marginTop: 2, lineHeight: 17 }}>{opp.bio}</Txt>
          </View>
        </View>
      </ScrollView>

      <View style={{ paddingHorizontal: 22, paddingTop: 8 }}>
        <Btn label={`${mode.emoji}  C’EST PARTI !`} size="lg" onPress={() => go('game')} />
      </View>
    </Screen>
  );
}
