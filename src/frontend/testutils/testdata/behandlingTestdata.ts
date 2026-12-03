import type { VisningBehandling } from '@sider/Fagsak/Saksoversikt/visningBehandling';
import {
    BehandlingId,
    BehandlingResultat,
    BehandlingStatus,
    BehandlingSteg,
    Behandlingstype,
    BehandlingÅrsak,
    type IBehandling,
} from '@typer/behandling';
import { BehandlingKategori, BehandlingUnderkategori } from '@typer/behandlingstema';
import type { NoBrand } from '@typer/brand';
import { FagsakId } from '@typer/fagsak';
import { FAGSAK_ID } from './fagsakTestdata';

export const BEHANDLING_ID = BehandlingId.fra(1);
export const ANNEN_BEHANDLING_ID = BehandlingId.fra(BEHANDLING_ID + 1);

export function lagVisningBehandling(visningBehandling?: Partial<VisningBehandling>): VisningBehandling {
    return {
        behandlingId: BEHANDLING_ID,
        opprettetTidspunkt: '2025-10-22T12:00:00.00',
        aktivertTidspunkt: '2025-10-22T12:00:00.00',
        kategori: BehandlingKategori.NASJONAL,
        underkategori: BehandlingUnderkategori.ORDINÆR,
        aktiv: true,
        årsak: BehandlingÅrsak.SØKNAD,
        type: Behandlingstype.FØRSTEGANGSBEHANDLING,
        status: BehandlingStatus.AVSLUTTET,
        resultat: BehandlingResultat.INNVILGET,
        ...visningBehandling,
    };
}

export function lagBehandling(behandling: Partial<NoBrand<IBehandling>> = {}): IBehandling {
    const { behandlingId = BEHANDLING_ID, fagsakId = FAGSAK_ID, ...resten } = behandling;
    return {
        arbeidsfordelingPåBehandling: {
            behandlendeEnhetId: '4833',
            behandlendeEnhetNavn: 'Oslo',
            manueltOverstyrt: false,
        },
        endretAv: 'Sak Saksbehanlder',
        kategori: BehandlingKategori.NASJONAL,
        underkategori: BehandlingUnderkategori.ORDINÆR,
        opprettetTidspunkt: '2025-01-01T13:00:00.000',
        personResultater: [],
        personer: [],
        resultat: BehandlingResultat.IKKE_VURDERT,
        status: BehandlingStatus.UTREDES,
        steg: BehandlingSteg.REGISTRERE_SØKNAD,
        stegTilstand: [],
        søknadsgrunnlag: undefined,
        type: Behandlingstype.FØRSTEGANGSBEHANDLING,
        utbetalingsperioder: [],
        endretUtbetalingAndeler: [],
        personerMedAndelerTilkjentYtelse: [],
        årsak: BehandlingÅrsak.SØKNAD,
        skalBehandlesAutomatisk: false,
        aktivSettPåVent: undefined,
        søknadMottattDato: undefined,
        kompetanser: [],
        utenlandskePeriodebeløp: [],
        valutakurser: [],
        vurderingsstrategiForValutakurser: null,
        manglendeSvalbardmerking: [],
        manglendeFinnmarkmerking: undefined,
        ...resten,
        behandlingId: BehandlingId.fra(behandlingId),
        fagsakId: FagsakId.fra(fagsakId),
    };
}

export * as BehandlingTestdata from './behandlingTestdata';
