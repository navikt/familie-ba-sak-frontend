import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';

interface PathParams {
    behandlingId: BehandlingId;
}

export function slettTilbakekrevingsvedtakMotregning(pathParams: PathParams) {
    const { behandlingId } = pathParams;
    return apiClient.delete<void, null>({
        url: `/familie-ba-sak/api/behandling/${behandlingId}/tilbakekrevingsvedtak-motregning`,
    });
}
