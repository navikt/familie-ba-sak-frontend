import { hentUtbetalingsperioder } from '@api/hentUtbetalingsperioder';
import { queryKeys } from '@hooks/keys/queryKeys';
import { MetaKey } from '@hooks/meta/metaKey';
import { useSkalObfuskereData } from '@hooks/useSkalObfuskereData';
import { useQuery } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';
import { obfuskerUtbetalingsperioder } from '@utils/obfuskerData';

export function useHentUtbetalingsperioder(behandlingId: BehandlingId) {
    const skalObfuskereData = useSkalObfuskereData();
    return useQuery({
        queryKey: queryKeys.utbetalingsperioder(behandlingId),
        queryFn: () => hentUtbetalingsperioder(behandlingId),
        select: utbetalingsperioder =>
            skalObfuskereData ? obfuskerUtbetalingsperioder(utbetalingsperioder) : utbetalingsperioder,
        meta: { [MetaKey.VIS_SYSTEMET_LASTER]: true },
    });
}
