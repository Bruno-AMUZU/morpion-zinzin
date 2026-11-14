// Sons + vibrations. Tout est protégé : un souci audio ne doit jamais casser le jeu.
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

const SOURCES = {
  pop: require('../assets/sounds/pop.wav'),
  pop2: require('../assets/sounds/pop2.wav'),
  click: require('../assets/sounds/click.wav'),
  win: require('../assets/sounds/win.wav'),
  lose: require('../assets/sounds/lose.wav'),
  draw: require('../assets/sounds/draw.wav'),
  coin: require('../assets/sounds/coin.wav'),
  boom: require('../assets/sounds/boom.wav'),
  magic: require('../assets/sounds/magic.wav'),
  vanish: require('../assets/sounds/vanish.wav'),
  error: require('../assets/sounds/error.wav'),
};

// Plusieurs lecteurs par son : rejouer un son encore en cours (ou tout juste fini)
// sur le même lecteur le rendait parfois muet.
const POOL = { pop: 3, pop2: 3, click: 3 };
const players = {};
const cursor = {};
const prefs = { sound: true, haptics: true };
let ready = false;

export function setFxPrefs(next) {
  prefs.sound = !!next.sound;
  prefs.haptics = !!next.haptics;
}

export function initFx() {
  if (ready) return;
  ready = true;
  try {
    const mode = setAudioModeAsync({ interruptionMode: 'mixWithOthers' });
    if (mode && typeof mode.catch === 'function') mode.catch(() => {});
  } catch {
    // silencieux
  }
  for (const key of Object.keys(SOURCES)) {
    players[key] = [];
    cursor[key] = 0;
    for (let i = 0; i < (POOL[key] || 2); i++) {
      try {
        players[key].push(createAudioPlayer(SOURCES[key]));
      } catch {
        // silencieux
      }
    }
  }
}

export function sfx(name) {
  if (!prefs.sound) return;
  const pool = players[name];
  if (!pool || !pool.length) return;
  const p = pool[cursor[name] % pool.length];
  cursor[name] += 1;
  try {
    // On attend la fin du retour au début avant de lancer la lecture :
    // lancer play() trop tôt jouait depuis la fin du son, donc en silence.
    const start = () => { try { p.play(); } catch { /* silencieux */ } };
    const seek = p.seekTo(0);
    if (seek && typeof seek.then === 'function') seek.then(start, start);
    else start();
  } catch {
    // silencieux
  }
}

const canVibrate = Platform.OS === 'ios' || Platform.OS === 'android';

export function buzz(kind = 'light') {
  if (!prefs.haptics || !canVibrate) return;
  try {
    let job;
    if (kind === 'success') job = Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (kind === 'error') job = Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    else if (kind === 'warning') job = Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    else if (kind === 'heavy') job = Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    else if (kind === 'medium') job = Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    else if (kind === 'select') job = Haptics.selectionAsync();
    else job = Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (job && typeof job.catch === 'function') job.catch(() => {});
  } catch {
    // silencieux
  }
}
