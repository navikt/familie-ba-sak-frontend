import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { IVedtaksperiodeMedBegrunnelser } from '@typer/vedtaksperiode';

export async function hentVedtaksperioder(behandlingId: BehandlingId): Promise<IVedtaksperiodeMedBegrunnelser[]> {
    return apiClient.get<void, IVedtaksperiodeMedBegrunnelser[]>({
        url: `/familie-ba-sak/api/vedtaksperioder/behandling/${behandlingId}/hent-vedtaksperioder`,
    });
}
