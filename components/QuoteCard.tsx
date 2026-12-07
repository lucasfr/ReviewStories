import { Image, Pressable, Text, View } from 'react-native';
import type { Quote } from '../types/quote';
import { CATEGORIES, categoryText, useColours } from '../theme/colours';
import { FONTS, RADIUS, SIZES } from '../theme/typography';
import { coverShapeOf, formatDateShort } from '../utils/review';
import { Btn } from './Btn';
import { GlassCard } from './GlassCard';

interface Props {
  quote: Quote;
  onEdit: () => void;
  onStory: () => void;
}

export function QuoteCard({ quote, onEdit, onStory }: Props) {
  const c = useColours();
  const meta = CATEGORIES[quote.category];
  const thumb = coverShapeOf(quote) === 'square' ? { w: 72, h: 72 } : { w: 64, h: 96 };
  const source = [quote.title, quote.creator].filter(Boolean).join(' \u00B7 ');
  const where = [quote.location, formatDateShort(quote.consumedOn)].filter(Boolean).join(' \u00B7 ');

  return (
    <GlassCard>
      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel={`Edit quote from ${quote.title}`}
        style={{ flexDirection: 'row', gap: 14, padding: 14 }}
      >
        {quote.cover ? (
          <Image
            source={{ uri: quote.cover }}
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
              {quote.title.trim().charAt(0).toUpperCase()}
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
              color: categoryText(quote.category, c),
            }}
          >
            {meta.label}
          </Text>
          <Text
            numberOfLines={4}
            style={{ fontFamily: FONTS.headingItalic, fontSize: SIZES.sectionTitle, lineHeight: 26, color: c.text }}
          >
            {quote.text}
          </Text>
          <Text numberOfLines={1} style={{ fontFamily: FONTS.bodyBold, fontSize: SIZES.bodySmall, color: c.textMuted }}>
            {source}
          </Text>
          <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.labelSmall, color: c.textMuted }}>{where}</Text>
        </View>
      </Pressable>

      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingBottom: 14 }}>
        <Btn label="Edit" icon="create-outline" variant="ghost" small onPress={onEdit} />
        <Btn label="Make story" icon="share-outline" small onPress={onStory} />
      </View>
    </GlassCard>
  );
}
