import { hentKorrigertVedtak } from '@api/hentKorrigertVedtak';
import { queryKeys } from '@hooks/keys/queryKeys';
import { MetaKey } from '@hooks/meta/metaKey';
import { useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

export function useHentKorrigertVedtak(behandlingId: BehandlingId) {
    return useQuery({
        queryKey: queryKeys.korrigertVedtak(behandlingId),
        queryFn: () => hentKorrigertVedtak(behandlingId),
        meta: { [MetaKey.VIS_SYSTEMET_LASTER]: true },
    });
}
