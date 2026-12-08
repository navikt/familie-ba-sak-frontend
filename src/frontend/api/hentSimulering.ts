import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { ISimuleringDTO } from '@typer/simulering';

export async function hentSimulering(behandlingId: BehandlingId): Promise<ISimuleringDTO> {
    return apiClient.get<void, ISimuleringDTO>({
        url: `/familie-ba-sak/api/behandlinger/${behandlingId}/simulering`,
    });
}
