import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { ArrowLeft, Download, Search, SlidersHorizontal, X } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TransactionRow } from '@/components/transactions';
import { AmbientBackground, Button, Card, SpringPressable, Text } from '@/components/ui';
import type { TransactionFilter } from '@/db/repositories/transactionRepository';
import { type Cents, convertToBaseNio, getCurrencySymbol, toCents } from '@/domain/money';
import {
  getCurrentPeriod,
  getPreviousPeriod,
  getRecentMonthsIsoRange,
  periodToIsoRange,
} from '@/domain/period';
import type { Transaction } from '@/domain/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useCurrencyCode } from '@/hooks/useCurrency';
import { useExportCsv } from '@/hooks/useExportCsv';
import { usePockets } from '@/hooks/usePockets';
import { useFilteredTransactions } from '@/hooks/useTransactions';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

type DateRangePreset =
  'all' | 'this_month' | 'last_month' | 'last_7_days' | 'last_30_days' | 'last_6_months';

type PocketFilterValue = 'all' | 'general' | string;

const DATE_PRESETS: readonly { readonly id: DateRangePreset; readonly label: string }[] = [
  { id: 'all', label: es.history.datePresetAll },
  { id: 'this_month', label: es.history.datePresetThisMonth },
  { id: 'last_month', label: es.history.datePresetLastMonth },
  { id: 'last_7_days', label: es.history.datePresetLast7Days },
  { id: 'last_30_days', label: es.history.datePresetLast30Days },
  { id: 'last_6_months', label: es.history.datePresetLast6Months },
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function resolveDateRange(preset: DateRangePreset): {
  readonly startIso?: string;
  readonly endIso?: string;
} {
  if (preset === 'all') {
    return {};
  }

  const now = new Date();
  if (preset === 'this_month') {
    return periodToIsoRange(getCurrentPeriod('monthly', now));
  }
  if (preset === 'last_month') {
    const current = getCurrentPeriod('monthly', now);
    return periodToIsoRange(getPreviousPeriod('monthly', current));
  }
  if (preset === 'last_6_months') {
    return getRecentMonthsIsoRange(6, now);
  }

  const days = preset === 'last_7_days' ? 7 : 30;
  const end = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0, 0),
  );
  const start = new Date(end.getTime() - days * MS_PER_DAY);
  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
  };
}

function tryParseAmountInput(raw: string): Cents | undefined {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return undefined;
  }
  try {
    return toCents(trimmed);
  } catch {
    return undefined;
  }
}

export default function HistoryScreen() {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const currencyCode = useCurrencyCode();
  const currencySymbol = getCurrencySymbol(currencyCode);
  const pockets = usePockets();
  const { exportCsv, isExporting } = useExportCsv();

  const [searchQuery, setSearchQuery] = useState('');
  const [datePreset, setDatePreset] = useState<DateRangePreset>('all');
  const [pocketFilter, setPocketFilter] = useState<PocketFilterValue>('all');
  const [minAmountInput, setMinAmountInput] = useState('');
  const [maxAmountInput, setMaxAmountInput] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const pocketNameById = useMemo(
    () => new Map(pockets.map((pocket) => [pocket.id, pocket.name])),
    [pockets],
  );

  const filter: TransactionFilter = useMemo(() => {
    const dateRange = resolveDateRange(datePreset);
    const parsedMin = tryParseAmountInput(minAmountInput);
    const parsedMax = tryParseAmountInput(maxAmountInput);

    return {
      search: searchQuery.trim().length > 0 ? searchQuery : undefined,
      pocketId:
        pocketFilter === 'all' ? undefined : pocketFilter === 'general' ? null : pocketFilter,
      startIso: dateRange.startIso,
      endIso: dateRange.endIso,
      minAmountCents:
        parsedMin !== undefined ? convertToBaseNio(parsedMin, currencyCode) : undefined,
      maxAmountCents:
        parsedMax !== undefined ? convertToBaseNio(parsedMax, currencyCode) : undefined,
    };
  }, [currencyCode, datePreset, maxAmountInput, minAmountInput, pocketFilter, searchQuery]);

  const activeFilterCount =
    (datePreset !== 'all' ? 1 : 0) +
    (pocketFilter !== 'all' ? 1 : 0) +
    (minAmountInput.trim() !== '' || maxAmountInput.trim() !== '' ? 1 : 0);

  const hasAnyFilter = activeFilterCount > 0 || searchQuery.trim() !== '';

  const { transactions, totalCount, hasMore, loadMore } = useFilteredTransactions(filter);

  const handleClearFilters = () => {
    setSearchQuery('');
    setDatePreset('all');
    setPocketFilter('all');
    setMinAmountInput('');
    setMaxAmountInput('');
  };

  const fgIconColor = isDark ? COLORS.white : COLORS.ink;
  const placeholderColor = isDark ? `${COLORS.white}66` : `${COLORS.ink}66`;

  const renderItem = useCallback(
    ({ item, index }: { item: Transaction; index: number }) => {
      const pocketLabel = item.pocketId
        ? (pocketNameById.get(item.pocketId) ?? es.home.generalLabel)
        : es.home.generalLabel;
      const toPocketLabel =
        item.type === 'transfer' && item.toPocketId
          ? (pocketNameById.get(item.toPocketId) ?? es.home.generalLabel)
          : undefined;
      const subtitlePrefix = toPocketLabel ? `${pocketLabel} → ${toPocketLabel}` : pocketLabel;

      return (
        <View>
          {index > 0 ? <View className="ml-[68px] h-px bg-ink/10 dark:bg-white/10" /> : null}
          <TransactionRow
            onPress={
              item.type === 'expense'
                ? (transactionId) =>
                    router.push({ pathname: '/expense/new', params: { id: transactionId } })
                : undefined
            }
            subtitlePrefix={subtitlePrefix}
            transaction={item}
          />
        </View>
      );
    },
    [pocketNameById, router],
  );

  return (
    <View className="flex-1 bg-white dark:bg-ink">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={['top', 'bottom']}>
        <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
          <SpringPressable
            accessibilityLabel={es.pockets.backA11y}
            accessibilityRole="button"
            className="h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/75"
            haptic="light"
            onPress={() => router.back()}
            scaleTo={0.92}
            testID="history-back-button"
          >
            <ArrowLeft color={fgIconColor} size={19} strokeWidth={2} />
          </SpringPressable>

          <Text accessibilityRole="header" className="mx-3 flex-1 text-center" variant="subtitle">
            {es.history.title}
          </Text>

          <SpringPressable
            accessibilityLabel={es.history.exportCsvA11y}
            accessibilityRole="button"
            className="h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/75"
            disabled={isExporting}
            haptic="light"
            onPress={() => void exportCsv(filter)}
            scaleTo={0.92}
            testID="history-export-csv-button"
          >
            {isExporting ? (
              <ActivityIndicator color={COLORS.rose} size="small" />
            ) : (
              <Download color={isDark ? COLORS.rose : COLORS.ink} size={18} strokeWidth={2} />
            )}
          </SpringPressable>
        </View>

        <View className="gap-3 px-5 pb-3">
          <View className="flex-row items-center gap-2">
            <View className="min-h-[44px] flex-1 flex-row items-center gap-2 rounded-[18px] border border-ink/10 bg-white/90 px-3.5 dark:border-white/15 dark:bg-surface/80">
              <Search color={placeholderColor} size={16} strokeWidth={2} />
              <TextInput
                accessibilityLabel={es.history.searchA11y}
                autoCapitalize="none"
                autoCorrect={false}
                className="flex-1 py-2.5 text-sm text-ink dark:text-white"
                onChangeText={setSearchQuery}
                placeholder={es.history.searchPlaceholder}
                placeholderTextColor={placeholderColor}
                returnKeyType="search"
                testID="history-search-input"
                value={searchQuery}
              />
              {searchQuery.length > 0 ? (
                <Pressable
                  accessibilityLabel={es.history.clearSearchA11y}
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => setSearchQuery('')}
                  testID="history-search-clear"
                >
                  <X color={placeholderColor} size={16} strokeWidth={2} />
                </Pressable>
              ) : null}
            </View>

            <SpringPressable
              accessibilityRole="button"
              accessibilityState={{ selected: showFilters || activeFilterCount > 0 }}
              className={`min-h-[44px] flex-row items-center gap-1.5 rounded-[18px] border px-3.5 ${
                showFilters || activeFilterCount > 0
                  ? 'border-ink bg-ink dark:border-rose dark:bg-rose'
                  : 'border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/80'
              }`}
              haptic="selection"
              onPress={() => setShowFilters((prev) => !prev)}
              scaleTo={0.95}
              testID="history-filters-toggle"
            >
              <SlidersHorizontal
                color={
                  showFilters || activeFilterCount > 0
                    ? isDark
                      ? COLORS.ink
                      : COLORS.white
                    : fgIconColor
                }
                size={16}
                strokeWidth={2}
              />
              <Text
                tone={
                  showFilters || activeFilterCount > 0
                    ? isDark
                      ? 'onAccent'
                      : 'onPrimary'
                    : 'default'
                }
                variant="caption"
              >
                {activeFilterCount > 0
                  ? `${es.history.filtersToggle} (${activeFilterCount})`
                  : es.history.filtersToggle}
              </Text>
            </SpringPressable>
          </View>

          {showFilters ? (
            <Card className="gap-3.5" testID="history-filters-panel" variant="glass">
              <View className="gap-2">
                <Text tone="muted" variant="caption">
                  {es.history.dateFilterLabel}
                </Text>
                <ScrollView
                  contentContainerClassName="gap-2"
                  horizontal
                  showsHorizontalScrollIndicator={false}
                >
                  {DATE_PRESETS.map((preset) => {
                    const isActive = datePreset === preset.id;
                    return (
                      <SpringPressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: isActive }}
                        className={`min-h-[34px] items-center justify-center rounded-full border px-3 ${
                          isActive
                            ? 'border-ink bg-ink dark:border-rose dark:bg-rose'
                            : 'border-ink/10 bg-white/80 dark:border-white/15 dark:bg-ink/60'
                        }`}
                        haptic="selection"
                        key={preset.id}
                        onPress={() => setDatePreset(preset.id)}
                        scaleTo={0.95}
                        testID={`history-date-${preset.id}`}
                      >
                        <Text
                          tone={isActive ? (isDark ? 'onAccent' : 'onPrimary') : 'muted'}
                          variant="caption"
                        >
                          {preset.label}
                        </Text>
                      </SpringPressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View className="gap-2">
                <Text tone="muted" variant="caption">
                  {es.history.pocketFilterLabel}
                </Text>
                <ScrollView
                  contentContainerClassName="gap-2"
                  horizontal
                  showsHorizontalScrollIndicator={false}
                >
                  {[
                    { id: 'all', label: es.history.pocketFilterAll },
                    { id: 'general', label: es.home.generalLabel },
                    ...pockets.map((pocket) => ({ id: pocket.id, label: pocket.name })),
                  ].map((item) => {
                    const isActive = pocketFilter === item.id;
                    return (
                      <SpringPressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: isActive }}
                        className={`min-h-[34px] items-center justify-center rounded-full border px-3 ${
                          isActive
                            ? 'border-ink bg-ink dark:border-rose dark:bg-rose'
                            : 'border-ink/10 bg-white/80 dark:border-white/15 dark:bg-ink/60'
                        }`}
                        haptic="selection"
                        key={item.id}
                        onPress={() => setPocketFilter(item.id)}
                        scaleTo={0.95}
                        testID={`history-pocket-${item.id}`}
                      >
                        <Text
                          tone={isActive ? (isDark ? 'onAccent' : 'onPrimary') : 'muted'}
                          variant="caption"
                        >
                          {item.label}
                        </Text>
                      </SpringPressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View className="gap-2">
                <Text tone="muted" variant="caption">
                  {es.history.amountFilterLabel(currencySymbol)}
                </Text>
                <View className="flex-row gap-2.5">
                  <TextInput
                    accessibilityLabel={es.history.minAmountPlaceholder}
                    className="min-h-[40px] flex-1 rounded-2xl border border-ink/10 bg-white/90 px-3 text-sm text-ink dark:border-white/15 dark:bg-ink/70 dark:text-white"
                    keyboardType="decimal-pad"
                    onChangeText={setMinAmountInput}
                    placeholder={es.history.minAmountPlaceholder}
                    placeholderTextColor={placeholderColor}
                    testID="history-min-amount-input"
                    value={minAmountInput}
                  />
                  <TextInput
                    accessibilityLabel={es.history.maxAmountPlaceholder}
                    className="min-h-[40px] flex-1 rounded-2xl border border-ink/10 bg-white/90 px-3 text-sm text-ink dark:border-white/15 dark:bg-ink/70 dark:text-white"
                    keyboardType="decimal-pad"
                    onChangeText={setMaxAmountInput}
                    placeholder={es.history.maxAmountPlaceholder}
                    placeholderTextColor={placeholderColor}
                    testID="history-max-amount-input"
                    value={maxAmountInput}
                  />
                </View>
              </View>

              {hasAnyFilter ? (
                <Button
                  fullWidth
                  label={es.history.clearFiltersAction}
                  onPress={handleClearFilters}
                  testID="history-clear-filters-button"
                  variant="ghost"
                />
              ) : null}
            </Card>
          ) : null}

          <View className="flex-row items-center justify-between">
            <Text testID="history-results-count" tone="muted" variant="caption">
              {es.history.resultsCount(totalCount)}
            </Text>
            {hasAnyFilter && !showFilters ? (
              <Pressable onPress={handleClearFilters}>
                <Text tone="accent" variant="caption">
                  {es.history.clearFiltersAction}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View className="flex-1 px-5">
          {transactions.length === 0 ? (
            <Card className="mt-2 items-center py-8" testID="history-empty-state" variant="glass">
              <Text variant="subtitle">{es.history.emptyTitle}</Text>
              <Text className="mt-1.5 text-center" tone="muted" variant="caption">
                {hasAnyFilter
                  ? es.history.emptyFilteredDescription
                  : es.history.emptyDefaultDescription}
              </Text>
              {hasAnyFilter ? (
                <View className="mt-4 w-full">
                  <Button
                    fullWidth
                    label={es.history.clearFiltersAction}
                    onPress={handleClearFilters}
                    variant="secondary"
                  />
                </View>
              ) : null}
            </Card>
          ) : (
            <View className="flex-1 overflow-hidden rounded-[22px] border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/65">
              <FlashList
                contentContainerStyle={{ paddingBottom: 24 }}
                data={transactions}
                keyExtractor={(item) => item.id}
                ListFooterComponent={
                  hasMore ? (
                    <View className="items-center py-4">
                      <Text tone="muted" variant="caption">
                        {es.history.loadingMore}
                      </Text>
                    </View>
                  ) : null
                }
                onEndReached={hasMore ? loadMore : undefined}
                onEndReachedThreshold={0.5}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                testID="history-flash-list"
              />
            </View>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}
