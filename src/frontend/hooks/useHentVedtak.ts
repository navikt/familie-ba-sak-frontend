import { hentVedtak } from '@api/hentVedtak';
import { queryKeys } from '@hooks/keys/queryKeys';
import { MetaKey } from '@hooks/meta/metaKey';
import { useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

export function useHentVedtak(behandlingId: BehandlingId) {
    return useQuery({
        queryKey: queryKeys.vedtak(behandlingId),
        queryFn: () => hentVedtak(behandlingId),
        meta: { [MetaKey.VIS_SYSTEMET_LASTER]: true },
    });
}
