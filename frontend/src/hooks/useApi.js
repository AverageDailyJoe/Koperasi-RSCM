// src/hooks/useApi.js
import { useState, useCallback } from 'react';

export const useApi = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // 'apiFunc' sekarang dilempar saat 'request' dipanggil
  const request = useCallback(async (apiFunc, ...args) => {
    setLoading(true);
    setError(null);
    setData(null); // Reset data sebelumnya
    try {
      const result = await apiFunc(...args);
      setData(result);
      return { success: true, data: result };
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = () => setError(null);

  return { data, error, loading, request, clearError };
};