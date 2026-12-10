import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TransferForm, type TransferFormSubmitValues } from '@/components/transactions';
import { AmbientBackground, Button, Card, SheetHeader, Text } from '@/components/ui';
import { convertToBaseNio } from '@/domain/money';
import { useCurrencyCode } from '@/hooks/useCurrency';
import { usePockets } from '@/hooks/usePockets';
import { useTransferBetweenPockets } from '@/hooks/useTransactionActions';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';

export default function NewTransferModal() {
  const router = useRouter();
  const currencyCode = useCurrencyCode();
  const pockets = usePockets();
  const transferAction = useTransferBetweenPockets();

  const handleSubmit = async (values: TransferFormSubmitValues) => {
    const result = await transferAction.run({
      amountCents: convertToBaseNio(values.amountCents, currencyCode),
      fromPocketId: values.fromPocketId,
      toPocketId: values.toPocketId,
      occurredAt: values.occurredAt,
      note: values.note,
    });

    if (result) {
      triggerHaptic('success');
      router.back();
    }
  };

  return (
    <View className="flex-1 bg-white dark:bg-ink">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1"
        >
          <SheetHeader onClose={() => router.back()} title={es.transfer.title} />

          {pockets.length < 2 ? (
            <View className="flex-1 justify-center px-5">
              <Card className="items-center py-8" variant="glass">
                <Text className="text-center" tone="muted" variant="body">
                  {es.transfer.needTwoPockets}
                </Text>
                <View className="mt-5 w-full">
                  <Button
                    fullWidth
                    label={es.pockets.emptyAction}
                    onPress={() => router.replace('/pocket/new')}
                    variant="primary"
                  />
                </View>
              </Card>
            </View>
          ) : (
            <ScrollView
              className="flex-1"
              contentContainerClassName="px-5 pb-8 pt-2"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <TransferForm
                isSubmitting={transferAction.isPending}
                onSubmit={handleSubmit}
                pockets={pockets}
                submitError={transferAction.error}
              />
            </ScrollView>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
