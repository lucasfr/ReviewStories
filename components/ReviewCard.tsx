import { Image, Pressable, Text, View } from 'react-native';
import type { Review } from '../types/review';
import { CATEGORIES, categoryText, useColours } from '../theme/colours';
import { FONTS, RADIUS, SIZES } from '../theme/typography';
import { coverShapeOf, formatDateShort } from '../utils/review';
import { Btn } from './Btn';
import { GlassCard } from './GlassCard';
import { StarRating } from './StarRating';

interface Props {
  review: Review;
  onEdit: () => void;
  onStory: () => void;
}

export function ReviewCard({ review, onEdit, onStory }: Props) {
  const c = useColours();
  const meta = CATEGORIES[review.category];
  const thumb = coverShapeOf(review) === 'square' ? { w: 72, h: 72 } : { w: 64, h: 96 };

  return (
    <GlassCard>
      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${review.title}`}
        style={{ flexDirection: 'row', gap: 14, padding: 14 }}
      >
        {review.cover ? (
          <Image
            source={{ uri: review.cover }}
            style={{ width: thumb.w, height: thumb.h, borderRadius: RADIUS.sm }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{
              width: thumb.w,
              height: thumb.h,
              borderRadius: RADIUS.sm,
              backgroundColor: meta.fill,
              borderWidth: 1,
              borderColor: meta.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontFamily: FONTS.headingBold, fontSize: 34, color: c.onFill }}>
              {review.title.trim().charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        <View style={{ flex: 1, gap: 4 }}>
          <Text
            style={{
              fontFamily: FONTS.bodyBold,
              fontSize: SIZES.labelSmall,
              letterSpacing: 1.2,
              textTransform: 'uppercase',
              color: categoryText(review.category, c),
            }}
          >
            {meta.label}
          </Text>
          <Text
            numberOfLines={2}
            style={{ fontFamily: FONTS.headingBold, fontSize: SIZES.sectionTitle, lineHeight: 26, color: c.text }}
          >
            {review.title}
          </Text>
          {review.creator ? (
            <Text numberOfLines={1} style={{ fontFamily: FONTS.body, fontSize: SIZES.bodySmall, color: c.textMuted }}>
              {review.creator}
            </Text>
          ) : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 4, marginTop: 2 }}>
            <StarRating value={review.rating} size={16} />
            <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.labelSmall, color: c.textMuted }}>
              {formatDateShort(review.consumedOn)}
            </Text>
            {review.abandoned ? (
              <View
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: RADIUS.pill,
                  backgroundColor: 'rgba(254,158,199,0.22)',
                  borderWidth: 1,
                  borderColor: CATEGORIES.tv.border,
                }}
              >
                <Text style={{ fontFamily: FONTS.bodyBold, fontSize: SIZES.tiny, color: c.danger }}>
                  {typeof review.progress === 'number' ? `Abandoned · ${review.progress}%` : 'Abandoned'}
                </Text>
              </View>
            ) : null}
          </View>
          {review.comment ? (
            <Text
              numberOfLines={2}
              style={{
                fontFamily: FONTS.headingItalic,
                fontSize: SIZES.cardTitle,
                lineHeight: 22,
                color: c.textMuted,
                marginTop: 4,
              }}
            >
              {review.comment}
            </Text>
          ) : null}
        </View>
      </Pressable>

      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingBottom: 14 }}>
        <Btn label="Edit" icon="create-outline" variant="ghost" small onPress={onEdit} />
        <Btn label="Make story" icon="share-outline" small onPress={onStory} />
      </View>
    </GlassCard>
  );
}
