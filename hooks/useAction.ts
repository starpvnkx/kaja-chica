import { useCallback, useState } from 'react';

import { isDomainError } from '@/domain/errors';
import { es } from '@/i18n/es';

export interface ActionState<TInput, TResult> {
  readonly run: (input: TInput) => Promise<TResult | undefined>;
  readonly isPending: boolean;
  readonly error: string | null;
  readonly reset: () => void;
}

export function useAction<TInput, TResult>(
  action: (input: TInput) => TResult | Promise<TResult>,
): ActionState<TInput, TResult> {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setError(null);
  }, []);

  const run = useCallback(
    async (input: TInput): Promise<TResult | undefined> => {
      setIsPending(true);
      setError(null);
      try {
        const result = await action(input);
        return result;
      } catch (err: unknown) {
        if (isDomainError(err)) {
          setError(es.domainErrors[err.code]);
        } else {
          setError(es.errors.unexpectedDescription);
        }
        return undefined;
      } finally {
        setIsPending(false);
      }
    },
    [action],
  );

  return { run, isPending, error, reset };
}
