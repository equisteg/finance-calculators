import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

/**
 * Premium motion for the app (same language as the website, v11): cards settle in, buttons press in, a changed
 * value pulses once. Transform only: nothing is ever transparent, so screen readers, Maestro flows and screenshots
 * always see the content. Everything is off when the phone's "Remove animations" setting is on.
 */
// One shared reading of the setting for the whole app: queried once at start-up and kept current by one listener, so
// screens with many cards do not each open their own native query. Unknown (the first moment) counts as "reduce", so
// nobody who turned animations off ever sees a frame of motion.
let reduceMotion: boolean | null = null;
const listeners = new Set<() => void>();
const setReduceMotion = (v: boolean) => {
  reduceMotion = v;
  listeners.forEach((l) => l());
};
AccessibilityInfo.isReduceMotionEnabled?.()
  .then(setReduceMotion)
  .catch(() => setReduceMotion(false));
AccessibilityInfo.addEventListener?.('reduceMotionChanged', setReduceMotion);
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useReduceMotion(): boolean {
  return useSyncExternalStore(subscribe, () => reduceMotion ?? true);
}

const EASE = Easing.bezier(0.22, 1, 0.36, 1);

/** A rise into place on mount (14 px, 0.98 → 1). Returns the transform style to spread on an Animated.View. */
export function useEntrance(delay = 0) {
  const reduce = useReduceMotion();
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) {
      t.setValue(1);
      return;
    }
    const a = Animated.timing(t, { toValue: 1, duration: 520, delay, easing: EASE, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [t, delay, reduce]);
  return {
    transform: [
      { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) },
      { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) },
    ],
  };
}

/** Press feedback: a quick spring to 0.97 while held. */
export function usePressScale() {
  const reduce = useReduceMotion();
  const [s] = useState(() => new Animated.Value(1));
  const to = (v: number) => () => {
    if (reduce) return;
    Animated.spring(s, { toValue: v, speed: 40, bounciness: v === 1 ? 6 : 0, useNativeDriver: true }).start();
  };
  return { style: { transform: [{ scale: s }] }, onPressIn: to(0.97), onPressOut: to(1) };
}

/** One soft pulse (1 → 1.06 → 1) whenever `value` changes after the first render. */
export function usePulse(value: unknown) {
  const reduce = useReduceMotion();
  const [s] = useState(() => new Animated.Value(1));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduce) return;
    Animated.sequence([
      Animated.timing(s, { toValue: 1.06, duration: 160, easing: EASE, useNativeDriver: true }),
      Animated.spring(s, { toValue: 1, speed: 18, bounciness: 8, useNativeDriver: true }),
    ]).start();
  }, [value, reduce, s]);
  return { transform: [{ scale: s }] };
}

/** A bar width that glides to its new value (0..1). Layout property, so it runs on the JS driver. */
export function useGlide(value: number) {
  const reduce = useReduceMotion();
  const [w] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) {
      w.setValue(value);
      return;
    }
    const a = Animated.timing(w, { toValue: value, duration: 700, easing: EASE, useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [value, reduce, w]);
  return w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
}
