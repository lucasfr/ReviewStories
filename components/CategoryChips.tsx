import { Pressable, Text, View } from 'react-native';
import type { Category } from '../types/review';
import { CATEGORIES, CATEGORY_ORDER, ON_BLUE_TEXT, BLUE_BORDER, useColours } from '../theme/colours';
import { FONTS, RADIUS, SIZES, TOUCH } from '../theme/typography';
import { BlueFill } from './BlueFill';

interface Props {
  value: Category | 'all';
  onChange: (value: Category | 'all') => void;
  /** Adds an "All" chip first, for filtering the history. */
  allowAll?: boolean;
}

/** Category fills are the four TallyApp hues; "All" is the blue gradient of its active tab. */
export function CategoryChips({ value, onChange, allowAll }: Props) {
  const c = useColours();
  const options: (Category | 'all')[] = allowAll ? ['all', ...CATEGORY_ORDER] : CATEGORY_ORDER;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map(option => {
        const selected = option === value;
        const isAll = option === 'all';
        const label = isAll ? 'All' : CATEGORIES[option].label;

        const bg = selected && !isAll ? CATEGORIES[option as Category].fill : c.glass;
        const borderColor = !selected
          ? c.glassBorder
          : isAll
            ? BLUE_BORDER
            : CATEGORIES[option as Category].border;

        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            hitSlop={{ top: 4, bottom: 4 }}
            style={{
              minHeight: TOUCH.pill,
              paddingHorizontal: 16,
              justifyContent: 'center',
              borderRadius: RADIUS.pill,
              borderWidth: 1,
              borderColor,
              backgroundColor: bg,
              overflow: 'hidden',
            }}
          >
            {selected && isAll ? <BlueFill /> : null}
            <Text
              style={[
                { fontFamily: FONTS.bodyBold, fontSize: SIZES.label, color: selected && !isAll ? c.onFill : c.text },
                selected && isAll ? ON_BLUE_TEXT : null,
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
