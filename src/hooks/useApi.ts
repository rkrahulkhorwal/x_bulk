"use client";

import { useState, useCallback } from "react";

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>() {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(
    async (url: string, options?: RequestInit): Promise<T | null> => {
      setState({ data: null, loading: true, error: null });
      try {
        const res = await fetch(url, options);
        const json = await res.json();
        if (json.success) {
          setState({ data: json.data, loading: false, error: null });
          return json.data;
        } else {
          setState({ data: null, loading: false, error: json.error });
          return null;
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Request failed";
        setState({ data: null, loading: false, error: message });
        return null;
      }
    },
    []
  );

  return { ...state, execute };
}
