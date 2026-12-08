import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';

import type { IsoDatoString } from '@utils/dato';

export async function hentEndringstidspunkt(behandlingId: BehandlingId): Promise<IsoDatoString> {
    return apiClient.get<void, IsoDatoString>({
        url: `/familie-ba-sak/api/behandlinger/${behandlingId}/endringstidspunkt`,
    });
}
