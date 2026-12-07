import { validerBehandlingsresultat } from '@api/validerBehandlingsresultat';
import { queryKeys } from '@hooks/keys/queryKeys';
import { type UseQueryOptions, useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

type Options = Omit<UseQueryOptions<boolean>, 'queryKey' | 'queryFn'>;

export function useValiderBehandlingsresultat(behandlingId: BehandlingId, options?: Options) {
    return useQuery({
        queryKey: queryKeys.validerBehandlingsresultat(behandlingId),
        queryFn: () => validerBehandlingsresultat(behandlingId),
        ...options,
    });
}
