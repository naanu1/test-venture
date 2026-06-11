'use client';

import { useState, useCallback } from 'react';

/** Per-action loading key so one save doesn't spin every button on the page. */
export function useActionLoading() {
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  const run = useCallback(async <T,>(key: string, fn: () => Promise<T>): Promise<T | undefined> => {
    setLoadingKey(key);
    try {
      return await fn();
    } finally {
      setLoadingKey(null);
    }
  }, []);

  const isLoading = useCallback((key: string) => loadingKey === key, [loadingKey]);
  const isAnyLoading = loadingKey !== null;

  return { run, isLoading, isAnyLoading, loadingKey };
}
