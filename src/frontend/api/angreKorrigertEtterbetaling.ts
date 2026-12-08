import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { IRestKorrigertEtterbetaling } from '@typer/vedtak';

export async function angreKorrigertEtterbetaling(behandlingId: BehandlingId) {
    return apiClient.patch<null, IRestKorrigertEtterbetaling | null>({
        url: `/familie-ba-sak/api/korrigertetterbetaling/behandling/${behandlingId}`,
    });
}
