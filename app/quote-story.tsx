import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Switch, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlueFill } from '../components/BlueFill';
import { Btn } from '../components/Btn';
import { QuoteStoryCanvas } from '../components/QuoteStoryCanvas';
import { useQuotes } from '../storage/QuotesContext';
import { BLUE_BORDER, ON_BLUE_TEXT, useColours } from '../theme/colours';
import type { CoverColours } from '../theme/coverPalette';
import { FONTS, RADIUS, SIZES, TOUCH } from '../theme/typography';
import type { StoryVariant } from '../types/review';
import { canExtractColours, extractCoverColours } from '../utils/coverColours';
import { canShareFiles, downloadBlob, renderStoryPng, shareBlob } from '../utils/exportStory';
import { notify } from '../utils/confirm';
import { slug } from '../utils/review';
import { STORY_W } from '../utils/storySize';

type Status = 'idle' | 'rendering' | 'ready' | 'error';

const VARIANT_LABEL: Record<StoryVariant, string> = {
  light: 'Light',
  dark: 'Dark',
};

const VARIANTS: StoryVariant[] = ['light', 'dark'];

export default function QuoteStoryScreen() {
  const c = useColours();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { quotes, loaded } = useQuotes();
  const quote = quotes.find(q => q.id === id);

  const canvasRef = useRef<View>(null);
  const [variant, setVariant] = useState<StoryVariant>('light');
  // Tint the background with colours from the cover, in whichever mode is chosen.
  const [tint, setTint] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [blob, setBlob] = useState<Blob | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [coverColours, setCoverColours] = useState<CoverColours | null>(null);

  const exportSupported = Platform.OS === 'web';
  const previewW = Math.min(width - 56, 340);
  const scale = previewW / STORY_W;

  // Tinting needs the cover's colours before it can be drawn.
  useEffect(() => {
    if (!tint || !quote?.cover) return;
    let cancelled = false;
    setCoverColours(null);
    extractCoverColours(quote.cover).then(colours => {
      if (!cancelled) setCoverColours(colours);
    });
    return () => {
      cancelled = true;
    };
  }, [tint, quote?.cover]);

  // Render the PNG ahead of time. navigator.share only works straight from a tap, so the image
  // has to exist already when the person presses Share.
  useEffect(() => {
    if (!quote || !exportSupported) return;
    if (tint && quote.cover && !coverColours) {
      setStatus('rendering');
      setBlob(null);
      return;
    }
    let cancelled = false;
    setStatus('rendering');
    setBlob(null);
    setNote(null);
    const timer = setTimeout(async () => {
      try {
        const png = await renderStoryPng(canvasRef.current);
        if (!cancelled) {
          setBlob(png);
          setStatus('ready');
        }
      } catch {
        if (!cancelled) setStatus('error');
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [quote, variant, tint, coverColours, exportSupported]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/quotes'));

  if (!loaded) return null;

  if (!quote) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 }}>
        <Text style={{ fontFamily: FONTS.headingItalic, fontSize: SIZES.display, color: c.text }}>
          Quote not found
        </Text>
        <Btn label="Back to quotes" onPress={goBack} />
      </View>
    );
  }

  const filename = `quote-story-${slug(quote.title)}.png`;
  const canTint = !!quote.cover && canExtractColours;

  const savedNote = 'Image saved. Open Instagram and add it to your story from your photos.';

  const chip = (key: string, label: string, selected: boolean, onPress: () => void, a11y: string) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={a11y}
      hitSlop={{ top: 4, bottom: 4 }}
      style={{
        minHeight: TOUCH.pill,
        paddingHorizontal: 18,
        justifyContent: 'center',
        borderRadius: RADIUS.pill,
        borderWidth: 1,
        borderColor: selected ? BLUE_BORDER : c.glassBorder,
        backgroundColor: c.glass,
        overflow: 'hidden',
      }}
    >
      {selected ? <BlueFill /> : null}
      <Text
        style={[
          { fontFamily: FONTS.bodyBold, fontSize: SIZES.label, color: c.text },
          selected ? ON_BLUE_TEXT : null,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  const onShare = async () => {
    if (!blob) return;
    try {
      const result = await shareBlob(blob, filename);
      if (result === 'downloaded') setNote(savedNote);
    } catch {
      notify('Could not share the image.');
    }
  };

  const onSave = () => {
    if (!blob) return;
    try {
      downloadBlob(blob, filename);
      setNote(savedNote);
    } catch {
      notify('Could not save the image.');
    }
  };

  const shareAvailable = exportSupported && canShareFiles();
  const busy = status === 'rendering';

  return (
    <ScrollView
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingBottom: insets.bottom + 32,
        paddingHorizontal: 28,
        alignItems: 'center',
        gap: 20,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={{ width: TOUCH.min, height: TOUCH.min, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="chevron-back" size={26} color={c.text} />
        </Pressable>
        <Text style={{ fontFamily: FONTS.headingItalic, fontSize: SIZES.screenTitle, color: c.text }}>
          Quote story
        </Text>
      </View>

      {/* The canvas is always 1080x1920; this wrapper scales it down for the screen. */}
      <View
        style={{
          width: previewW,
          height: previewW * (16 / 9),
          borderRadius: RADIUS.lg,
          overflow: 'hidden',
          boxShadow: `0 10px 30px ${c.glassShadowMd}`,
        }}
      >
        <View style={{ transform: [{ scale }], transformOrigin: 'top left' }}>
          <QuoteStoryCanvas
            ref={canvasRef}
            quote={quote}
            variant={variant}
            coverColours={tint ? coverColours : null}
          />
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {VARIANTS.map(v => chip(v, VARIANT_LABEL[v], v === variant, () => setVariant(v), `${VARIANT_LABEL[v]} style`))}
      </View>

      {canTint ? (
        <View
          style={{
            alignSelf: 'stretch',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FONTS.bodyBold, fontSize: SIZES.bodySmall, color: c.text }}>Cover colours</Text>
            <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.label, color: c.textMuted }}>
              Tint the background with colours from the cover
            </Text>
          </View>
          <Switch
            value={tint}
            onValueChange={setTint}
            trackColor={{ false: c.track, true: c.primary }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={c.track}
            accessibilityLabel="Cover colours"
          />
        </View>
      ) : null}

      {exportSupported ? (
        <View style={{ alignSelf: 'stretch', gap: 10 }}>
          {shareAvailable ? (
            <Btn
              label={busy ? 'Preparing image…' : 'Share story'}
              icon="share-outline"
              onPress={onShare}
              disabled={!blob}
            />
          ) : null}
          <Btn
            label={busy ? 'Preparing image…' : 'Save image'}
            icon="download-outline"
            variant={shareAvailable ? 'ghost' : 'primary'}
            onPress={onSave}
            disabled={!blob}
          />
          {status === 'error' ? (
            <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.bodySmall, color: c.danger, textAlign: 'center' }}>
              Could not draw the image. Try again, or switch the style.
            </Text>
          ) : null}
          {note ? (
            <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.bodySmall, color: c.textMuted, textAlign: 'center' }}>
              {note}
            </Text>
          ) : null}
        </View>
      ) : (
        <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.bodySmall, color: c.textMuted, textAlign: 'center' }}>
          Exporting the image works in the web app for now.
        </Text>
      )}
    </ScrollView>
  );
}
