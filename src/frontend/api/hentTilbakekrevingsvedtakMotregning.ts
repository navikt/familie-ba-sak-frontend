import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { TilbakekrevingsvedtakMotregningDTO } from '@typer/tilbakekrevingsvedtakMotregning';

export async function hentTilbakekrevingsvedtakMotregning(
    behandlingId: BehandlingId
): Promise<TilbakekrevingsvedtakMotregningDTO | null> {
    return apiClient.get<void, TilbakekrevingsvedtakMotregningDTO | null>({
        url: `/familie-ba-sak/api/behandling/${behandlingId}/tilbakekrevingsvedtak-motregning`,
    });
}
