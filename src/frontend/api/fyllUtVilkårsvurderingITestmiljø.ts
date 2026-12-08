import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';

export async function fyllUtVilkårsvurderingITestmiljø(behandlingId: BehandlingId) {
    return apiClient.put<undefined, string>({
        url: `/familie-ba-sak/api/preprod/${behandlingId}/fyll-ut-vilkarsvurdering`,
    });
}
