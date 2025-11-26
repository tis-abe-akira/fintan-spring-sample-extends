/**
 * トランザクショントークン管理カスタムフック
 */

import { useState, useCallback } from 'react';

export function useTransactionToken() {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchToken = useCallback(async (fetchFn: () => Promise<{ transactionToken: string }>) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchFn();
      setToken(response.transactionToken);
      return response.transactionToken;
    } catch (err) {
      setError('トークン取得に失敗しました');
      console.error('Failed to fetch transaction token:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearToken = useCallback(() => {
    setToken(null);
    setError(null);
  }, []);

  return {
    token,
    isLoading,
    error,
    fetchToken,
    clearToken,
  };
}
