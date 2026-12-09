import { BehandlingId } from '@typer/behandling';
import { FagsakId } from '@typer/fagsak';

export function hentBehandlingIdFraParams(params: { behandlingId: string }): BehandlingId {
    return BehandlingId.fra(Number(params.behandlingId));
}

export function hentFagsakIdFraParams(params: { fagsakId: string }): FagsakId {
    return FagsakId.fra(Number(params.fagsakId));
}
