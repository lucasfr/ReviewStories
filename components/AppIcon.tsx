import Svg, {
  ClipPath,
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

// The same artwork as scripts/make-icons.mjs, drawn in react-native-svg with rounded corners.
// Keep the two in step. The heart's blurred shadow is a plain offset shape here, because blur
// filters are not available on every platform.

const HEART =
  'M50 88 C20 66 6 48 6 30 C6 16 17 6 30 6 C39 6 46 11 50 18 C54 11 61 6 70 6 C83 6 94 16 94 30 C94 48 80 66 50 88 Z';

export function AppIcon({ size = 90 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024">
      <Defs>
        <ClipPath id="aiClip">
          <Rect width="1024" height="1024" rx="228" />
        </ClipPath>
        <RadialGradient id="aiPink" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FE9EC7" stopOpacity={0.6} />
          <Stop offset="0.5" stopColor="#FE9EC7" stopOpacity={0.45} />
          <Stop offset="1" stopColor="#FE9EC7" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="aiBlue" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#44ACFF" stopOpacity={0.5} />
          <Stop offset="0.5" stopColor="#44ACFF" stopOpacity={0.38} />
          <Stop offset="1" stopColor="#44ACFF" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="aiAqua" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#89D4FF" stopOpacity={0.5} />
          <Stop offset="0.5" stopColor="#89D4FF" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#89D4FF" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="aiHeart" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFC2DC" />
          <Stop offset="0.5" stopColor="#FE9EC7" />
          <Stop offset="1" stopColor="#F57DB0" />
        </LinearGradient>
        <Pattern id="aiDots" x="0" y="0" width="44" height="44" patternUnits="userSpaceOnUse">
          <Circle cx="4" cy="4" r="3" fill="rgba(68,172,255,0.26)" />
        </Pattern>
      </Defs>

      <G clipPath="url(#aiClip)">
        <Rect width="1024" height="1024" fill="#EEF4FA" />
        <Ellipse cx="100" cy="90" rx="660" ry="560" fill="url(#aiPink)" />
        <Ellipse cx="950" cy="960" rx="660" ry="560" fill="url(#aiBlue)" />
        <Ellipse cx="970" cy="160" rx="440" ry="360" fill="url(#aiAqua)" />
        <Rect width="1024" height="1024" fill="url(#aiDots)" />

        <G transform="translate(-19 0)">
          <G fill="#2C3947">
            <Rect x="255" y="330" width="74" height="364" />
            <Rect x="197" y="312" width="190" height="30" rx="9" />
            <Rect x="197" y="682" width="190" height="30" rx="9" />
          </G>
          <G transform="translate(414 287) scale(4.8)">
            <Path d={HEART} fill="rgba(44,57,71,0.18)" transform="translate(0 4)" />
            <Path d={HEART} fill="url(#aiHeart)" />
            <Ellipse
              cx="27"
              cy="25"
              rx="11"
              ry="6"
              transform="rotate(-35 27 25)"
              fill="#FFFFFF"
              opacity={0.5}
            />
          </G>
        </G>
      </G>
    </Svg>
  );
}
