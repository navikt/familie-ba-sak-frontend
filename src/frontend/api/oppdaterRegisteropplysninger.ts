import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

export async function oppdaterRegisteropplysninger(behandlingId: BehandlingId): Promise<IBehandling> {
    return apiClient.get<void, IBehandling>({
        url: `/familie-ba-sak/api/person/oppdater-registeropplysninger/${behandlingId}`,
    });
}
