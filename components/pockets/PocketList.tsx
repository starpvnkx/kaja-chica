import { Wallet } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, Card, Text } from '@/components/ui';
import type { PocketSummary } from '@/hooks/usePockets';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

import { PocketCard } from './PocketCard';

export interface PocketListProps {
  readonly summaries: readonly PocketSummary[];
  readonly onPressPocket: (pocketId: string) => void;
  readonly onPressCreate: () => void;
}

export function PocketList({ summaries, onPressPocket, onPressCreate }: PocketListProps) {
  if (summaries.length === 0) {
    return (
      <Card className="items-center py-8" testID="pockets-empty-state" variant="glass">
        <View className="mb-4 h-14 w-14 items-center justify-center rounded-2xl border border-ink bg-ink dark:border-sunglow/25 dark:bg-sunglow/15">
          <Wallet color={COLORS.sunglow} size={26} strokeWidth={1.8} />
        </View>
        <Text className="text-center" variant="subtitle">
          {es.pockets.emptyTitle}
        </Text>
        <Text className="mt-2 max-w-[280px] text-center" tone="muted" variant="body">
          {es.pockets.emptyDescription}
        </Text>
        <View className="mt-6 w-full">
          <Button
            fullWidth
            label={es.pockets.emptyAction}
            onPress={onPressCreate}
            testID="empty-create-pocket-button"
            variant="primary"
          />
        </View>
      </Card>
    );
  }

  return (
    <View className="gap-3" testID="pocket-list">
      {summaries.map((summary) => (
        <PocketCard key={summary.pocket.id} onPress={onPressPocket} summary={summary} />
      ))}
    </View>
  );
}
