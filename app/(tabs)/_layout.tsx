import { Platform, type ViewStyle } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATEGORIES, useColours } from '../../theme/colours';
import { FONTS, SIZES } from '../../theme/typography';

// Two tabs share one pale page: Reviews and Quotes. The scenes are transparent so the drifting
// background drawn in the root layout shows through both.
export default function TabsLayout() {
  const c = useColours();
  const insets = useSafeAreaInsets();

  // On web the home-indicator inset comes straight from CSS, so it is right from the first frame
  // in an installed iOS app, instead of waiting on a measured value. The cast is because React
  // Native's types do not know calc() and env().
  const webSafeArea =
    Platform.OS === 'web'
      ? ({
          height: 'calc(76px + env(safe-area-inset-bottom, 0px))',
          paddingBottom: 'calc(8px + env(safe-area-inset-bottom, 0px))',
        } as unknown as ViewStyle)
      : null;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
        tabBarActiveTintColor: CATEGORIES.film.textLight,
        tabBarInactiveTintColor: c.textMuted,
        tabBarLabelStyle: { fontFamily: FONTS.bodyBold, fontSize: SIZES.labelSmall, marginTop: 2 },
        // An explicit height, because the default 49px is too short for the icon plus a 12px label
        // and clips the label. The items' own padding is removed so the space is predictable, and
        // the bottom inset is added on top, for the home indicator.
        tabBarItemStyle: { paddingVertical: 0 },
        tabBarStyle: [
          {
            height: 76 + insets.bottom,
            paddingTop: 6,
            paddingBottom: 8 + insets.bottom,
            backgroundColor: c.sheet,
            borderTopColor: c.glassBorder,
            borderTopWidth: 1,
            elevation: 0,
          },
          webSafeArea,
        ],
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Reviews',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'star' : 'star-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="quotes"
        options={{
          title: 'Quotes',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="format-quote-open" size={size + 2} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
