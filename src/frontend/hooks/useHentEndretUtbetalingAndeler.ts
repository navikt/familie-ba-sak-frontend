import { hentEndretUtbetalingAndeler } from '@api/hentEndretUtbetalingAndeler';
import { queryKeys } from '@hooks/keys/queryKeys';
import { MetaKey } from '@hooks/meta/metaKey';
import { useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

export function useHentEndretUtbetalingAndeler(behandlingId: BehandlingId) {
    return useQuery({
        queryKey: queryKeys.endretUtbetalingAndeler(behandlingId),
        queryFn: () => hentEndretUtbetalingAndeler(behandlingId),
        meta: { [MetaKey.VIS_SYSTEMET_LASTER]: true },
    });
}
