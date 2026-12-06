import { apiClient } from '@api/client/apiClient';
import type { Utbetalingsperiode } from '@typer/vedtaksperiode';

export async function hentUtbetalingsperioder(behandlingId: number): Promise<Utbetalingsperiode[]> {
    return apiClient.get<void, Utbetalingsperiode[]>({
        url: `/familie-ba-sak/api/behandlinger/${behandlingId}/utbetalingsperioder`,
    });
}
