import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

export async function kopierVilkårFraSøkerTilBarna(behandlingId: BehandlingId) {
    return apiClient.post<null, IBehandling>({
        url: `/familie-ba-sak/api/vilkaarsvurdering/${behandlingId}/automatisk-fyll-ut-barnas-vilkaar`,
    });
}
