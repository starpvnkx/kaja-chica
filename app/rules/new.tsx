import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DistributionRuleForm, type DistributionRuleFormValues } from '@/components/rules';
import { AmbientBackground, Button, Card, SheetHeader, Text } from '@/components/ui';
import {
  useCreateDistributionRule,
  useDeleteDistributionRule,
  useUpdateDistributionRule,
} from '@/hooks/useDistributionRuleActions';
import { useDistributionRule } from '@/hooks/useDistributionRules';
import { usePockets } from '@/hooks/usePockets';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';

export default function NewOrEditRuleModal() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const editId = typeof params.id === 'string' && params.id.length > 0 ? params.id : undefined;

  const pockets = usePockets();
  const existingRule = useDistributionRule(editId);
  const createAction = useCreateDistributionRule();
  const updateAction = useUpdateDistributionRule();
  const deleteAction = useDeleteDistributionRule();

  const isEdit = Boolean(editId && existingRule);
  const isSubmitting = createAction.isPending || updateAction.isPending || deleteAction.isPending;
  const submitError = createAction.error ?? updateAction.error ?? deleteAction.error;

  const initialPercents: Record<string, number> = {};
  if (existingRule) {
    for (const item of existingRule.items) {
      initialPercents[item.pocketId] = item.percent;
    }
  }

  const handleSubmit = async (values: DistributionRuleFormValues) => {
    if (isEdit && existingRule) {
      const updated = await updateAction.run({
        id: existingRule.id,
        name: values.name,
        items: [...values.items],
      });
      if (updated) {
        triggerHaptic('success');
        router.back();
      }
      return;
    }

    const created = await createAction.run({
      name: values.name,
      items: [...values.items],
    });
    if (created) {
      triggerHaptic('success');
      router.back();
    }
  };

  const handleDelete = () => {
    if (!existingRule) {
      return;
    }
    Alert.alert(es.rules.deleteConfirmTitle, es.rules.deleteConfirmMessage, [
      { text: es.pockets.cancelAction, style: 'cancel' },
      {
        text: es.rules.confirmDelete,
        style: 'destructive',
        onPress: async () => {
          const deleted = await deleteAction.run(existingRule.id);
          if (deleted) {
            triggerHaptic('success');
            router.back();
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
            title={isEdit ? es.rules.editTitle : es.rules.newTitle}
          />

          {pockets.length === 0 ? (
            <View className="flex-1 justify-center px-5">
              <Card className="items-center py-8" variant="glass">
                <Text className="text-center" tone="muted" variant="body">
                  {es.rules.noPocketsMessage}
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
              <DistributionRuleForm
                initialName={existingRule?.name ?? ''}
                initialPercents={initialPercents}
                isSubmitting={isSubmitting}
                key={existingRule?.id ?? 'create-rule'}
                mode={isEdit ? 'edit' : 'create'}
                onDelete={isEdit ? handleDelete : undefined}
                onSubmit={handleSubmit}
                pockets={pockets}
                submitError={submitError}
              />
            </ScrollView>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
