import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { IRestEndreBehandlendeEnhet } from '@typer/enhet';

export interface OppdaterBehandlendeEnhetPayload {
    enhetId: string;
    begrunnelse: string;
}

export async function oppdaterBehandlendeEnhet(behandlingId: BehandlingId, payload: OppdaterBehandlendeEnhetPayload) {
    return apiClient.put<IRestEndreBehandlendeEnhet, IBehandling>({
        data: payload,
        url: `/familie-ba-sak/api/arbeidsfordeling/${behandlingId}`,
    });
}
