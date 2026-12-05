import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { BlueFill } from '../components/BlueFill';
import { GlassCard } from '../components/GlassCard';
import { BLUE_BORDER, ON_BLUE_TEXT, useColours } from '../theme/colours';
import { FONTS, SIZES, TOUCH } from '../theme/typography';
import pkg from '../package.json';

const HOME = 'https://lfranca.uk';

const STEPS: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; body: string }[] = [
  {
    icon: 'add-circle-outline',
    title: 'Log it',
    body: 'Add a book, comic, TV show, film, game or album. Give it one to five stars and the date you finished it, or mark it abandoned and how far you got. Add a comment or quote if you like.',
  },
  {
    icon: 'albums-outline',
    title: 'Keep a history',
    body: 'Everything you log sits in a list on the home screen, filterable by type and open to editing at any time.',
  },
  {
    icon: 'share-outline',
    title: 'Make a story',
    body: 'Turn any entry into a 1080 by 1920 image in a light or dark style, optionally tinted with the colours of the cover, then share it or save it for Instagram.',
  },
  {
    icon: 'lock-closed-outline',
    title: 'Private by default',
    body: 'There is no account and no tracking. Your reviews are stored on this device only.',
  },
];

export default function AboutScreen() {
  const c = useColours();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const cardLabel = {
    fontFamily: FONTS.bodyBold,
    fontSize: SIZES.tiny,
    letterSpacing: 0.9,
    textTransform: 'uppercase' as const,
    color: c.textMuted,
    marginBottom: 12,
  };

  return (
    <ScrollView
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingBottom: insets.bottom + 40,
        paddingHorizontal: 16,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={{ width: TOUCH.min, height: TOUCH.min, alignItems: 'center', justifyContent: 'center' }}
      >
        <Ionicons name="chevron-back" size={26} color={c.text} />
      </Pressable>

      {/* Hero */}
      <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 28, gap: 4 }}>
        <View style={{ borderRadius: 22, boxShadow: `0 8px 24px ${c.glassShadowMd}` }}>
          <AppIcon size={90} />
        </View>
        <Text
          style={{
            fontFamily: FONTS.headingBold,
            fontSize: SIZES.hero,
            color: c.text,
            marginTop: 14,
            letterSpacing: -0.5,
          }}
        >
          Review <Text style={{ fontFamily: FONTS.headingItalic }}>Stories</Text>
        </Text>
        <Text
          style={{
            fontFamily: FONTS.body,
            fontSize: SIZES.labelSmall,
            color: c.textMuted,
            letterSpacing: 1.4,
            marginTop: 2,
          }}
        >
          v{pkg.version}
        </Text>
      </View>

      <GlassCard style={{ marginBottom: 12 }}>
        <View style={{ padding: 18 }}>
          <Text style={cardLabel}>Why this exists</Text>
          <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.bodySmall, color: c.textMuted, lineHeight: 24 }}>
            A quiet place to log the books, comics, shows, films, games and albums you finish, with a rating, the date and a
            line or two about what you thought. Any entry can become a story image for Instagram, without
            opening a design tool.
          </Text>
        </View>
      </GlassCard>

      <GlassCard style={{ marginBottom: 12 }}>
        <View style={{ padding: 18 }}>
          <Text style={cardLabel}>How it works</Text>
          {STEPS.map((step, i) => (
            <View
              key={step.title}
              style={{
                flexDirection: 'row',
                gap: 14,
                alignItems: 'flex-start',
                marginBottom: i === STEPS.length - 1 ? 0 : 16,
              }}
            >
              <View style={{ width: 28, alignItems: 'center', marginTop: 1 }}>
                <Ionicons name={step.icon} size={24} color={c.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: FONTS.bodyBold, fontSize: SIZES.bodySmall, color: c.text, marginBottom: 2 }}>
                  {step.title}
                </Text>
                <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.label, color: c.textMuted, lineHeight: 20 }}>
                  {step.body}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </GlassCard>

      <GlassCard>
        <View style={{ padding: 18, alignItems: 'center' }}>
          <Text style={{ fontFamily: FONTS.bodyBold, fontSize: SIZES.bodySmall, color: c.text, marginBottom: 14 }}>
            Made with ❤️
          </Text>
          <View style={{ height: 1, backgroundColor: c.glassBorder, alignSelf: 'stretch', marginBottom: 14 }} />

          <View style={{ alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <View
              style={{
                paddingVertical: 4,
                paddingHorizontal: 12,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: BLUE_BORDER,
                overflow: 'hidden',
              }}
            >
              <BlueFill />
              <Text style={[{ fontFamily: FONTS.bodyBold, fontSize: SIZES.tiny, letterSpacing: 0.5 }, ON_BLUE_TEXT]}>
                MIT
              </Text>
            </View>
            <Text
              style={{
                fontFamily: FONTS.body,
                fontSize: SIZES.labelSmall,
                color: c.textMuted,
                lineHeight: 18,
                textAlign: 'center',
              }}
            >
              {'Licensed under the MIT Licence\nCopyright © 2026 Lucas França\nOpen source, free to use and modify.'}
            </Text>
          </View>

          <Pressable
            onPress={() => Linking.openURL(HOME)}
            accessibilityRole="link"
            accessibilityLabel="lfranca.uk"
            hitSlop={{ top: 14, bottom: 14, left: 12, right: 12 }}
          >
            <Text
              style={{
                fontFamily: FONTS.body,
                fontSize: SIZES.bodySmall,
                color: c.text,
                textDecorationLine: 'underline',
              }}
            >
              lfranca.uk
            </Text>
          </Pressable>
        </View>
      </GlassCard>
    </ScrollView>
  );
}
