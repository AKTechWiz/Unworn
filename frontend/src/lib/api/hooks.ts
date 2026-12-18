"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient, parseApiError } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type MeData = components["schemas"]["MeResponse"];

export const ME_QUERY_KEY = ["me"] as const;

export function useMe() {
  return useQuery<MeData | null>({
    queryKey: ME_QUERY_KEY,
    queryFn: async () => {
      const { data, error, response } = await apiClient.GET("/me");
      if (response.status === 401) {
        return null;
      }
      if (error || !data) {
        throw parseApiError(response.status, error);
      }
      return data;
    },
    retry: false,
    staleTime: 60_000,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error, response } = await apiClient.POST("/auth/logout");
      if (error) {
        throw parseApiError(response.status, error);
      }
    },
    onSuccess: () => {
      queryClient.setQueryData(ME_QUERY_KEY, null);
      queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
    },
  });
}
