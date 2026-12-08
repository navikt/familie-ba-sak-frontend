import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { ITotrinnskontroll } from '@typer/totrinnskontroll';

export async function hentTotrinnskontroll(behandlingId: BehandlingId): Promise<ITotrinnskontroll | null> {
    return apiClient.get<void, ITotrinnskontroll | null>({
        url: `/familie-ba-sak/api/totrinnskontroll/behandling/${behandlingId}`,
    });
}
