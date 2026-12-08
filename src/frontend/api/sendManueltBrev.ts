import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { IManueltBrevRequestPåBehandling } from '@typer/dokument';

export async function sendManueltBrev(
    behandlingId: BehandlingId,
    payload: IManueltBrevRequestPåBehandling
): Promise<IBehandling> {
    return apiClient.post<IManueltBrevRequestPåBehandling, IBehandling>({
        url: `/familie-ba-sak/api/dokument/send-brev/${behandlingId}`,
        data: payload,
    });
}
