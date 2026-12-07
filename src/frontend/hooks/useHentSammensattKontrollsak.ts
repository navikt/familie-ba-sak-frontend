import { hentSammensattKontrollsak } from '@api/hentSammensattKontrollsak';
import { queryKeys } from '@hooks/keys/queryKeys';
import { useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

export function useHentSammensattKontrollsak(behandlingId: BehandlingId) {
    return useQuery({
        queryKey: queryKeys.sammensattKontrollsak(behandlingId),
        queryFn: () => hentSammensattKontrollsak(behandlingId),
    });
}
