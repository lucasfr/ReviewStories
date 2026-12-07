import { forwardRef } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { Quote } from '../types/quote';
import type { StoryVariant } from '../types/review';
import { CATEGORIES, DARK, LIGHT } from '../theme/colours';
import { coverPalette, type CoverColours } from '../theme/coverPalette';
import { FONTS } from '../theme/typography';
import { coverHeight, coverShapeOf, formatDateShort } from '../utils/review';
import { SAFE_BOTTOM, SAFE_SIDE, SAFE_TOP, STORY_H, STORY_W } from '../utils/storySize';
import { AppIcon } from './AppIcon';
import { Background } from './Background';
import { SHARE_URL } from './StoryCanvas';

interface Props {
  quote: Quote;
  variant: StoryVariant;
  /** When set, the background is tinted with these colours, in the light or dark mode. */
  coverColours?: CoverColours | null;
}

// Layout, in px on the 1080x1920 canvas. Everything sits between SAFE_TOP and SAFE_BOTTOM so
// Instagram's profile bar and reply bar never cover it. The footer sits just above the bottom
// margin, and the cover and details start at the top margin.
const FOOTER_H = 56;
const FOOTER_CLEAR = 24; // quote block to footer
const HEADER_TO_QUOTE = 210; // breathing space between the details and the quote
const HEADER_GAP = 50; // cover to details

// The opening quote mark: very large and faint, with the quote to its right.
const MARK_SIZE = 520;
const MARK_W = 270;
const MARK_H = 290;
const MARK_GAP = 14;
const MARK_OPACITY = 0.35;

/** Type size for the quote, stepping down as it gets longer so up to QUOTE_MAX characters fit. */
function quoteSizeFor(length: number): number {
  if (length <= 80) return 96;
  if (length <= 140) return 80;
  if (length <= 220) return 66;
  if (length <= 320) return 54;
  if (length <= 450) return 46;
  if (length <= 600) return 40;
  return 36;
}

/**
 * The quote story, drawn at full 1080x1920 and scaled down by the preview screen. Like the
 * review story it has its own fixed palette, so the export never depends on the device.
 */
export const QuoteStoryCanvas = forwardRef<View, Props>(function QuoteStoryCanvas(
  { quote, variant, coverColours },
  ref
) {
  const p = coverColours ? coverPalette(coverColours, variant) : variant === 'dark' ? DARK : LIGHT;
  const meta = CATEGORIES[quote.category];
  const text = quote.text.trim();

  const shape = coverShapeOf(quote);
  const coverW = shape === 'square' ? 320 : 260;
  const coverH = coverHeight(shape, coverW);

  const titleSize = quote.title.length > 34 ? 64 : quote.title.length > 20 ? 80 : 96;
  const quoteSize = quoteSizeFor(text.length);
  const where = [quote.location?.trim(), formatDateShort(quote.consumedOn)].filter(Boolean).join(' \u00B7 ');

  return (
    <View
      ref={ref}
      collapsable={false}
      style={{ width: STORY_W, height: STORY_H, backgroundColor: p.bg, overflow: 'hidden' }}
    >
      <Background colours={p} scale={3} idPrefix="quote-story" />

      <View
        style={{
          ...StyleSheet.absoluteFillObject,
          paddingTop: SAFE_TOP,
          paddingBottom: SAFE_BOTTOM + FOOTER_H + FOOTER_CLEAR,
          paddingHorizontal: SAFE_SIDE,
        }}
      >
        {/* Cover at the top left, with the details centred beside it */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: HEADER_GAP }}>
          <View
            style={{
              width: coverW,
              height: coverH,
              borderRadius: 18,
              overflow: 'hidden',
              backgroundColor: meta.fill,
              borderWidth: 2,
              borderColor: meta.border,
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
            }}
          >
            {quote.cover ? (
              <Image source={{ uri: quote.cover }} style={{ width: coverW, height: coverH }} resizeMode="cover" />
            ) : (
              <Text style={{ fontFamily: FONTS.headingBold, fontSize: coverW * 0.4, color: p.onFill }}>
                {quote.title.trim().charAt(0).toUpperCase()}
              </Text>
            )}
          </View>

          <View style={{ flex: 1 }}>
            {/* Cormorant's descenders need a line height of about 1.25; tighter clips g, j, p, q and y. */}
            <Text
              numberOfLines={3}
              style={{
                fontFamily: FONTS.headingBold,
                fontSize: titleSize,
                lineHeight: Math.round(titleSize * 1.25),
                color: p.text,
              }}
            >
              {quote.title}
            </Text>
            {quote.creator ? (
              <Text
                numberOfLines={2}
                style={{
                  fontFamily: FONTS.body,
                  fontSize: 54,
                  lineHeight: 70,
                  color: p.textMuted,
                  marginTop: 10,
                }}
              >
                {quote.creator}
              </Text>
            ) : null}
            <Text
              numberOfLines={2}
              style={{
                fontFamily: FONTS.body,
                fontSize: 42,
                lineHeight: 56,
                letterSpacing: 0.5,
                color: p.textMuted,
                marginTop: 8,
              }}
            >
              {where}
            </Text>
          </View>
        </View>

        {/* The big faint opening mark, with the quote to its right */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: MARK_GAP, marginTop: HEADER_TO_QUOTE }}>
          <View style={{ width: MARK_W, height: MARK_H }}>
            <Text
              style={{
                fontFamily: FONTS.quoteMark,
                fontSize: MARK_SIZE,
                lineHeight: Math.round(MARK_SIZE * 0.9),
                height: MARK_H,
                color: p.blobBlue,
                opacity: MARK_OPACITY,
                marginLeft: -8,
              }}
            >
              {'\u201C'}
            </Text>
          </View>
          <Text
            style={{
              flex: 1,
              marginTop: 29,
              fontFamily: FONTS.headingItalic,
              fontSize: quoteSize,
              lineHeight: Math.round(quoteSize * 1.2),
              color: p.text,
            }}
          >
            {text}
          </Text>
        </View>
      </View>

      {/* Footer: the logo and the web address, small, just above the bottom margin */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: SAFE_BOTTOM,
          height: FOOTER_H,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
        }}
      >
        <AppIcon size={FOOTER_H} />
        <Text style={{ fontFamily: FONTS.body, fontSize: 30, letterSpacing: 0.5, color: p.textMuted }}>
          {SHARE_URL}
        </Text>
      </View>
    </View>
  );
});
