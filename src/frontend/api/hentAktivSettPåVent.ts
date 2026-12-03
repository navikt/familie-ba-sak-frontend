import { apiClient } from '@api/client/apiClient';
import type { ISettPåVent } from '@typer/behandling';

export async function hentAktivSettPåVent(behandlingId: number): Promise<ISettPåVent | null> {
    return apiClient.get<void, ISettPåVent | null>({
        url: `/familie-ba-sak/api/sett-på-vent/behandling/${behandlingId}`,
    });
}
