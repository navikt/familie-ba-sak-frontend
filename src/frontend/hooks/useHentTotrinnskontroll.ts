import { hentTotrinnskontroll } from '@api/hentTotrinnskontroll';
import { queryKeys } from '@hooks/keys/queryKeys';
import { type UseQueryOptions, useQuery } from '@tanstack/react-query';
import type { ITotrinnskontroll } from '@typer/totrinnskontroll';

type Options = Omit<UseQueryOptions<ITotrinnskontroll | null>, 'queryKey' | 'queryFn'>;

export function useHentTotrinnskontroll(behandlingId: number, options?: Options) {
    return useQuery({
        queryKey: queryKeys.totrinnskontroll(behandlingId),
        queryFn: () => hentTotrinnskontroll(behandlingId),
        ...options,
    });
}
