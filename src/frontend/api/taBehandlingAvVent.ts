import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

export async function taBehandlingAvVent(behandlingId: BehandlingId): Promise<IBehandling> {
    return apiClient.put<undefined, IBehandling>({
        url: `/familie-ba-sak/api/sett-på-vent/${behandlingId}/fortsettbehandling`,
    });
}
