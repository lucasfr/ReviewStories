import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BLUE_BORDER, BLUE_GLOW, ON_BLUE_TEXT, useColours } from '../theme/colours';
import { FONTS, RADIUS, SIZES, TOUCH } from '../theme/typography';
import { BlueFill } from './BlueFill';

type Variant = 'primary' | 'ghost' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Primary is TallyApp's blue gradient button; ghost is its outline button. */
export function Btn({ label, onPress, variant = 'primary', icon, disabled, small, style }: Props) {
  const c = useColours();
  const primary = variant === 'primary';

  const fg = primary ? '#FFFFFF' : variant === 'danger' ? c.danger : c.text;
  const background = primary ? 'transparent' : variant === 'ghost' ? c.glass : 'transparent';
  const border = primary ? BLUE_BORDER : variant === 'ghost' ? c.glassBorder : 'transparent';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      hitSlop={small ? { top: 4, bottom: 4 } : undefined}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: small ? TOUCH.pill : TOUCH.min + 4,
          paddingHorizontal: small ? 14 : 22,
          backgroundColor: background,
          borderColor: border,
          opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
          boxShadow: primary ? `0 2px 12px ${BLUE_GLOW}` : undefined,
        },
        style,
      ]}
    >
      {primary ? <BlueFill /> : null}
      {icon ? <Ionicons name={icon} size={small ? 16 : 20} color={fg} /> : null}
      <Text
        style={[
          { fontFamily: FONTS.bodyBold, fontSize: small ? SIZES.label : SIZES.body, color: fg },
          primary ? ON_BLUE_TEXT : null,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
