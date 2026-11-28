import { useRef } from 'react';
import { PanResponder, View, type GestureResponderEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useColours, type Palette } from '../theme/colours';

const STAR_PATH =
  'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';

interface Props {
  value: number;
  /** Omit for a read-only row. */
  onChange?: (value: number) => void;
  size?: number;
  /** Fixed colours, for the story canvas which ignores the device theme. */
  colours?: Pick<Palette, 'star' | 'starStroke' | 'starEmpty'>;
}

/**
 * Five packed stars. Tap or drag across the row to set 1 to 5; stars fade out above the value
 * (the heart-container pattern from Bear with Me).
 */
export function StarRating({ value, onChange, size = 32, colours }: Props) {
  const themed = useColours();
  const c = colours ?? themed;
  const cell = Math.round(size * 1.2);
  const interactive = !!onChange;

  const rowRef = useRef<View>(null);
  const geom = useRef({ x: 0, w: cell * 5 });
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const measure = () => {
    rowRef.current?.measure((_x, _y, w, _h, pageX) => {
      geom.current = { x: pageX, w: w || cell * 5 };
    });
  };

  const scoreAt = (pageX: number) => {
    const { x, w } = geom.current;
    const rel = Math.max(0, Math.min(1, (pageX - x) / w));
    return Math.min(5, Math.max(1, Math.ceil(rel * 5)));
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e: GestureResponderEvent) => {
        onChangeRef.current?.(scoreAt(e.nativeEvent.pageX));
        measure();
      },
      onPanResponderMove: (e: GestureResponderEvent) => {
        onChangeRef.current?.(scoreAt(e.nativeEvent.pageX));
      },
    })
  ).current;

  return (
    <View
      ref={rowRef}
      onLayout={measure}
      {...(interactive ? pan.panHandlers : {})}
      style={{ flexDirection: 'row' }}
      accessible={interactive}
      accessibilityRole={interactive ? 'adjustable' : 'image'}
      accessibilityLabel={`Rating: ${value} out of 5 stars`}
      accessibilityValue={interactive ? { min: 1, max: 5, now: value } : undefined}
      accessibilityActions={interactive ? [{ name: 'increment' }, { name: 'decrement' }] : undefined}
      onAccessibilityAction={e => {
        if (!onChange) return;
        if (e.nativeEvent.actionName === 'increment') onChange(Math.min(5, value + 1));
        if (e.nativeEvent.actionName === 'decrement') onChange(Math.max(1, value - 1));
      }}
    >
      {[1, 2, 3, 4, 5].map(n => {
        const filled = n <= value;
        const fill = filled ? c.star : c.starEmpty;
        const stroke = filled ? c.starStroke : c.starEmpty;
        return (
          <View
            key={n}
            style={{ width: cell, height: cell, alignItems: 'center', justifyContent: 'center' }}
          >
            <Svg width={size} height={size} viewBox="0 0 24 24">
              <Path d={STAR_PATH} fill={fill} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
            </Svg>
          </View>
        );
      })}
    </View>
  );
}
