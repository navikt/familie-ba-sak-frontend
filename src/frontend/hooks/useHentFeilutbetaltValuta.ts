import { hentFeilutbetaltValuta } from '@api/hentFeilutbetaltValuta';
import { queryKeys } from '@hooks/keys/queryKeys';
import { MetaKey } from '@hooks/meta/metaKey';
import { useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

export function useHentFeilutbetaltValuta(behandlingId: BehandlingId) {
    return useQuery({
        queryKey: queryKeys.feilutbetaltValuta(behandlingId),
        queryFn: () => hentFeilutbetaltValuta(behandlingId),
        meta: { [MetaKey.VIS_SYSTEMET_LASTER]: true },
    });
}
