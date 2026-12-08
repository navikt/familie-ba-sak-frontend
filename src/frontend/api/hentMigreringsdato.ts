import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';

export async function hentMigreringsdato(behandlingId: BehandlingId): Promise<string | null> {
    return apiClient.get<void, string | null>({
        url: `/familie-ba-sak/api/behandlinger/${behandlingId}/migreringsdato`,
    });
}
