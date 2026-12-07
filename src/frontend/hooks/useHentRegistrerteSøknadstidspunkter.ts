import {
    hentRegistrerteSøknadstidspunkter,
    type RegistrertSøknadstidspunkt,
} from '@api/hentRegistrerteSøknadstidspunkter';
import { queryKeys } from '@hooks/keys/queryKeys';
import { type UseQueryOptions, useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

type Options = Omit<UseQueryOptions<RegistrertSøknadstidspunkt[]>, 'queryKey' | 'queryFn'>;

export function useHentRegistrerteSøknadstidspunkter(behandlingId: BehandlingId, options?: Options) {
    return useQuery({
        queryKey: queryKeys.registrerteSøknadstidspunkter(behandlingId),
        queryFn: () => hentRegistrerteSøknadstidspunkter(behandlingId),
        ...options,
    });
}
