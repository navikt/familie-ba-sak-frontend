import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { BrevmottakerBehandling } from '@typer/brevmottaker';

export async function hentBrevmottakere(behandlingId: BehandlingId): Promise<BrevmottakerBehandling[]> {
    return apiClient.get<void, BrevmottakerBehandling[]>({
        url: `/familie-ba-sak/api/brevmottaker/${behandlingId}`,
    });
}
