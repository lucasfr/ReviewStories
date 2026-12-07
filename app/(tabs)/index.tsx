import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlueFill } from '../../components/BlueFill';
import { Btn } from '../../components/Btn';
import { CategoryChips } from '../../components/CategoryChips';
import { GlassCard } from '../../components/GlassCard';
import { ReviewCard } from '../../components/ReviewCard';
import { useReviews } from '../../storage/ReviewsContext';
import { BLUE_BORDER, useColours } from '../../theme/colours';
import { FONTS, SIZES, TOUCH } from '../../theme/typography';
import type { Category } from '../../types/review';

export default function HistoryScreen() {
  const c = useColours();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { reviews, loaded } = useReviews();
  const [filter, setFilter] = useState<Category | 'all'>('all');
  // Both tabs stay mounted, and on web the one you left can still show through the transparent
  // scene. Draw nothing while this tab is not the focused one (state is kept).
  const focused = useIsFocused();

  const shown = useMemo(
    () => (filter === 'all' ? reviews : reviews.filter(r => r.category === filter)),
    [reviews, filter]
  );

  const openEdit = (id?: string) => router.push({ pathname: '/edit', params: id ? { id } : {} });
  const openStory = (id: string) => router.push({ pathname: '/story', params: { id } });

  const header = (
    <View style={{ paddingTop: insets.top + 16, paddingBottom: 16, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ fontFamily: FONTS.headingBold, fontSize: SIZES.hero, color: c.text }}>
            Review <Text style={{ fontFamily: FONTS.headingItalic }}>Stories</Text>
          </Text>
          <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.bodySmall, color: c.textMuted }}>
            {loaded ? `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'} logged` : ' '}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/about')}
          accessibilityRole="button"
          accessibilityLabel="About Review Stories"
          style={{ width: TOUCH.min, height: TOUCH.min, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="information-circle-outline" size={28} color={c.textMuted} />
        </Pressable>
      </View>
      <CategoryChips value={filter} onChange={setFilter} allowAll />
    </View>
  );

  const empty = loaded ? (
    <GlassCard style={{ marginTop: 8 }}>
      <View style={{ padding: 24, alignItems: 'center', gap: 12 }}>
        <Text style={{ fontFamily: FONTS.headingItalic, fontSize: SIZES.display, color: c.text }}>
          {reviews.length === 0 ? 'Nothing logged yet' : 'Nothing here'}
        </Text>
        <Text
          style={{
            fontFamily: FONTS.body,
            fontSize: SIZES.bodySmall,
            color: c.textMuted,
            textAlign: 'center',
          }}
        >
          {reviews.length === 0
            ? 'Add a book, show, film or album, then turn it into a story.'
            : 'No reviews in this category yet.'}
        </Text>
        <Btn label="Add a review" icon="add" onPress={() => openEdit()} />
      </View>
    </GlassCard>
  ) : null;

  if (!focused) return null;

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={shown}
        keyExtractor={r => r.id}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        renderItem={({ item }) => (
          <ReviewCard review={item} onEdit={() => openEdit(item.id)} onStory={() => openStory(item.id)} />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      />

      <Pressable
        onPress={() => openEdit()}
        accessibilityRole="button"
        accessibilityLabel="Add a review"
        style={({ pressed }) => [
          styles.fab,
          {
            bottom: 24,
            opacity: pressed ? 0.85 : 1,
            boxShadow: `0 8px 20px ${c.glassShadowMd}`,
          },
        ]}
      >
        <BlueFill />
        <Ionicons name="add" size={30} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    width: TOUCH.min + 16,
    height: TOUCH.min + 16,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: BLUE_BORDER,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
