import { hentManglendeMerkinger } from '@api/hentManglendeMerkinger';
import { queryKeys } from '@hooks/keys/queryKeys';
import { useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

export function useHentManglendeMerkinger(behandlingId: BehandlingId) {
    return useQuery({
        queryKey: queryKeys.manglendeMerkinger(behandlingId),
        queryFn: () => hentManglendeMerkinger(behandlingId),
    });
}
