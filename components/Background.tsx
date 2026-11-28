import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Circle, Defs, Ellipse, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Palette } from '../theme/colours';

interface Props {
  colours: Palette;
  /** Multiplies the dot grid, for the 1080px story canvas. */
  scale?: number;
  /** SVG ids are global in a web page, so each mounted background needs its own prefix. */
  idPrefix?: string;
  /** Let the colour washes drift slowly, as TallyApp's blobs do. Off for the story canvas, so the exported image never catches them mid-move. */
  animated?: boolean;
}

/** Dot grid (Bear with Me) with pink and blue washes (TallyApp). */
export function Background({ colours, scale = 1, idPrefix = 'app', animated = false }: Props) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize(prev => (prev && prev.w === width && prev.h === height ? prev : { w: width, h: height }));
  };

  return (
    <View
      style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}
      onLayout={animated ? onLayout : undefined}
    >
      {animated ? (
        size ? <DriftingWashes colours={colours} w={size.w} h={size.h} idPrefix={idPrefix} /> : null
      ) : (
        <StaticWashes colours={colours} idPrefix={idPrefix} />
      )}
      <DotGrid colours={colours} scale={scale} idPrefix={idPrefix} />
    </View>
  );
}

function DotGrid({ colours, scale, idPrefix }: { colours: Palette; scale: number; idPrefix: string }) {
  const step = 22 * scale;
  const id = `${idPrefix}Dots`;
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
      <Defs>
        <Pattern id={id} x="0" y="0" width={step} height={step} patternUnits="userSpaceOnUse">
          <Circle cx={scale} cy={scale} r={scale} fill={colours.dot} />
        </Pattern>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Fixed washes, for the story canvas. */
function StaticWashes({ colours, idPrefix }: { colours: Palette; idPrefix: string }) {
  const a = colours.blobAlpha;
  const pink = `${idPrefix}Pink`;
  const blue = `${idPrefix}Blue`;
  const aqua = `${idPrefix}Aqua`;

  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id={pink} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={colours.blobPink} stopOpacity={a} />
          <Stop offset="1" stopColor={colours.blobPink} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={blue} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={colours.blobBlue} stopOpacity={a} />
          <Stop offset="1" stopColor={colours.blobBlue} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={aqua} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={colours.blobAqua} stopOpacity={a} />
          <Stop offset="1" stopColor={colours.blobAqua} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx="4%" cy="4%" rx="75%" ry="30%" fill={`url(#${pink})`} />
      <Ellipse cx="100%" cy="98%" rx="75%" ry="32%" fill={`url(#${blue})`} />
      <Ellipse cx="100%" cy="14%" rx="48%" ry="20%" fill={`url(#${aqua})`} />
    </Svg>
  );
}

// ─── Drifting washes ──────────────────────────────────────────────────────────
// TallyApp's three blobs: same colours and mobile sizes, same start corners and travel, and the
// same 7s, 8s and 9s ease-in-out alternate loops (out and back). The CSS version blurs a flat
// disc; here each blob is a soft radial gradient, which gives the same look on every platform.

const EASE = Easing.bezier(0.42, 0, 0.58, 1); // CSS ease-in-out

function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(v => {
        if (alive) setReduce(v);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

/** 0 to 1 and back, forever. Holds at 0 when disabled. */
function useDrift(duration: number, enabled: boolean): Animated.Value {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!enabled) {
      t.setValue(0);
      return;
    }
    const native = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration, easing: EASE, useNativeDriver: native }),
        Animated.timing(t, { toValue: 0, duration, easing: EASE, useNativeDriver: native }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [t, duration, enabled]);

  return t;
}

interface DriftBlobProps {
  id: string;
  color: string;
  alpha: number;
  w: number;
  h: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  scaleTo: number;
  duration: number;
  enabled: boolean;
}

function DriftBlob({ id, color, alpha, w, h, x, y, dx, dy, scaleTo, duration, enabled }: DriftBlobProps) {
  const t = useDrift(duration, enabled);
  const translateX = t.interpolate({ inputRange: [0, 1], outputRange: [0, dx] });
  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [0, dy] });
  const scale = t.interpolate({ inputRange: [0, 1], outputRange: [1, scaleTo] });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: [{ translateX }, { translateY }, { scale }],
      }}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={alpha} />
            <Stop offset="0.5" stopColor={color} stopOpacity={alpha * 0.75} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx="50%" cy="50%" rx="50%" ry="50%" fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

function DriftingWashes({
  colours,
  w,
  h,
  idPrefix,
}: {
  colours: Palette;
  w: number;
  h: number;
  idPrefix: string;
}) {
  const enabled = !useReduceMotion();
  const a = colours.blobAlpha;

  return (
    <>
      {/* Pink: starts top left, drifts down and right (TallyApp blob-1) */}
      <DriftBlob
        id={`${idPrefix}DriftPink`}
        color={colours.blobPink}
        alpha={a}
        w={360}
        h={320}
        x={-0.12 * w}
        y={-0.12 * h}
        dx={0.45 * w}
        dy={0.4 * h}
        scaleTo={1.08}
        duration={7000}
        enabled={enabled}
      />
      {/* Blue: starts bottom right, drifts up and left (blob-2) */}
      <DriftBlob
        id={`${idPrefix}DriftBlue`}
        color={colours.blobBlue}
        alpha={a * 0.85}
        w={320}
        h={320}
        x={1.12 * w - 320}
        y={1.12 * h - 320}
        dx={-0.45 * w}
        dy={-0.4 * h}
        scaleTo={1.1}
        duration={8000}
        enabled={enabled}
      />
      {/* Light blue: starts top right, drifts down and left (blob-3) */}
      <DriftBlob
        id={`${idPrefix}DriftAqua`}
        color={colours.blobAqua}
        alpha={a * 0.7}
        w={260}
        h={220}
        x={1.08 * w - 260}
        y={0.05 * h}
        dx={-0.36 * w}
        dy={0.5 * h}
        scaleTo={1.05}
        duration={9000}
        enabled={enabled}
      />
    </>
  );
}
