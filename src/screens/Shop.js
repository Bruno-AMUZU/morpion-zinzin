import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, THEMES } from '../theme';
import { CoinChip, Header, Screen, Txt } from '../ui';
import { PieceArt } from '../Board';
import { SKINS } from '../data/content';
import { useStore } from '../store';
import { buzz, sfx } from '../fx';

function Tabs({ tab, setTab }) {
  const items = [['skin', '🎭 Pions'], ['theme', '🎨 Décors']];
  return (
    <View style={{ flexDirection: 'row', backgroundColor: C.shade, borderRadius: 18, padding: 4, marginHorizontal: 16, marginTop: 8 }}>
      {items.map(([id, label]) => (
        <Pressable
          key={id}
          onPress={() => { sfx('click'); buzz('select'); setTab(id); }}
          style={{ flex: 1, paddingVertical: 10, borderRadius: 14, alignItems: 'center', backgroundColor: tab === id ? C.gold : 'transparent' }}
        >
          <Txt size={15} color={tab === id ? C.ink : C.text}>{label}</Txt>
        </Pressable>
      ))}
    </View>
  );
}

function ItemCard({ title, preview, price, owned, equipped, affordable, onPress }) {
  let label = `${price} 🪙`;
  let bg = affordable ? C.gold : 'rgba(255,255,255,0.14)';
  let fg = affordable ? C.ink : C.faint;
  if (equipped) { label = '✓ Équipé'; bg = C.green; fg = C.ink; }
  else if (owned) { label = 'Utiliser'; bg = '#fff'; fg = C.ink; }
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width: '48.5%', marginBottom: 10, borderRadius: 22, padding: 12, alignItems: 'center',
        backgroundColor: pressed ? C.cardStrong : C.card, borderWidth: 2.5, borderColor: equipped ? C.green : 'transparent',
      })}
    >
      <View style={{ height: 70, alignItems: 'center', justifyContent: 'center' }}>{preview}</View>
      <Txt size={14} center numberOfLines={1} adjustsFontSizeToFit style={{ marginTop: 6 }}>{title}</Txt>
      <View style={{ marginTop: 8, backgroundColor: bg, borderRadius: 12, paddingVertical: 6, alignSelf: 'stretch', alignItems: 'center' }}>
        <Txt size={14} color={fg}>{!owned && !affordable ? `🔒 ${label}` : label}</Txt>
      </View>
    </Pressable>
  );
}

export default function Shop({ go }) {
  const { state, buy, equip, pushToast } = useStore();
  const [tab, setTab] = useState('skin');

  const act = (kind, item) => {
    const owned = (kind === 'skin' ? state.ownedSkins : state.ownedThemes).includes(item.id);
    if (owned) {
      sfx('pop');
      buzz('select');
      equip(kind, item.id);
    } else if (state.coins >= item.price) {
      buy(kind, item.id);
      sfx('coin');
      buzz('success');
    } else {
      sfx('error');
      buzz('error');
      pushToast({ emoji: '🪙', title: 'Pas assez de pièces', text: `Il te manque ${item.price - state.coins} 🪙. Va gagner des parties !` });
    }
  };

  return (
    <Screen>
      <Header title="Boutique" onBack={() => go('home')} right={<CoinChip />} />
      <Tabs tab={tab} setTab={setTab} />
      <ScrollView
        contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {tab === 'skin'
          ? SKINS.map((s) => (
            <ItemCard
              key={s.id}
              title={s.name}
              price={s.price}
              owned={state.ownedSkins.includes(s.id)}
              equipped={state.skin === s.id}
              affordable={state.coins >= s.price}
              onPress={() => act('skin', s)}
              preview={(
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <PieceArt player="X" skin={s} d={48} />
                  <Txt size={13} color={C.faint} style={{ marginHorizontal: 8 }}>VS</Txt>
                  <PieceArt player="O" skin={s} d={48} />
                </View>
              )}
            />
          ))
          : THEMES.map((t) => (
            <ItemCard
              key={t.id}
              title={t.name}
              price={t.price}
              owned={state.ownedThemes.includes(t.id)}
              equipped={state.theme === t.id}
              affordable={state.coins >= t.price}
              onPress={() => act('theme', t)}
              preview={(
                <LinearGradient
                  colors={t.bg}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ width: 110, height: 66, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)' }}
                >
                  <Text style={{ fontSize: 30 }}>{t.emoji}</Text>
                </LinearGradient>
              )}
            />
          ))}
      </ScrollView>
    </Screen>
  );
}
