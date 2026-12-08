import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

export interface OppdaterEndringstidspunktPayload {
    overstyrtEndringstidspunkt: string;
    behandlingId: BehandlingId;
}

export async function oppdaterEndringstidspunkt(
    endringstidspunkt: string,
    behandlingId: BehandlingId
): Promise<IBehandling> {
    return apiClient.put<OppdaterEndringstidspunktPayload, IBehandling>({
        url: `/familie-ba-sak/api/vedtaksperioder/endringstidspunkt`,
        data: {
            overstyrtEndringstidspunkt: endringstidspunkt,
            behandlingId: behandlingId,
        },
    });
}
