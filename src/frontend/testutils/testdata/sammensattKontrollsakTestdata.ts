import type { IRestOpprettSammensattKontrollsak, IRestSammensattKontrollsak } from '@typer/sammensatt-kontrollsak';

import { BEHANDLING_ID } from './behandlingTestdata';

export function lagSammensattKontrollsak(
    sammensattKontrollsak?: Partial<IRestSammensattKontrollsak>
): IRestSammensattKontrollsak {
    return {
        id: 1,
        behandlingId: BEHANDLING_ID,
        fritekst: 'Fritekst for sammensatt kontrollsak',
        ...sammensattKontrollsak,
    };
}

export function lagOpprettSammensattKontrollsak(
    opprettSammensattKontrollsak?: Partial<IRestOpprettSammensattKontrollsak>
): IRestOpprettSammensattKontrollsak {
    return {
        behandlingId: BEHANDLING_ID,
        fritekst: 'Fritekst for sammensatt kontrollsak',
        ...opprettSammensattKontrollsak,
    };
}

export * as SammensattKontrollsakTestdata from './sammensattKontrollsakTestdata';
