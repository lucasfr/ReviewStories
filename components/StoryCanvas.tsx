import { forwardRef } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { Review, StoryVariant } from '../types/review';
import { CATEGORIES, DARK, LIGHT, type CategoryMeta, type Palette } from '../theme/colours';
import { coverPalette, type CoverColours } from '../theme/coverPalette';
import { FONTS } from '../theme/typography';
import { ratingInfo } from '../utils/rating';
import { coverHeight, coverShapeOf, formatDate } from '../utils/review';
import { STORY_H, STORY_W } from '../utils/storySize';
import { AppIcon } from './AppIcon';
import { Background } from './Background';
import { StarRating } from './StarRating';

interface Props {
  review: Review;
  variant: StoryVariant;
  /** When set, the background is tinted with these colours, in the light or dark mode. */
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

function Pill({ meta, p }: { meta: CategoryMeta; p: Palette }) {
  return (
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
  );
}

function CoverArt({
  review,
  meta,
  p,
  w,
  h,
}: {
  review: Review;
  meta: CategoryMeta;
  p: Palette;
  w: number;
  h: number;
}) {
  return (
    <View
      style={{
        width: w,
        height: h,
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
        <Image source={{ uri: review.cover }} style={{ width: w, height: h }} resizeMode="cover" />
      ) : (
        <Text style={{ fontFamily: FONTS.headingBold, fontSize: w * 0.4, color: p.onFill }}>
          {review.title.trim().charAt(0).toUpperCase()}
        </Text>
      )}
    </View>
  );
}

function dateLine(review: Review, verb: string): string {
  const when = formatDate(review.consumedOn);
  if (!review.abandoned) return `${verb} on ${when}`;
  const at = typeof review.progress === 'number' ? ` at ${review.progress}%` : '';
  return `Abandoned${at} on ${when}`;
}

/**
 * The image that becomes the story. Always drawn at full size; the preview screen scales it
 * down with a transform. It uses its own fixed palette so the export never depends on the
 * device's light or dark setting.
 */
export const StoryCanvas = forwardRef<View, Props>(function StoryCanvas(
  { review, variant, coverColours },
  ref
) {
  const p = coverColours ? coverPalette(coverColours, variant) : variant === 'dark' ? DARK : LIGHT;
  const meta = CATEGORIES[review.category];
  const quote = review.comment?.trim();

  // The level's name goes under the stars. An abandoned one-star entry skips it, because the
  // date line already says "Abandoned".
  const info = review.abandoned && review.rating === 1 ? null : ratingInfo(review.rating, review.category);
  // A square cover is shorter than a portrait one of the same width, so it can be wider.
  const shape = coverShapeOf(review);
  const coverW = shape === 'square' ? (quote ? 440 : 680) : quote ? 320 : 540;
  const coverH = coverHeight(shape, coverW);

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
        <Pill meta={meta} p={p} />
        <CoverArt review={review} meta={meta} p={p} w={coverW} h={coverH} />

        {/* Cormorant's descenders need a line height of about 1.25; tighter clips the tails of g, j, p, q and y. */}
        <Text
          numberOfLines={2}
          style={{
            fontFamily: FONTS.headingBold,
            fontSize: titleSize,
            lineHeight: Math.round(titleSize * 1.25),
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

        <View style={{ alignItems: 'center' }}>
          <StarRating value={review.rating} size={quote ? 84 : 96} colours={p} />
          {info ? (
            <Text
              style={{
                fontFamily: FONTS.bodyBold,
                fontSize: 34,
                letterSpacing: 0.5,
                color: p.text,
                textAlign: 'center',
                marginTop: -4,
              }}
            >
              {info.name}
            </Text>
          ) : null}
        </View>

        <Text
          style={{
            fontFamily: FONTS.body,
            fontSize: 34,
            letterSpacing: 1,
            color: p.textMuted,
            textAlign: 'center',
          }}
        >
          {dateLine(review, meta.verb)}
        </Text>

        {quote ? (
          <Text
            numberOfLines={7}
            style={{
              fontFamily: FONTS.headingItalic,
              fontSize: quoteSize,
              lineHeight: Math.round(quoteSize * 1.25),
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
