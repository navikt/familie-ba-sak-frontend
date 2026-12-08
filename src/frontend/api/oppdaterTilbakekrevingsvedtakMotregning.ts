import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type {
    OppdaterTilbakekrevingsvedtakMotregningDTO,
    TilbakekrevingsvedtakMotregningDTO,
} from '@typer/tilbakekrevingsvedtakMotregning';

interface PathParams {
    behandlingId: BehandlingId;
}

export function oppdaterTilbakekrevingsvedtakMotregning(
    pathParams: PathParams,
    payload: OppdaterTilbakekrevingsvedtakMotregningDTO
) {
    const { behandlingId } = pathParams;
    return apiClient.patch<OppdaterTilbakekrevingsvedtakMotregningDTO, TilbakekrevingsvedtakMotregningDTO>({
        url: `/familie-ba-sak/api/behandling/${behandlingId}/tilbakekrevingsvedtak-motregning`,
        data: payload,
    });
}
