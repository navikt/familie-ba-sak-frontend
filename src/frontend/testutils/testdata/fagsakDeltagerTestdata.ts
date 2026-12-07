import { kjønnType } from '@navikt/familie-typer';
import { FagsakDeltagerRolle, type IFagsakDeltager } from '@typer/fagsakdeltager';
import { FAGSAK_ID } from './fagsakTestdata';

export function lagFagsakDeltager(fagsakDeltager: Partial<IFagsakDeltager> = {}): IFagsakDeltager {
    return {
        fagsakId: FAGSAK_ID,
        navn: 'Test Testersen',
        ident: '12345678910',
        rolle: FagsakDeltagerRolle.Forelder,
        kjønn: kjønnType.MANN,
        harTilgang: true,
        erEgenAnsatt: false,
        ...fagsakDeltager,
    };
}

export * as FagsakDeltagerTestdata from './fagsakDeltagerTestdata';
