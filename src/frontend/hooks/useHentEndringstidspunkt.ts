import { hentEndringstidspunkt } from '@api/hentEndringstidspunkt';
import { queryKeys } from '@hooks/keys/queryKeys';
import { useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

export function useHentEndringstidspunkt(behandlingId: BehandlingId) {
    return useQuery({
        queryKey: queryKeys.endringstidspunkt(behandlingId),
        queryFn: () => hentEndringstidspunkt(behandlingId),
    });
}
