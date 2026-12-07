import { hentTotrinnskontroll } from '@api/hentTotrinnskontroll';
import { queryKeys } from '@hooks/keys/queryKeys';
import { type UseQueryOptions, useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';
import type { ITotrinnskontroll } from '@typer/totrinnskontroll';

type Options = Omit<UseQueryOptions<ITotrinnskontroll | null>, 'queryKey' | 'queryFn'>;

export function useHentTotrinnskontroll(behandlingId: BehandlingId, options?: Options) {
    return useQuery({
        queryKey: queryKeys.totrinnskontroll(behandlingId),
        queryFn: () => hentTotrinnskontroll(behandlingId),
        ...options,
    });
}
