import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BLUE_GRADIENT } from '../theme/colours';

/** TallyApp's blue gradient, filling its parent. The parent needs overflow: 'hidden' and a radius. */
export function BlueFill({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <LinearGradient
      colors={BLUE_GRADIENT}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[StyleSheet.absoluteFill, style]}
    />
  );
}
