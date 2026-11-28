import { forwardRef } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { Review, StoryVariant } from '../types/review';
import { CATEGORIES, DARK, LIGHT } from '../theme/colours';
import { coverPalette, DEFAULT_COVER_COLOURS, type CoverColours } from '../theme/coverPalette';
import { FONTS } from '../theme/typography';
import { formatDate } from '../utils/review';
import { STORY_H, STORY_W } from '../utils/storySize';
import { AppIcon } from './AppIcon';
import { Background } from './Background';
import { StarRating } from './StarRating';

interface Props {
  review: Review;
  variant: StoryVariant;
  /** Colours read from the cover, used by the 'cover' style. */
  coverColours?: CoverColours | null;
}

/** Printed at the foot of every story. */
export const SHARE_URL = 'reviewstories.lfranca.uk';

// Layout, in px on the 1080x1920 canvas. Instagram's reply bar covers roughly the bottom 280px,
// so the footer sits just above it and the content block is centred in the space above the footer.
// The content starts a little higher than Instagram's usual top margin; it is centred, so the
// first thing near the top is the small category pill.
const CONTENT_TOP = 150;
const REPLY_BAR = 280;
const FOOTER_H = 56;
const FOOTER_GAP = 8; // footer to reply bar
const FOOTER_CLEAR = 20; // content to footer

/**
 * The image that becomes the story. Always drawn at full size; the preview screen scales it
 * down with a transform. It uses its own fixed palette so the export never depends on the
 * device's light or dark setting.
 */
export const StoryCanvas = forwardRef<View, Props>(function StoryCanvas(
  { review, variant, coverColours },
  ref
) {
  const p =
    variant === 'cover'
      ? coverPalette(coverColours ?? DEFAULT_COVER_COLOURS)
      : variant === 'dark'
        ? DARK
        : LIGHT;
  const meta = CATEGORIES[review.category];
  const quote = review.comment?.trim();

  const coverW = quote ? 320 : 540;
  const coverH = Math.round(coverW * 1.5);
  const titleSize = review.title.length > 34 ? 56 : 66;
  const quoteSize = !quote ? 0 : quote.length <= 90 ? 56 : quote.length <= 180 ? 48 : 42;

  return (
    <View
      ref={ref}
      collapsable={false}
      style={{ width: STORY_W, height: STORY_H, backgroundColor: p.bg, overflow: 'hidden' }}
    >
      <Background colours={p} scale={3} idPrefix="story" />

      <View
        style={{
          ...StyleSheet.absoluteFillObject,
          paddingTop: CONTENT_TOP,
          paddingBottom: REPLY_BAR + FOOTER_GAP + FOOTER_H + FOOTER_CLEAR,
          paddingHorizontal: 90,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 26,
        }}
      >
        <View
          style={{
            backgroundColor: meta.fill,
            paddingHorizontal: 36,
            paddingVertical: 12,
            borderRadius: 99,
            borderWidth: 2,
            borderColor: meta.border,
          }}
        >
          <Text
            style={{
              fontFamily: FONTS.bodyBold,
              fontSize: 30,
              letterSpacing: 6,
              textTransform: 'uppercase',
              color: p.onFill,
            }}
          >
            {meta.label}
          </Text>
        </View>

        <View
          style={{
            width: coverW,
            height: coverH,
            borderRadius: 36,
            overflow: 'hidden',
            backgroundColor: meta.fill,
            borderWidth: 2,
            borderColor: meta.border,
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 30px 80px rgba(0,0,0,0.25)',
          }}
        >
          {review.cover ? (
            <Image
              source={{ uri: review.cover }}
              style={{ width: coverW, height: coverH }}
              resizeMode="cover"
            />
          ) : (
            <Text style={{ fontFamily: FONTS.headingBold, fontSize: coverW * 0.4, color: p.onFill }}>
              {review.title.trim().charAt(0).toUpperCase()}
            </Text>
          )}
        </View>

        <Text
          numberOfLines={2}
          style={{
            fontFamily: FONTS.headingBold,
            fontSize: titleSize,
            lineHeight: Math.round(titleSize * 1.1),
            color: p.text,
            textAlign: 'center',
          }}
        >
          {review.title}
        </Text>

        {review.creator ? (
          <Text
            numberOfLines={1}
            style={{ fontFamily: FONTS.body, fontSize: 40, color: p.textMuted, textAlign: 'center' }}
          >
            {review.creator}
          </Text>
        ) : null}

        <StarRating value={review.rating} size={quote ? 84 : 96} colours={p} />

        <Text
          style={{
            fontFamily: FONTS.body,
            fontSize: 34,
            letterSpacing: 1,
            color: p.textMuted,
            textAlign: 'center',
          }}
        >
          {review.abandoned
            ? `Abandoned${typeof review.progress === 'number' ? ` at ${review.progress}%` : ''} on ${formatDate(review.consumedOn)}`
            : `${meta.verb} on ${formatDate(review.consumedOn)}`}
        </Text>

        {quote ? (
          <Text
            numberOfLines={7}
            style={{
              fontFamily: FONTS.headingItalic,
              fontSize: quoteSize,
              lineHeight: Math.round(quoteSize * 1.2),
              color: p.text,
              textAlign: 'center',
              maxWidth: 860,
            }}
          >
            {`\u201C${quote}\u201D`}
          </Text>
        ) : null}
      </View>

      {/* Footer: the logo and the web address, small, just above the reply bar */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: REPLY_BAR + FOOTER_GAP,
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
