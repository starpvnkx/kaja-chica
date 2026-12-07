import { useLocalSearchParams, useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PocketForm } from '@/components/pockets';
import { Text } from '@/components/ui';
import { toCents } from '@/domain/money';
import type { PocketColorToken, PocketFormValues, PocketIconId } from '@/domain/schemas';
import {
  useArchivePocket,
  useCreatePocket,
  useDeletePocket,
  useUpdatePocket,
} from '@/hooks/usePocketActions';
import { usePocket } from '@/hooks/usePockets';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

function centsToInput(value: number): string {
  return (value / 100).toFixed(2);
}

export default function NewOrEditPocketModal() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const editId = typeof params.id === 'string' && params.id.length > 0 ? params.id : undefined;

  const existingPocket = usePocket(editId);
  const createAction = useCreatePocket();
  const updateAction = useUpdatePocket();
  const archiveAction = useArchivePocket();
  const deleteAction = useDeletePocket();

  const isEdit = Boolean(editId && existingPocket);
  const isSubmitting =
    createAction.isPending ||
    updateAction.isPending ||
    archiveAction.isPending ||
    deleteAction.isPending;
  const submitError =
    createAction.error ?? updateAction.error ?? archiveAction.error ?? deleteAction.error;

  const handleSubmit = async (values: PocketFormValues) => {
    const budgetCents = toCents(values.budgetInput);

    if (isEdit && existingPocket) {
      const updated = await updateAction.run({
        id: existingPocket.id,
        name: values.name,
        budgetCents,
        icon: values.icon,
        color: values.color,
        period: values.period,
      });
      if (updated) {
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
    });
    if (created) {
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
            router.replace('/(tabs)');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-ink" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
          <Text accessibilityRole="header" variant="title">
            {isEdit ? es.pockets.editTitle : es.pockets.newTitle}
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

        <ScrollView
          className="flex-1"
          contentContainerClassName="px-5 pb-8 pt-2"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <PocketForm
            defaultValues={
              existingPocket
                ? {
                    name: existingPocket.name,
                    budgetInput: centsToInput(existingPocket.budgetCents),
                    icon: existingPocket.icon as PocketIconId,
                    color: existingPocket.color as PocketColorToken,
                    period: existingPocket.period,
                  }
                : undefined
            }
            isSubmitting={isSubmitting}
            key={existingPocket?.id ?? 'create'}
            mode={isEdit ? 'edit' : 'create'}
            onArchive={isEdit ? handleArchive : undefined}
            onDelete={isEdit ? handleDelete : undefined}
            onSubmit={handleSubmit}
            submitError={submitError}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
