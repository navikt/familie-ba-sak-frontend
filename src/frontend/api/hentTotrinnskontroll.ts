import { apiClient } from '@api/client/apiClient';
import type { ITotrinnskontroll } from '@typer/totrinnskontroll';

export async function hentTotrinnskontroll(behandlingId: number): Promise<ITotrinnskontroll | null> {
    return apiClient.get<void, ITotrinnskontroll | null>({
        url: `/familie-ba-sak/api/totrinnskontroll/behandling/${behandlingId}`,
    });
}
