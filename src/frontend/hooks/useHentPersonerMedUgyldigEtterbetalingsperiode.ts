import { hentPersonerMedUgyldigEtterbetalingsperiode } from '@api/hentPersonerMedUgyldigEtterbetalingsperiode';
import { queryKeys } from '@hooks/keys/queryKeys';
import { type UseQueryOptions, useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

type Options = Omit<UseQueryOptions<string[]>, 'queryKey' | 'queryFn'>;

export function useHentPersonerMedUgyldigEtterbetalingsperiode(behandlingId: BehandlingId, options?: Options) {
    return useQuery({
        queryKey: queryKeys.personerMedUgyldigEtterbetalingsperiode(behandlingId),
        queryFn: () => hentPersonerMedUgyldigEtterbetalingsperiode(behandlingId),
        ...options,
    });
}
