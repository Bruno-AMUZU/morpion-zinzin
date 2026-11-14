import { useState } from 'react';
import { Animated } from 'react-native';

// Valeur animée stable sur toute la vie du composant.
export function useAnim(initial = 0) {
  const [value] = useState(() => new Animated.Value(initial));
  return value;
}
