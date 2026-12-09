import { apiGet } from '../../../core/api';
import { useQuery } from '@tanstack/react-query';

export type LegalDocSummary = {
  _id: string;
  slug: string;
  title: string;
  summary: string;
  published: boolean;
  updatedAt: string;
};

export type LegalDoc = LegalDocSummary & {
  body: string;
};

type Envelope<T> = { success: boolean; message: string; data: T };

export const legalApi = {
  list: async (): Promise<LegalDocSummary[]> => {
    const res = await apiGet<Envelope<LegalDocSummary[]>>('/legal');
    return res.data;
  },
  detail: async (slug: string): Promise<LegalDoc> => {
    const res = await apiGet<Envelope<LegalDoc>>(
      `/legal/${encodeURIComponent(slug)}`,
    );
    return res.data;
  },
};

export const legalQueryKeys = {
  all: ['legal'] as const,
  list: () => ['legal', 'list'] as const,
  detail: (slug: string) => ['legal', 'detail', slug] as const,
};

/** Published policies, kept fresh by the `legal:updated` socket event. */
export function useLegalDocs() {
  return useQuery({
    queryKey: legalQueryKeys.list(),
    queryFn: legalApi.list,
    staleTime: 10 * 60_000,
    retry: 1,
  });
}

export function useLegalDoc(slug?: string) {
  return useQuery({
    queryKey: legalQueryKeys.detail(slug ?? ''),
    enabled: Boolean(slug),
    queryFn: () => legalApi.detail(slug as string),
    staleTime: 10 * 60_000,
    retry: 1,
  });
}
