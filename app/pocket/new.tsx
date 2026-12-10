import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PocketForm } from '@/components/pockets';
import { AmbientBackground, SheetHeader } from '@/components/ui';
import { convertFromBaseNio, convertToBaseNio, toCents } from '@/domain/money';
import type { PocketFormValues, PocketIconId } from '@/domain/schemas';
import { useCurrencyCode } from '@/hooks/useCurrency';
import {
  useArchivePocket,
  useCreatePocket,
  useDeletePocket,
  useUpdatePocket,
} from '@/hooks/usePocketActions';
import { usePocket } from '@/hooks/usePockets';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';
import { normalizePocketColor } from '@/lib/pocketIcons';

function centsToInput(value: number): string {
  return (value / 100).toFixed(2);
}

export default function NewOrEditPocketModal() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const editId = typeof params.id === 'string' && params.id.length > 0 ? params.id : undefined;

  const currencyCode = useCurrencyCode();
  const existingPocket = usePocket(editId);
  const createAction = useCreatePocket();
  const updateAction = useUpdatePocket();
  const archiveAction = useArchivePocket();
  const deleteAction = useDeletePocket();

  const isEdit = Boolean(editId && existingPocket);
  const initialDisplayBudgetCents = existingPocket
    ? convertFromBaseNio(existingPocket.budgetCents, currencyCode)
    : undefined;
  const isSubmitting =
    createAction.isPending ||
    updateAction.isPending ||
    archiveAction.isPending ||
    deleteAction.isPending;
  const submitError =
    createAction.error ?? updateAction.error ?? archiveAction.error ?? deleteAction.error;

  const handleSubmit = async (values: PocketFormValues) => {
    const enteredDisplayCents = toCents(values.budgetInput);
    const budgetCents =
      isEdit && existingPocket && enteredDisplayCents === initialDisplayBudgetCents
        ? existingPocket.budgetCents
        : convertToBaseNio(enteredDisplayCents, currencyCode);

    if (isEdit && existingPocket) {
      const updated = await updateAction.run({
        id: existingPocket.id,
        name: values.name,
        budgetCents,
        icon: values.icon,
        color: values.color,
        period: values.period,
        carryOver: values.carryOver,
      });
      if (updated) {
        triggerHaptic('success');
        router.back();
      }
      return;
    }

    const created = await createAction.run({
      name: values.name,
      budgetCents,
      icon: values.icon,
      color: values.color,
      period: values.period,
      carryOver: values.carryOver,
    });
    if (created) {
      triggerHaptic('success');
      router.back();
    }
  };

  const handleArchive = () => {
    if (!existingPocket) {
      return;
    }
    Alert.alert(es.pockets.archiveConfirmTitle, es.pockets.archiveConfirmMessage, [
      { text: es.pockets.cancelAction, style: 'cancel' },
      {
        text: es.pockets.confirmArchive,
        onPress: async () => {
          const archived = await archiveAction.run(existingPocket.id);
          if (archived) {
            triggerHaptic('success');
            router.replace('/(tabs)');
          }
        },
      },
    ]);
  };

  const handleDelete = () => {
    if (!existingPocket) {
      return;
    }
    Alert.alert(es.pockets.deleteConfirmTitle, es.pockets.deleteConfirmMessage, [
      { text: es.pockets.cancelAction, style: 'cancel' },
      {
        text: es.pockets.confirmDelete,
        style: 'destructive',
        onPress: async () => {
          const deleted = await deleteAction.run(existingPocket.id);
          if (deleted) {
            triggerHaptic('success');
            router.replace('/(tabs)');
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-white dark:bg-ink">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1"
        >
          <SheetHeader
            onClose={() => router.back()}
            title={isEdit ? es.pockets.editTitle : es.pockets.newTitle}
          />

          <ScrollView
            className="flex-1"
            contentContainerClassName="px-5 pb-8 pt-2"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <PocketForm
              defaultValues={
                existingPocket && initialDisplayBudgetCents !== undefined
                  ? {
                      name: existingPocket.name,
                      budgetInput: centsToInput(initialDisplayBudgetCents),
                      icon: existingPocket.icon as PocketIconId,
                      color: normalizePocketColor(existingPocket.color),
                      period: existingPocket.period,
                      carryOver: existingPocket.carryOver,
                    }
                  : undefined
              }
              isSubmitting={isSubmitting}
              key={`${existingPocket?.id ?? 'create'}-${currencyCode}`}
              mode={isEdit ? 'edit' : 'create'}
              onArchive={isEdit ? handleArchive : undefined}
              onDelete={isEdit ? handleDelete : undefined}
              onSubmit={handleSubmit}
              submitError={submitError}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
