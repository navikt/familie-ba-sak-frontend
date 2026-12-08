import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

export async function opprettEndretUtbetalingAndel(behandlingId: BehandlingId) {
    return apiClient.post<void, IBehandling>({
        url: `/familie-ba-sak/api/endretutbetalingandel/${behandlingId}`,
    });
}
