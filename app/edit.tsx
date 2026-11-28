import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn } from '../components/Btn';
import { CategoryChips } from '../components/CategoryChips';
import { DateField } from '../components/DateField';
import { PercentSlider } from '../components/PercentSlider';
import { ShapeChips } from '../components/ShapeChips';
import { StarRating } from '../components/StarRating';
import { useReviews } from '../storage/ReviewsContext';
import { CATEGORIES, useColours } from '../theme/colours';
import { MODAL_SHEET, modalHandle } from '../theme/modal';
import { FONTS, RADIUS, SIZES, TOUCH } from '../theme/typography';
import type { Category, CoverShape, Review } from '../types/review';
import { confirmAsync, notify } from '../utils/confirm';
import { pickCover } from '../utils/pickCover';
import { ratingInfo } from '../utils/rating';
import { COMMENT_MAX, defaultCoverShape, newId, todayISO } from '../utils/review';

// Wait for storage before building the form, so an edit opens with the saved values.
export default function EditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { reviews, loaded } = useReviews();
  if (!loaded) return null;
  return <EditForm existing={id ? reviews.find(r => r.id === id) : undefined} />;
}

function EditForm({ existing }: { existing?: Review }) {
  const c = useColours();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { save, remove } = useReviews();

  const [category, setCategory] = useState<Category>(existing?.category ?? 'film');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [creator, setCreator] = useState(existing?.creator ?? '');
  const [cover, setCover] = useState<string | undefined>(existing?.cover);
  // null means automatic: square for music, portrait for everything else.
  const [coverShape, setCoverShape] = useState<CoverShape | null>(existing?.coverShape ?? null);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [abandoned, setAbandoned] = useState(existing?.abandoned ?? false);
  const [progress, setProgress] = useState(existing?.progress ?? 50);
  const [consumedOn, setConsumedOn] = useState(existing?.consumedOn ?? todayISO());
  const [comment, setComment] = useState(existing?.comment ?? '');
  const [busy, setBusy] = useState(false);

  const meta = CATEGORIES[category];
  const shape = coverShape ?? defaultCoverShape(category);
  const thumb = shape === 'square' ? { w: 80, h: 80 } : { w: 64, h: 96 };
  const info = ratingInfo(rating, category);
  const canSave = title.trim().length > 0 && rating >= 1 && !busy;

  const label = {
    fontFamily: FONTS.bodyBold,
    fontSize: SIZES.label,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
    color: c.text,
    marginTop: 18,
    marginBottom: 8,
  };

  const input = {
    minHeight: TOUCH.min,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: c.glassBorder,
    backgroundColor: c.inputBg,
    fontFamily: FONTS.body,
    fontSize: SIZES.body,
    color: c.text,
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const chooseCover = async () => {
    try {
      const uri = await pickCover(shape);
      if (uri) setCover(uri);
    } catch {
      notify('Could not load that image.');
    }
  };

  const onSave = async () => {
    if (!canSave) return;
    setBusy(true);
    const now = new Date().toISOString();
    const review: Review = {
      id: existing?.id ?? newId(),
      category,
      title: title.trim(),
      creator: creator.trim() || undefined,
      cover,
      coverShape: coverShape ?? undefined,
      rating,
      abandoned: abandoned || undefined,
      progress: abandoned ? progress : undefined,
      comment: comment.trim() || undefined,
      consumedOn,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const ok = await save(review);
    setBusy(false);
    if (ok) close();
    else notify('Could not save. Browser storage may be full; try a smaller cover image.');
  };

  const onDelete = async () => {
    if (!existing) return;
    const yes = await confirmAsync('Delete review', `Delete "${existing.title}"? This cannot be undone.`);
    if (!yes) return;
    const ok = await remove(existing.id);
    if (ok) close();
    else notify('Could not delete this review.');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.overlay, { backgroundColor: c.backdrop }]}>
        <Pressable style={styles.dismiss} onPress={close} accessibilityLabel="Close" />

        <BlurView
          intensity={60}
          tint={c.isDark ? 'dark' : 'light'}
          style={[
            MODAL_SHEET,
            { backgroundColor: c.sheet, borderTopColor: c.glassBorder, paddingBottom: insets.bottom + 20 },
          ]}
        >
          <View style={modalHandle(c)} />
          <Text style={{ fontFamily: FONTS.headingItalic, fontSize: SIZES.screenTitle, color: c.text }}>
            {existing ? 'Edit review' : 'New review'}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={label}>Type</Text>
            <CategoryChips
              value={category}
              onChange={v => {
                if (v !== 'all') setCategory(v);
              }}
            />

            <Text style={label}>Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Title"
              placeholderTextColor={c.textDim}
              selectionColor={c.primary}
              style={input}
              returnKeyType="next"
            />

            <Text style={label}>{meta.creatorLabel}</Text>
            <TextInput
              value={creator}
              onChangeText={setCreator}
              placeholder={`${meta.creatorLabel} (optional)`}
              placeholderTextColor={c.textDim}
              selectionColor={c.primary}
              style={input}
            />

            <Text style={label}>Cover</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Pressable onPress={chooseCover} accessibilityRole="button" accessibilityLabel="Choose cover image">
                {cover ? (
                  <Image
                    source={{ uri: cover }}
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
                      {title.trim().charAt(0).toUpperCase() || '+'}
                    </Text>
                  </View>
                )}
              </Pressable>
              <View style={{ gap: 8, alignItems: 'flex-start' }}>
                <Btn
                  label={cover ? 'Change cover' : 'Choose cover'}
                  icon="image-outline"
                  variant="ghost"
                  small
                  onPress={chooseCover}
                />
                {cover ? <Btn label="Remove" variant="danger" small onPress={() => setCover(undefined)} /> : null}
                <ShapeChips value={shape} onChange={setCoverShape} />
              </View>
            </View>

            <Text style={label}>Rating</Text>
            <View style={{ alignSelf: 'flex-start' }}>
              <StarRating value={rating} onChange={setRating} size={42} />
            </View>
            <Text style={{ marginTop: 8, fontFamily: FONTS.body, fontSize: SIZES.bodySmall, color: c.textMuted }}>
              {info ? (
                <>
                  <Text style={{ fontFamily: FONTS.bodyBold, color: c.text }}>{info.name}</Text>
                  {info.note ? ` · ${info.note}` : ''}
                </>
              ) : (
                'Tap or drag across the stars'
              )}
            </Text>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 18,
              }}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text
                  style={{
                    fontFamily: FONTS.bodyBold,
                    fontSize: SIZES.label,
                    letterSpacing: 0.8,
                    textTransform: 'uppercase',
                    color: c.text,
                  }}
                >
                  Abandoned
                </Text>
                <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.bodySmall, color: c.textMuted }}>
                  Stopped before the end
                </Text>
              </View>
              <Switch
                value={abandoned}
                onValueChange={setAbandoned}
                trackColor={{ false: c.track, true: c.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={c.track}
                accessibilityLabel="Abandoned"
              />
            </View>

            {abandoned ? (
              <>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <Text style={label}>How far did you get?</Text>
                  <Text style={{ fontFamily: FONTS.bodyBold, fontSize: SIZES.body, color: c.text }}>{progress}%</Text>
                </View>
                <PercentSlider value={progress} onChange={setProgress} />
              </>
            ) : null}

            <Text style={label}>{abandoned ? 'Abandoned' : meta.verb} on</Text>
            <DateField value={consumedOn} onChange={setConsumedOn} />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={label}>
                Comment or quote{'  '}
                <Text style={{ fontFamily: FONTS.body, textTransform: 'none', letterSpacing: 0, color: c.textMuted }}>
                  optional
                </Text>
              </Text>
              <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.labelSmall, color: c.textMuted }}>
                {comment.length}/{COMMENT_MAX}
              </Text>
            </View>
            <TextInput
              value={comment}
              onChangeText={setComment}
              maxLength={COMMENT_MAX}
              multiline
              placeholder="A line you liked, or what you thought…"
              placeholderTextColor={c.textDim}
              selectionColor={c.primary}
              style={[input, { minHeight: 96, textAlignVertical: 'top', fontFamily: FONTS.headingItalic, fontSize: SIZES.sectionTitle }]}
            />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
              <Btn label="Cancel" variant="ghost" onPress={close} />
              <Btn
                label={existing ? 'Save changes' : 'Save review'}
                onPress={onSave}
                disabled={!canSave}
                style={{ flex: 1 }}
              />
            </View>
            {existing ? (
              <View style={{ alignItems: 'center', marginTop: 8 }}>
                <Btn label="Delete review" icon="trash-outline" variant="danger" onPress={onDelete} />
              </View>
            ) : null}
          </ScrollView>
        </BlurView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  dismiss: { flex: 1 },
});
