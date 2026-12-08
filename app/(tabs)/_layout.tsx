import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { BarChart3, Settings, Wallet } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { SpringPressable, Text } from '@/components/ui';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

type FloatingTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

function TabGlyph({ routeName, color }: { readonly routeName: string; readonly color: string }) {
  switch (routeName) {
    case 'stats':
      return <BarChart3 color={color} size={19} strokeWidth={2} />;
    case 'settings':
      return <Settings color={color} size={19} strokeWidth={2} />;
    case 'index':
    default:
      return <Wallet color={color} size={19} strokeWidth={2} />;
  }
}

function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: FloatingTabBarProps) {
  const bottomOffset = Math.max(insets.bottom, 12) + 6;

  return (
    <View
      className="absolute inset-x-5"
      pointerEvents="box-none"
      style={{
        bottom: bottomOffset,
        shadowColor: COLORS.ink,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.55,
        shadowRadius: 20,
        elevation: 14,
      }}
    >
      <View className="relative overflow-hidden rounded-full border border-white/15 bg-navy/75 p-1.5">
        <BlurView
          blurMethod="dimezisBlurView"
          intensity={42}
          style={StyleSheet.absoluteFill}
          tint="dark"
        />
        <View className="absolute inset-x-10 top-0 h-px bg-white/25" pointerEvents="none" />

        <View className="flex-row items-center justify-between gap-1">
          {state.routes.map((route, index) => {
            const descriptor = descriptors[route.key];
            const label = descriptor?.options.title ?? route.name;
            const isFocused = state.index === index;

            const handlePress = () => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigateToTab(route.key);
              }
            };

            return (
              <View className="flex-1" key={route.key}>
                <SpringPressable
                  accessibilityLabel={label}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isFocused }}
                  className={`min-h-[46px] flex-row items-center justify-center gap-2 rounded-full px-3 py-2 ${isFocused ? 'bg-lime' : 'bg-transparent'}`}
                  haptic="selection"
                  onPress={handlePress}
                  scaleTo={0.94}
                  testID={`tab-${route.name}`}
                >
                  <TabGlyph
                    color={isFocused ? COLORS.ink : `${COLORS.white}B3`}
                    routeName={route.name}
                  />
                  {isFocused ? (
                    <Text numberOfLines={1} tone="onAccent" variant="caption">
                      {label}
                    </Text>
                  ) : null}
                </SpringPressable>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: COLORS.ink,
        },
      }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: es.tabs.home,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: es.tabs.stats,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: es.tabs.settings,
        }}
      />
    </Tabs>
  );
}
