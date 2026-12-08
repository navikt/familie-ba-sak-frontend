import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { IManueltBrevRequestPåBehandling } from '@typer/dokument';

interface PathParams {
    behandlingId: BehandlingId;
}

export async function opprettManueltBrevPdf({ behandlingId }: PathParams, payload: IManueltBrevRequestPåBehandling) {
    return apiClient.post<IManueltBrevRequestPåBehandling, string>({
        data: payload,
        url: `/familie-ba-sak/api/dokument/forhaandsvis-brev/${behandlingId}`,
    });
}
