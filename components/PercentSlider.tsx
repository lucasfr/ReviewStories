import { useRef } from 'react';
import { PanResponder, Pressable, View, type GestureResponderEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BLUE_BORDER, useColours } from '../theme/colours';
import { TOUCH } from '../theme/typography';
import { BlueFill } from './BlueFill';

const THUMB = 28;
const TRACK = 10;

const clamp = (v: number) => Math.min(100, Math.max(0, v));

interface Props {
  /** 0 to 100 */
  value: number;
  onChange: (value: number) => void;
}

/**
 * A percentage slider in the style of the star row: tap or drag along the track to set a value,
 * with minus and plus buttons to move it by one when a thumb is too coarse.
 */
export function PercentSlider({ value, onChange }: Props) {
  const c = useColours();

  const railRef = useRef<View>(null);
  const geom = useRef({ x: 0, w: 1 });
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const measure = () => {
    railRef.current?.measure((_x, _y, w, _h, pageX) => {
      geom.current = { x: pageX, w: w || 1 };
    });
  };

  const valueAt = (pageX: number) => {
    const { x, w } = geom.current;
    return Math.round(clamp(((pageX - x) / w) * 100));
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e: GestureResponderEvent) => {
        onChangeRef.current(valueAt(e.nativeEvent.pageX));
        measure();
      },
      onPanResponderMove: (e: GestureResponderEvent) => {
        onChangeRef.current(valueAt(e.nativeEvent.pageX));
      },
    })
  ).current;

  const step = (delta: number) => onChange(clamp(value + delta));

  const stepButton = (icon: 'remove' | 'add', label: string, delta: number) => (
    <Pressable
      onPress={() => step(delta)}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => ({
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: c.glass,
        borderWidth: 1,
        borderColor: c.glassBorder,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name={icon} size={18} color={c.text} />
    </Pressable>
  );

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {stepButton('remove', 'Decrease by 1 percent', -1)}

      {/* The padded outer view is the touch area; the rail inside it is what the value is measured on. */}
      <View
        {...pan.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="How far you got"
        accessibilityValue={{ min: 0, max: 100, now: value, text: `${value} percent` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e => {
          if (e.nativeEvent.actionName === 'increment') step(5);
          if (e.nativeEvent.actionName === 'decrement') step(-5);
        }}
        style={{ flex: 1, height: TOUCH.min, paddingHorizontal: THUMB / 2, justifyContent: 'center' }}
      >
        <View ref={railRef} onLayout={measure} style={{ height: TOUCH.min, justifyContent: 'center' }}>
          <View style={{ height: TRACK, borderRadius: TRACK / 2, backgroundColor: c.track, overflow: 'hidden' }}>
            <View style={{ width: `${value}%`, height: '100%', overflow: 'hidden' }}>
              <BlueFill />
            </View>
          </View>
          <View
            style={{
              position: 'absolute',
              top: (TOUCH.min - THUMB) / 2,
              left: `${value}%`,
              marginLeft: -THUMB / 2,
              width: THUMB,
              height: THUMB,
              borderRadius: THUMB / 2,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: BLUE_BORDER,
              boxShadow: `0 2px 8px ${c.glassShadowMd}`,
            }}
          />
        </View>
      </View>

      {stepButton('add', 'Increase by 1 percent', 1)}
    </View>
  );
}
