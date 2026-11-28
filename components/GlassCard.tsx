import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useColours } from '../theme/colours';
import { RADIUS } from '../theme/typography';

interface Props {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
}

/** Frosted card. The outer view carries the shadow so the inner one can clip the blur. */
export function GlassCard({ children, style, intensity = 35 }: Props) {
  const c = useColours();
  return (
    <View style={[{ borderRadius: RADIUS.lg, boxShadow: `0 6px 24px ${c.glassShadow}` }, style]}>
      <View
        style={{
          borderRadius: RADIUS.lg,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: c.glassBorder,
          backgroundColor: c.glass,
        }}
      >
        <BlurView
          intensity={intensity}
          tint={c.isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        {children}
      </View>
    </View>
  );
}
