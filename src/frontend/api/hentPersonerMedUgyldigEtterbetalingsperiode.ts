import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';

export async function hentPersonerMedUgyldigEtterbetalingsperiode(behandlingId: BehandlingId): Promise<string[]> {
    return apiClient.get<void, string[]>({
        url: `/familie-ba-sak/api/behandlinger/${behandlingId}/personer-med-ugyldig-etterbetalingsperiode`,
    });
}
