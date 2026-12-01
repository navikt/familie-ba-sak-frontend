import {
    type BehandlingKategori,
    type BehandlingUnderkategori,
    type IBehandlingstema,
    kodeTilBehandlingKategoriMap,
    kodeTilBehandlingUnderkategoriMap,
    tilBehandlingstema,
} from './behandlingstema';
import type { IPar } from './common';
import type { INavnOgIdent, TilknyttetBehandling } from './manuell-journalføring';
import type { Saksbehandler } from './saksbehandler';

export interface IFinnOppgaveRequest {
    behandlingstema?: string;
    behandlingstype?: string;
    oppgavetype?: string;
    enhet?: string;
    journalpostId?: string;
    opprettetFomTidspunkt?: string;
    opprettetTomTidspunkt?: string;
    fristFomDato?: string;
    fristTomDato?: string;
    aktivFomDato?: string;
    aktivTomDato?: string;
    tilordnetRessurs?: string;
    tildeltRessurs?: boolean;
    limit?: number;
    offset?: number;
}

export interface IHentOppgaveDto {
    antallTreffTotalt: number;
    oppgaver: IOppgave[];
}

export interface IOppgave {
    id: string;
    identer?: IOppgaveIdent[];
    tildeltEnhetsnr: string;
    journalpostId: string;
    saksreferanse: string;
    aktoerId: string;
    behandlingstema: string;
    behandlingstype: string;
    beskrivelse: string;
    fristFerdigstillelse: string;
    oppgavetype: string;
    opprettetTidspunkt: string;
    prioritet: string;
    status: string;
    tilordnetRessurs?: string;
}

export interface IOppgaveIdent {
    ident: string;
    gruppe: IdentGruppe;
}

export enum IdentGruppe {
    AKTOERID = 'AKTOERID',
    FOLKEREGISTERIDENT = 'FOLKEREGISTERIDENT',
    NPID = 'NPID',
    ORGNR = 'ORGNR',
    SAMHANDLERNR = 'SAMHANDLERNR',
}

export enum EnhetFilter {
    VELG = 'VELG',
    E2103 = 'E2103',
    E4806 = 'E4806',
    E4820 = 'E4820',
    E4833 = 'E4833',
    E4842 = 'E4842',
    E4817 = 'E4817',
}

export const enhetFilter: Record<EnhetFilter, IPar> = {
    VELG: { id: 'VELG', navn: 'Velg' },
    E2103: { id: 'E2103', navn: '2103 Vikafossen' },
    E4806: { id: 'E4806', navn: '4806 Drammen' },
    E4820: { id: 'E4820', navn: '4820 Vadsø' },
    E4833: { id: 'E4833', navn: '4833 Oslo' },
    E4842: { id: 'E4842', navn: '4842 Stord' },
    E4817: { id: 'E4817', navn: '4817 Steinkjer' },
};

export enum SaksbehandlerFilter {
    INNLOGGET = 'INNLOGGET',
    ALLE = 'ALLE',
    FORDELTE = 'FORDELTE',
    UFORDELTE = 'UFORDELTE',
}

export const saksbehandlerFilter = (saksbehandler: Saksbehandler): Record<SaksbehandlerFilter, IPar> => ({
    INNLOGGET: { id: 'INNLOGGET', navn: saksbehandler.displayName },
    ALLE: { id: 'ALLE', navn: 'Alle' },
    FORDELTE: { id: 'FORDELTE', navn: 'Fordelte' },
    UFORDELTE: { id: 'UFORDELTE', navn: 'Ufordelte' },
});

export enum BehandlingstemaFilter {
    ALLE = 'ALLE',
    ab0270 = 'ab0270',
    ab0180 = 'ab0180',
    ab0096 = 'ab0096',
    ab0058 = 'ab0058',
    ab0437 = 'ab0437',
}

export const behandlingstemaFilter: Record<BehandlingstemaFilter, IPar> = {
    ALLE: { id: 'ALLE', navn: 'Alle' },
    ab0270: { id: 'ab0270', navn: 'Uspesifisert' },
    ab0180: { id: 'ab0180', navn: 'Ordinær' },
    ab0096: { id: 'ab0096', navn: 'Utvidet' },
    ab0058: { id: 'ab0058', navn: 'EØS' },
    ab0437: { id: 'ab0437', navn: 'Institusjon' },
};

export enum BehandlingstypeFilter {
    ALLE = 'ALLE',
    ae0106 = 'ae0106',
    ae0161 = 'ae0161',
    ae0118 = 'ae0118',
    ae0120 = 'ae0120',
    ae0058 = 'ae0058',
}

export const behandlingstypeFilter: Record<BehandlingstypeFilter, IPar> = {
    ALLE: { id: 'ALLE', navn: 'Alle' },
    ae0118: { id: 'ae0118', navn: 'Nasjonal' },
    ae0120: { id: 'ae0120', navn: 'EØS' },
    ae0106: { id: 'ae0106', navn: 'Utland' },
    ae0161: { id: 'ae0161', navn: 'Tilbakekreving' },
    ae0058: { id: 'ae0058', navn: 'Klage' },
};

export enum OppgavetypeFilter {
    ALLE = 'ALLE',
    RETUR = 'RETUR',
    BEH_SAK = 'BEH_SAK',
    BEH_SED = 'BEH_SED',
    BEH_UND_VED = 'BEH_UND_VED',
    FDR = 'FDR',
    FDR_SED = 'FDR_SED',
    FREM = 'FREM',
    GEN = 'GEN',
    GOD_VED = 'GOD_VED',
    INNH_DOK = 'INNH_DOK',
    JFR = 'JFR',
    JFR_UT = 'JFR_UT',
    KONT_BRUK = 'KONT_BRUK',
    KON_UTG_SCA_DOK = 'KON_UTG_SCA_DOK',
    SVAR_IK_MOT = 'SVAR_IK_MOT',
    VUR = 'VUR',
    VURD_HENV = 'VURD_HENV',
    VURD_LIVS = 'VURD_LIVS',
    VUR_KONS_YTE = 'VUR_KONS_YTE',
    VUR_SVAR = 'VUR_SVAR',
}

export const oppgaveTypeFilter: Record<OppgavetypeFilter, IPar> = {
    ALLE: { id: 'ALLE', navn: 'Alle' },
    RETUR: { id: 'RETUR', navn: 'Behandle returpost' },
    BEH_SAK: { id: 'BEH_SAK', navn: 'Behandle sak' },
    BEH_SED: { id: 'BEH_SED', navn: 'Behandle SED' },
    BEH_UND_VED: { id: 'BEH_UND_VED', navn: 'Behandle underkjent vedtak' },
    FDR: { id: 'FDR', navn: 'Fordeling' },
    FDR_SED: { id: 'FDR_SED', navn: 'Fordeling SED' },
    FREM: { id: 'FREM', navn: 'Fremlegg' },
    GEN: { id: 'GEN', navn: 'Generell' },
    GOD_VED: { id: 'GOD_VED', navn: 'Godkjenne vedtak' },
    INNH_DOK: { id: 'INNH_DOK', navn: 'Innhent dokumentasjon' },
    JFR: { id: 'JFR', navn: 'Journalføring' },
    JFR_UT: { id: 'JFR_UT', navn: 'Journalføring utgående' },
    KONT_BRUK: { id: 'KONT_BRUK', navn: 'Kontakt bruker' },
    KON_UTG_SCA_DOK: { id: 'KON_UTG_SCA_DOK', navn: 'Kontroller utgående skannet dokument' },
    SVAR_IK_MOT: { id: 'SVAR_IK_MOT', navn: 'Svar ikke mottatt' },
    VUR: { id: 'VUR', navn: 'Vurder dokument' },
    VURD_HENV: { id: 'VURD_HENV', navn: 'Vurder henvendelse' },
    VURD_LIVS: { id: 'VURD_LIVS', navn: 'Vurder livshendelse' },
    VUR_KONS_YTE: { id: 'VUR_KONS_YTE', navn: 'Vurder konsekvens for ytelse' },
    VUR_SVAR: { id: 'VUR_SVAR', navn: 'Vurder svar' },
};

export enum PrioritetFilter {
    ALLE = 'ALLE',
    NORM = 'Normal',
    HOY = 'Høy',
    LAV = 'Lav',
    KRITISK = 'Kritisk',
}

export interface IRestLukkOppgaveOgKnyttJournalpost {
    journalpostId: string;
    tilknyttedeBehandlinger: TilknyttetBehandling[];
    opprettOgKnyttTilNyBehandling: boolean;
    bruker?: INavnOgIdent;
    datoMottatt?: string;
    navIdent: string;
    kategori: BehandlingKategori | null;
    underkategori: BehandlingUnderkategori | null;
}

export function finnBehandlingstemaFraOppgave(oppgave: IOppgave): IBehandlingstema | undefined {
    const { behandlingstema: gjelder, behandlingstype } = oppgave;
    return gjelder in kodeTilBehandlingUnderkategoriMap && behandlingstype in kodeTilBehandlingKategoriMap
        ? tilBehandlingstema(kodeTilBehandlingKategoriMap[behandlingstype], kodeTilBehandlingUnderkategoriMap[gjelder])
        : undefined;
}

export function hentBehandlingstypenavn(oppgave: IOppgave): string {
    if (!oppgave.behandlingstype) {
        return 'Ikke satt';
    }
    return behandlingstypeFilter[oppgave.behandlingstype as BehandlingstypeFilter]?.navn ?? oppgave.behandlingstype;
}

export function hentOppgavetypenavn(oppgave: IOppgave): string {
    if (!oppgave.oppgavetype) {
        return 'Ukjent';
    }
    return oppgaveTypeFilter[oppgave.oppgavetype as OppgavetypeFilter]?.navn ?? oppgave.oppgavetype;
}

export function hentBehandlingstemanavn(oppgave: IOppgave): string {
    if (!oppgave.behandlingstema) {
        return 'Ikke satt';
    }
    return behandlingstemaFilter[oppgave.behandlingstema as BehandlingstemaFilter]?.navn ?? oppgave.behandlingstema;
}

export function hentPrioritetsnavn(oppgave: IOppgave): string {
    if (!oppgave.prioritet) {
        return 'Ukjent';
    }
    return PrioritetFilter[oppgave.prioritet as keyof typeof PrioritetFilter] ?? oppgave.prioritet;
}

export function hentEnhetsnavn(oppgave: IOppgave): string {
    if (!oppgave.tildeltEnhetsnr) {
        return 'Ukjent';
    }
    return enhetFilter[`E${oppgave.tildeltEnhetsnr}` as EnhetFilter]?.navn ?? oppgave.tildeltEnhetsnr;
}

/**
 * - Oppgaver tilknyttet barnetrygd opererer kun med folkeregisterident.
 * - Unntaket er journalføringsoppgaver, dette er de eneste typen som potensielt ikke har ident.
 * - Alle saksbehandlere har tilgang på en identløs journalføringsoppgave.
 * - Oppgaver med aktør ID har alltid en tilsvarende folkeregisterident. Feltet aktoerId kan også ignoreres.
 */
export function hentFolkeregisterident(oppgave: IOppgave): string | undefined {
    return oppgave.identer?.find(ident => ident.gruppe === IdentGruppe.FOLKEREGISTERIDENT)?.ident;
}
