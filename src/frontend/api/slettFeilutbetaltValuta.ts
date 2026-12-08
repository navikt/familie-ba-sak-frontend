import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { IRestFeilutbetaltValuta } from '@typer/eøs-feilutbetalt-valuta';

export async function slettFeilutbetaltValuta(behandlingId: BehandlingId, feilutbetaltValutaId: number) {
    return apiClient.delete<void, IRestFeilutbetaltValuta[]>({
        url: `/familie-ba-sak/api/feilutbetalt-valuta/behandling/${behandlingId}/periode/${feilutbetaltValutaId}`,
    });
}
