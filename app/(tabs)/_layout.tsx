import { Tabs } from 'expo-router';
import { BarChart3, Settings, Wallet } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { GlassBackdrop, SpringPressable, Text } from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';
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
  const { isDark } = useAppTheme();
  const bottomOffset = Math.max(insets.bottom, 12) + 6;

  return (
    <View
      className="absolute inset-x-5"
      pointerEvents="box-none"
      style={{
        bottom: bottomOffset,
        shadowColor: COLORS.ink,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: isDark ? 0.55 : 0.14,
        shadowRadius: 18,
        elevation: 12,
      }}
    >
      <View className="relative overflow-hidden rounded-full border border-ink/10 bg-white/95 p-1.5 dark:border-white/15 dark:bg-navy/75">
        <GlassBackdrop intensity={42} />
        <View
          className="absolute inset-x-10 top-0 h-px bg-white dark:bg-white/25"
          pointerEvents="none"
        />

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

            const iconColor = isFocused
              ? isDark
                ? COLORS.ink
                : COLORS.lime
              : isDark
                ? `${COLORS.white}B3`
                : `${COLORS.ink}8C`;

            return (
              <View className="flex-1" key={route.key}>
                <SpringPressable
                  accessibilityLabel={label}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isFocused }}
                  className={`min-h-[46px] flex-row items-center justify-center gap-2 rounded-full px-3 py-2 ${isFocused ? 'bg-ink dark:bg-lime' : 'bg-transparent'}`}
                  haptic="selection"
                  onPress={handlePress}
                  scaleTo={0.94}
                  testID={`tab-${route.name}`}
                >
                  <TabGlyph color={iconColor} routeName={route.name} />
                  {isFocused ? (
                    <Text
                      numberOfLines={1}
                      tone={isDark ? 'onAccent' : 'onPrimary'}
                      variant="caption"
                    >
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
  const { isDark } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: isDark ? COLORS.ink : COLORS.white,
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
