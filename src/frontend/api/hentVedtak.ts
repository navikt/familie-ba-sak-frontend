import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { IVedtakForBehandling } from '@typer/vedtak';

export async function hentVedtak(behandlingId: BehandlingId): Promise<IVedtakForBehandling | null> {
    return apiClient.get<void, IVedtakForBehandling | null>({
        url: `/familie-ba-sak/api/vedtak/behandling/${behandlingId}`,
    });
}
