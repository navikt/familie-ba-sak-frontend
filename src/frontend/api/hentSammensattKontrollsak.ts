import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { IRestSammensattKontrollsak } from '@typer/sammensatt-kontrollsak';

export async function hentSammensattKontrollsak(
    behandlingId: BehandlingId
): Promise<IRestSammensattKontrollsak | null> {
    return apiClient.get<void, IRestSammensattKontrollsak | null>({
        url: `/familie-ba-sak/api/sammensatt-kontrollsak/${behandlingId}`,
    });
}
