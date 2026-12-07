import { hentMigreringsdato } from '@api/hentMigreringsdato';
import { queryKeys } from '@hooks/keys/queryKeys';
import { useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

export function useHentMigreringsdato(behandlingId: BehandlingId) {
    return useQuery({
        queryKey: queryKeys.migreringsdato(behandlingId),
        queryFn: () => hentMigreringsdato(behandlingId),
    });
}
