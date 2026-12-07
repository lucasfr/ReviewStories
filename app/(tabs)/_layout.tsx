import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { CATEGORIES, useColours } from '../../theme/colours';
import { FONTS, SIZES } from '../../theme/typography';

// Two tabs share one pale page: Reviews and Quotes. The scenes are transparent so the drifting
// background drawn in the root layout shows through both.
export default function TabsLayout() {
  const c = useColours();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
        tabBarActiveTintColor: CATEGORIES.film.textLight,
        tabBarInactiveTintColor: c.textMuted,
        tabBarLabelStyle: { fontFamily: FONTS.bodyBold, fontSize: SIZES.label },
        tabBarStyle: {
          backgroundColor: c.sheet,
          borderTopColor: c.glassBorder,
          borderTopWidth: 1,
          elevation: 0,
        },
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
