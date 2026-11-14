import { Platform } from 'react-native';

// Police ronde et joueuse, native sur iOS.
export const FONT = Platform.select({
  ios: 'Arial Rounded MT Bold',
  android: 'sans-serif-black',
  default: '"Arial Rounded MT Bold", "Nunito", "Segoe UI", system-ui, sans-serif',
});

export const C = {
  X: '#FF5C7A',
  XDark: '#C9345A',
  O: '#35D6FF',
  ODark: '#1397C4',
  gold: '#FFD23F',
  goldDark: '#C99400',
  white: '#FFFFFF',
  text: '#FFFFFF',
  dim: 'rgba(255,255,255,0.68)',
  faint: 'rgba(255,255,255,0.4)',
  card: 'rgba(255,255,255,0.11)',
  cardStrong: 'rgba(255,255,255,0.18)',
  stroke: 'rgba(255,255,255,0.16)',
  shade: 'rgba(0,0,0,0.28)',
  green: '#4ADE80',
  greenDark: '#1F9D55',
  ink: '#22113F',
};

export const playerColor = (p) => (p === 'X' ? C.X : C.O);
export const playerDark = (p) => (p === 'X' ? C.XDark : C.ODark);

export const THEMES = [
  { id: 'night', name: 'Nuit Zinzin', emoji: '🌌', price: 0, bg: ['#1A0F3D', '#3A1C71', '#6A2FB0'], sheet: '#2B1659' },
  { id: 'ocean', name: 'Grand Bleu', emoji: '🌊', price: 120, bg: ['#071A3A', '#0F4C8A', '#1E88B8'], sheet: '#0D2F5C' },
  { id: 'jungle', name: 'Jungle', emoji: '🌴', price: 120, bg: ['#06281E', '#0E5A45', '#1F8F63'], sheet: '#0B3B2E' },
  { id: 'candy', name: 'Bonbon', emoji: '🍬', price: 180, bg: ['#4A1045', '#A1246F', '#E8558F'], sheet: '#5E1753' },
  { id: 'lava', name: 'Volcan', emoji: '🌋', price: 180, bg: ['#2A0808', '#7A1A12', '#D9541F'], sheet: '#4A100C' },
];

export const getTheme = (id) => THEMES.find((t) => t.id === id) || THEMES[0];

export const shadow = (elev = 8) => ({
  shadowColor: '#000',
  shadowOpacity: 0.3,
  shadowRadius: elev,
  shadowOffset: { width: 0, height: Math.round(elev / 2) },
  elevation: elev,
});
