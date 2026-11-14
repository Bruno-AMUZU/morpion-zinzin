import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from './src/store';
import { Background, Toasts } from './src/ui';
import { initFx } from './src/fx';
import Home from './src/screens/Home';
import Setup from './src/screens/Setup';
import Game from './src/screens/Game';
import Shop from './src/screens/Shop';
import Trophies from './src/screens/Trophies';

function Root() {
  const { loaded } = useStore();
  const [route, setRoute] = useState({ name: 'home', key: 0 });
  const [choice, setChoice] = useState({ mode: 'classic', oppId: 'poulette' });

  useEffect(() => { initFx(); }, []);

  const go = useCallback((name) => {
    setRoute((r) => ({ name, key: r.key + 1 }));
  }, []);

  let screen = null;
  if (loaded) {
    if (route.name === 'setup') screen = <Setup key={route.key} go={go} choice={choice} setChoice={setChoice} />;
    else if (route.name === 'game') screen = <Game key={route.key} go={go} mode={choice.mode} oppId={choice.oppId} />;
    else if (route.name === 'shop') screen = <Shop key={route.key} go={go} />;
    else if (route.name === 'trophies') screen = <Trophies key={route.key} go={go} />;
    else screen = <Home key={route.key} go={go} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#1A0F3D' }}>
      <Background />
      {screen}
      <Toasts />
      <StatusBar style="light" />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
