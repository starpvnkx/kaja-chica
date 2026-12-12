import { Tabs, useRouter } from 'expo-router';
import { BarChart3, Home, Plus, Settings, Wallet, X } from 'lucide-react-native';
import { type ComponentProps, useState } from 'react';
import { View } from 'react-native';

import { GlassBackdrop, QuickActionMenu, SpringPressable, Text } from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

type FloatingTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

function TabGlyph({ routeName, color }: { readonly routeName: string; readonly color: string }) {
  switch (routeName) {
    case 'pockets':
      return <Wallet color={color} size={19} strokeWidth={2} />;
    case 'stats':
      return <BarChart3 color={color} size={19} strokeWidth={2} />;
    case 'settings':
      return <Settings color={color} size={19} strokeWidth={2} />;
    case 'index':
    default:
      return <Home color={color} size={19} strokeWidth={2} />;
  }
}

function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: FloatingTabBarProps) {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const bottomOffset = Math.max(insets.bottom, 12) + 6;
  const leftRoutes = state.routes.filter(
    (route) => route.name === 'index' || route.name === 'pockets',
  );
  const rightRoutes = state.routes.filter(
    (route) => route.name !== 'index' && route.name !== 'pockets',
  );

  const renderTabButton = (route: (typeof state.routes)[number]) => {
    const routeIndex = state.routes.findIndex((item) => item.key === route.key);
    const descriptor = descriptors[route.key];
    const label = descriptor?.options.title ?? route.name;
    const isFocused = state.index === routeIndex;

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
        : COLORS.white
      : isDark
        ? `${COLORS.white}B3`
        : `${COLORS.ink}8C`;

    return (
      <View className="flex-1" key={route.key}>
        <SpringPressable
          accessibilityLabel={label}
          accessibilityRole="tab"
          accessibilityState={{ selected: isFocused }}
          className={`min-h-[46px] items-center justify-center rounded-full px-2 py-1.5 ${isFocused ? 'bg-ink dark:bg-white' : 'bg-transparent'}`}
          haptic="selection"
          onPress={handlePress}
          scaleTo={0.94}
          testID={`tab-${route.name}`}
        >
          <TabGlyph color={iconColor} routeName={route.name} />
          <Text
            className="mt-0.5 text-[10px] font-semibold"
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            tone={isFocused ? (isDark ? 'onAccent' : 'onPrimary') : 'muted'}
            variant="caption"
          >
            {label}
          </Text>
        </SpringPressable>
      </View>
    );
  };

  const handleOpenExpense = () => {
    setMenuOpen(false);
    router.push('/expense/new');
  };

  const handleOpenIncome = () => {
    setMenuOpen(false);
    router.push('/income/new');
  };

  const handleOpenPocket = () => {
    setMenuOpen(false);
    router.push('/pocket/new');
  };

  return (
    <>
      <QuickActionMenu
        bottomOffset={bottomOffset + 76}
        onClose={() => setMenuOpen(false)}
        onSelectExpense={handleOpenExpense}
        onSelectIncome={handleOpenIncome}
        onSelectPocket={handleOpenPocket}
        visible={menuOpen}
      />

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
        <View className="relative overflow-hidden rounded-full border border-ink/10 bg-white/95 px-2 py-1.5 dark:border-white/15 dark:bg-surface/75">
          <GlassBackdrop intensity={42} />
          <View
            className="absolute inset-x-10 top-0 h-px bg-white dark:bg-white/25"
            pointerEvents="none"
          />

          <View className="flex-row items-center">
            <View className="flex-1 flex-row items-center gap-1">
              {leftRoutes.map(renderTabButton)}
            </View>

            <View className="mx-2">
              <SpringPressable
                accessibilityLabel={menuOpen ? es.tabs.quickAddCloseA11y : es.tabs.quickAddA11y}
                accessibilityRole="button"
                accessibilityState={{ expanded: menuOpen }}
                className="h-12 w-12 items-center justify-center rounded-full border border-ink/15 bg-rose dark:border-white/25"
                haptic="light"
                onPress={() => setMenuOpen((prev) => !prev)}
                scaleTo={0.9}
                style={{
                  shadowColor: COLORS.rose,
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.45,
                  shadowRadius: 12,
                  elevation: 8,
                }}
                testID="tab-quick-add-button"
              >
                {menuOpen ? (
                  <X color={COLORS.white} size={22} strokeWidth={2.5} />
                ) : (
                  <Plus color={COLORS.white} size={22} strokeWidth={2.5} />
                )}
              </SpringPressable>
            </View>

            <View className="flex-1 flex-row items-center gap-1">
              {rightRoutes.map(renderTabButton)}
            </View>
          </View>
        </View>
      </View>
    </>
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
        name="pockets"
        options={{
          title: es.tabs.pockets,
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
