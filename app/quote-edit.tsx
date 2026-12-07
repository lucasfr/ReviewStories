import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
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
import { ShapeChips } from '../components/ShapeChips';
import { useQuotes } from '../storage/QuotesContext';
import { CATEGORIES, useColours } from '../theme/colours';
import { MODAL_SHEET, modalHandle } from '../theme/modal';
import { FONTS, RADIUS, SIZES, TOUCH } from '../theme/typography';
import type { Quote } from '../types/quote';
import type { Category, CoverShape } from '../types/review';
import { confirmAsync, notify } from '../utils/confirm';
import { pickCover } from '../utils/pickCover';
import { LOCATION_HINT, QUOTE_MAX } from '../utils/quote';
import { defaultCoverShape, newId, todayISO } from '../utils/review';

// Wait for storage before building the form, so an edit opens with the saved values.
export default function QuoteEditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { quotes, loaded } = useQuotes();
  if (!loaded) return null;
  return <QuoteForm existing={id ? quotes.find(q => q.id === id) : undefined} />;
}

function QuoteForm({ existing }: { existing?: Quote }) {
  const c = useColours();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { save, remove } = useQuotes();

  const [category, setCategory] = useState<Category>(existing?.category ?? 'book');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [creator, setCreator] = useState(existing?.creator ?? '');
  const [cover, setCover] = useState<string | undefined>(existing?.cover);
  // null means automatic: square for music, portrait for everything else.
  const [coverShape, setCoverShape] = useState<CoverShape | null>(existing?.coverShape ?? null);
  const [text, setText] = useState(existing?.text ?? '');
  const [location, setLocation] = useState(existing?.location ?? '');
  const [consumedOn, setConsumedOn] = useState(existing?.consumedOn ?? todayISO());
  const [busy, setBusy] = useState(false);

  const meta = CATEGORIES[category];
  const hint = LOCATION_HINT[category];
  const shape = coverShape ?? defaultCoverShape(category);
  const thumb = shape === 'square' ? { w: 80, h: 80 } : { w: 64, h: 96 };
  const canSave = title.trim().length > 0 && text.trim().length > 0 && !busy;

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

  const close = () => (router.canGoBack() ? router.back() : router.replace('/quotes'));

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
    const quote: Quote = {
      id: existing?.id ?? newId(),
      category,
      title: title.trim(),
      creator: creator.trim() || undefined,
      cover,
      coverShape: coverShape ?? undefined,
      text: text.trim(),
      location: location.trim() || undefined,
      consumedOn,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const ok = await save(quote);
    setBusy(false);
    if (ok) close();
    else notify('Could not save. Browser storage may be full; try a smaller cover image.');
  };

  const onDelete = async () => {
    if (!existing) return;
    const yes = await confirmAsync('Delete quote', `Delete this quote from "${existing.title}"? This cannot be undone.`);
    if (!yes) return;
    const ok = await remove(existing.id);
    if (ok) close();
    else notify('Could not delete this quote.');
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
            {existing ? 'Edit quote' : 'New quote'}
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

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={label}>Quote</Text>
              <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.labelSmall, color: c.textMuted }}>
                {text.length}/{QUOTE_MAX}
              </Text>
            </View>
            <TextInput
              value={text}
              onChangeText={setText}
              maxLength={QUOTE_MAX}
              multiline
              placeholder="The line you want to keep…"
              placeholderTextColor={c.textDim}
              selectionColor={c.primary}
              style={[
                input,
                { minHeight: 140, textAlignVertical: 'top', fontFamily: FONTS.headingItalic, fontSize: SIZES.sectionTitle },
              ]}
            />

            <Text style={label}>
              {hint.label}{'  '}
              <Text style={{ fontFamily: FONTS.body, textTransform: 'none', letterSpacing: 0, color: c.textMuted }}>
                optional
              </Text>
            </Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder={hint.placeholder}
              placeholderTextColor={c.textDim}
              selectionColor={c.primary}
              style={input}
            />

            <Text style={label}>Date</Text>
            <DateField value={consumedOn} onChange={setConsumedOn} />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
              <Btn label="Cancel" variant="ghost" onPress={close} />
              <Btn
                label={existing ? 'Save changes' : 'Save quote'}
                onPress={onSave}
                disabled={!canSave}
                style={{ flex: 1 }}
              />
            </View>
            {existing ? (
              <View style={{ alignItems: 'center', marginTop: 8 }}>
                <Btn label="Delete quote" icon="trash-outline" variant="danger" onPress={onDelete} />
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
