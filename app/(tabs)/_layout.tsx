import { Tabs } from 'expo-router';
import { BarChart3, Settings, Wallet } from 'lucide-react-native';

import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.lime,
        tabBarInactiveTintColor: `${COLORS.white}80`,
        tabBarStyle: {
          backgroundColor: COLORS.navy,
          borderTopColor: `${COLORS.white}1A`,
          borderTopWidth: 1,
          height: 68,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        sceneStyle: {
          backgroundColor: COLORS.ink,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: es.tabs.home,
          tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: es.tabs.stats,
          tabBarIcon: ({ color, size }) => (
            <BarChart3 color={color} size={size} strokeWidth={1.8} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: es.tabs.settings,
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} strokeWidth={1.8} />,
        }}
      />
    </Tabs>
  );
}
