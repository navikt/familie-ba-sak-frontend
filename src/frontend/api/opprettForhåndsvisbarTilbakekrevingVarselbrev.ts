import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';

export interface OpprettForhåndsvisTilbakekrevingVarselbrevRequest {
    fritekst: string;
}

export async function opprettForhåndsvisbarTilbakekrevingVarselbrev(
    behandlingId: BehandlingId,
    payload: OpprettForhåndsvisTilbakekrevingVarselbrevRequest
): Promise<string> {
    return apiClient.post<OpprettForhåndsvisTilbakekrevingVarselbrevRequest, string>({
        url: `/familie-ba-sak/api/tilbakekreving/${behandlingId}/forhandsvis-varselbrev`,
        data: { fritekst: payload.fritekst },
    });
}
