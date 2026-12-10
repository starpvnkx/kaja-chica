import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IncomeDistributor, type IncomeDistributorSubmitValues } from '@/components/transactions';
import { AmbientBackground, SheetHeader } from '@/components/ui';
import { convertToBaseNio } from '@/domain/money';
import { useCurrencyCode } from '@/hooks/useCurrency';
import { useDistributionRules } from '@/hooks/useDistributionRules';
import { usePockets } from '@/hooks/usePockets';
import { useDistributeIncome } from '@/hooks/useTransactionActions';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';

export default function NewIncomeModal() {
  const router = useRouter();
  const currencyCode = useCurrencyCode();
  const pockets = usePockets();
  const rules = useDistributionRules();
  const distributeAction = useDistributeIncome();

  const handleSubmit = async (values: IncomeDistributorSubmitValues) => {
    const result = await distributeAction.run({
      totalCents: convertToBaseNio(values.totalCents, currencyCode),
      allocations: values.allocations.map((item) => ({
        pocketId: item.pocketId,
        amountCents: convertToBaseNio(item.amountCents, currencyCode),
      })),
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
          <SheetHeader onClose={() => router.back()} title={es.income.title} />

          <ScrollView
            className="flex-1"
            contentContainerClassName="px-5 pb-8 pt-2"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <IncomeDistributor
              isSubmitting={distributeAction.isPending}
              onManageRules={() => router.push('/rules')}
              onSubmit={handleSubmit}
              pockets={pockets}
              rules={rules}
              submitError={distributeAction.error}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
