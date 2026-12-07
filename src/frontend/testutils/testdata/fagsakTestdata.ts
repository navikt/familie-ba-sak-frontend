import { BehandlingKategori, BehandlingUnderkategori } from '@typer/behandlingstema';
import { FagsakId, FagsakStatus, FagsakType, type IMinimalFagsak } from '@typer/fagsak';
import { BehandlingTestdata } from './behandlingTestdata';

export const FAGSAK_ID = FagsakId.fra(1);
export const ANNEN_FAGSAK_ID = FagsakId.fra(FAGSAK_ID + 1);

export function lagFagsak(fagsak: Partial<IMinimalFagsak> = {}): IMinimalFagsak {
    return {
        id: FAGSAK_ID,
        fagsakeier: '12345678910',
        opprettetTidspunkt: '2020-09-19T09:08:56.8',
        saksnummer: '1234',
        status: FagsakStatus.LØPENDE,
        søkerFødselsnummer: '12345678910',
        underBehandling: false,
        løpendeKategori: BehandlingKategori.NASJONAL,
        løpendeUnderkategori: BehandlingUnderkategori.ORDINÆR,
        fagsakType: FagsakType.NORMAL,
        institusjon: undefined,
        finnesStrengtFortroligPersonIFagsak: false,
        migreringsdato: '',
        behandlinger: [BehandlingTestdata.lagVisningBehandling()],
        ...fagsak,
    };
}

export * as FagsakTestdata from './fagsakTestdata';
