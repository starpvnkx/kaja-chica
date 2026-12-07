import { useLocalSearchParams, useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExpenseEditor, type ExpenseEditorSubmitValues } from '@/components/transactions';
import { Button, Card, Text } from '@/components/ui';
import { usePockets } from '@/hooks/usePockets';
import {
  useCreateExpense,
  useDeleteTransaction,
  useUpdateTransaction,
} from '@/hooks/useTransactionActions';
import { useTransaction } from '@/hooks/useTransactions';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

function centsToRawInput(centsValue: number): string {
  const fixed = (centsValue / 100).toFixed(2);
  return fixed.endsWith('.00') ? fixed.slice(0, -3) : fixed;
}

export default function NewOrEditExpenseModal() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; pocketId?: string }>();
  const editId = typeof params.id === 'string' && params.id.length > 0 ? params.id : undefined;
  const presetPocketId =
    typeof params.pocketId === 'string' && params.pocketId.length > 0 ? params.pocketId : undefined;

  const pockets = usePockets();
  const existingTransaction = useTransaction(editId);
  const createAction = useCreateExpense();
  const updateAction = useUpdateTransaction();
  const deleteAction = useDeleteTransaction();

  const isEdit = Boolean(editId && existingTransaction);
  const isSubmitting = createAction.isPending || updateAction.isPending || deleteAction.isPending;
  const submitError = createAction.error ?? updateAction.error ?? deleteAction.error;

  const handleSubmit = async (values: ExpenseEditorSubmitValues) => {
    if (isEdit && existingTransaction) {
      const updated = await updateAction.run({
        id: existingTransaction.id,
        amountCents: values.amountCents,
        pocketId: values.pocketId,
        occurredAt: values.occurredAt,
        note: values.note,
      });
      if (updated) {
        router.back();
      }
      return;
    }

    const created = await createAction.run({
      amountCents: values.amountCents,
      pocketId: values.pocketId,
      occurredAt: values.occurredAt,
      note: values.note,
    });
    if (created) {
      router.back();
    }
  };

  const handleDelete = () => {
    if (!existingTransaction) {
      return;
    }
    Alert.alert(es.expenses.deleteConfirmTitle, es.expenses.deleteConfirmMessage, [
      { text: es.pockets.cancelAction, style: 'cancel' },
      {
        text: es.expenses.confirmDelete,
        style: 'destructive',
        onPress: async () => {
          const deleted = await deleteAction.run(existingTransaction.id);
          if (deleted) {
            router.back();
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-ink" edges={['top', 'bottom']}>
      <View className="flex-row items-center justify-between px-5 pb-2 pt-2">
        <Text accessibilityRole="header" variant="title">
          {isEdit ? es.expenses.editTitle : es.expenses.newTitle}
        </Text>
        <Pressable
          accessibilityLabel={es.pockets.closeA11y}
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-navy/70 active:bg-navy"
          onPress={() => router.back()}
        >
          <X color={COLORS.white} size={20} strokeWidth={2} />
        </Pressable>
      </View>

      {pockets.length === 0 ? (
        <View className="flex-1 justify-center px-5">
          <Card className="items-center py-8" variant="glass">
            <Text className="text-center" tone="muted" variant="body">
              {es.expenses.noPocketsMessage}
            </Text>
            <View className="mt-5 w-full">
              <Button
                fullWidth
                label={es.home.emptyAction}
                onPress={() => router.replace('/pocket/new')}
                variant="primary"
              />
            </View>
          </Card>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow px-5 pb-6 pt-1"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ExpenseEditor
            initialAmount={
              existingTransaction ? centsToRawInput(existingTransaction.amountCents) : ''
            }
            initialNote={existingTransaction?.note ?? ''}
            initialOccurredAt={existingTransaction?.occurredAt}
            initialPocketId={existingTransaction?.pocketId ?? presetPocketId ?? pockets[0]?.id}
            isSubmitting={isSubmitting}
            key={existingTransaction?.id ?? presetPocketId ?? 'create-expense'}
            mode={isEdit ? 'edit' : 'create'}
            onDelete={isEdit ? handleDelete : undefined}
            onSubmit={handleSubmit}
            pockets={pockets}
            submitError={submitError}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
