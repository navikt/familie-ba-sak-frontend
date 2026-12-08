import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';

export async function validerBehandlingsresultat(behandlingId: BehandlingId): Promise<boolean> {
    return apiClient.get<void, boolean>({
        url: `/familie-ba-sak/api/behandlinger/${behandlingId}/steg/behandlingsresultat/valider`,
    });
}
