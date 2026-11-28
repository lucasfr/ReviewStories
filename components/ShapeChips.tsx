import { Pressable, Text, View } from 'react-native';
import type { CoverShape } from '../types/review';
import { BLUE_BORDER, ON_BLUE_TEXT, useColours } from '../theme/colours';
import { FONTS, RADIUS, SIZES, TOUCH } from '../theme/typography';
import { BlueFill } from './BlueFill';

const OPTIONS: { value: CoverShape; label: string }[] = [
  { value: 'portrait', label: 'Portrait' },
  { value: 'square', label: 'Square' },
];

/** Portrait or square cover, in the same style as the other chips. */
export function ShapeChips({ value, onChange }: { value: CoverShape; onChange: (value: CoverShape) => void }) {
  const c = useColours();

  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {OPTIONS.map(({ value: option, label }) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            accessibilityRole="button"
            accessibilityLabel={`${label} cover`}
            accessibilityState={{ selected }}
            hitSlop={{ top: 4, bottom: 4 }}
            style={{
              minHeight: TOUCH.pill,
              paddingHorizontal: 14,
              justifyContent: 'center',
              borderRadius: RADIUS.pill,
              borderWidth: 1,
              borderColor: selected ? BLUE_BORDER : c.glassBorder,
              backgroundColor: c.glass,
              overflow: 'hidden',
            }}
          >
            {selected ? <BlueFill /> : null}
            <Text
              style={[
                { fontFamily: FONTS.bodyBold, fontSize: SIZES.label, color: c.text },
                selected ? ON_BLUE_TEXT : null,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
