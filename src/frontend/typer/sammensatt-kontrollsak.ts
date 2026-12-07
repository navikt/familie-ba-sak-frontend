import type { BehandlingId } from './behandling';

export interface IRestSammensattKontrollsak {
    id: number;
    behandlingId: BehandlingId;
    fritekst: string;
}

export interface IRestOpprettSammensattKontrollsak {
    behandlingId: BehandlingId;
    fritekst: string;
}
