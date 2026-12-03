import { hentAktivSettPåVent } from '@api/hentAktivSettPåVent';
import { queryKeys } from '@hooks/keys/queryKeys';
import { type UseQueryOptions, useQuery } from '@tanstack/react-query';
import type { ISettPåVent } from '@typer/behandling';

type Options = Omit<UseQueryOptions<ISettPåVent | null>, 'queryKey' | 'queryFn'>;

export function useHentAktivSettPåVent(behandlingId: number, options?: Options) {
    return useQuery({
        queryKey: queryKeys.aktivSettPåVent(behandlingId),
        queryFn: () => hentAktivSettPåVent(behandlingId),
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        ...options,
    });
}
