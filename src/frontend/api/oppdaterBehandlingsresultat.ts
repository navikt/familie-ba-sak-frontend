import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

export async function oppdaterBehandlingsresultat(behandlingId: BehandlingId): Promise<IBehandling> {
    return apiClient.post<void, IBehandling>({
        url: `/familie-ba-sak/api/behandlinger/${behandlingId}/steg/behandlingsresultat`,
    });
}
