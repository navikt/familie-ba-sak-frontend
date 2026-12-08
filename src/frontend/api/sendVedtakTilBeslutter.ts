import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface Parameters {
    behandlingId: BehandlingId;
    behandlendeEnhet: string;
}

export async function sendVedtakTilBeslutter(parameters: Parameters): Promise<IBehandling> {
    const { behandlingId, behandlendeEnhet } = parameters;
    return apiClient.post<void, IBehandling>({
        url: `/familie-ba-sak/api/behandlinger/${behandlingId}/steg/send-til-beslutter?behandlendeEnhet=${behandlendeEnhet}`,
    });
}
