import { Animated, Text } from 'react-native';
import { usePalette } from '@/theme';
import { useEntrance, usePulse } from './motion';

/** Big score with a coloured ring (no SVG dependency), the website's four bands: sage ≥ 80, olive ≥ 60, ochre ≥ 40, else clay. */
export function ScoreRing({ score, grade }: { score: number; grade: string }) {
  const p = usePalette();
  const color = score >= 80 ? p.ok : score >= 60 ? p.good : score >= 40 ? p.warn : p.bad;
  const enter = useEntrance();
  const pulse = usePulse(score);
  return (
    <Animated.View
      accessible
      accessibilityLabel={`Health score ${score} out of 100, ${grade}`}
      style={[{ width: 132, height: 132, borderRadius: 66, borderWidth: 10, borderColor: color, alignItems: 'center', justifyContent: 'center', backgroundColor: p.surface, elevation: 2, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }, enter]}
    >
      <Animated.Text testID="health-score" style={[{ color: p.fg, fontSize: 40, fontWeight: '800', fontVariant: ['tabular-nums'] }, pulse]}>
        {score}
      </Animated.Text>
      <Text style={{ color: p.muted, fontSize: 12 }}>out of 100</Text>
    </Animated.View>
  );
}
