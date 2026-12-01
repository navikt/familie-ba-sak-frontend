import {
    BehandlingstemaFilter,
    BehandlingstypeFilter,
    EnhetFilter,
    OppgavetypeFilter,
    SaksbehandlerFilter,
} from '@typer/oppgave';
import type { Saksbehandler } from '@typer/saksbehandler';
import { LocalStorage, LocalStorageKeyFactory } from '@utils/localStorage';

import { DATOFILTRE, Filter } from './filter';
import { erGyldigDato, lagValideringer } from './validering';

export interface Filterverdier {
    [Filter.REGISTRERT_DATO]: string;
    [Filter.OPPGAVETYPE]: string;
    [Filter.BEHANDLINGSTEMA]: string;
    [Filter.BEHANDLINGSTYPE]: string;
    [Filter.FRIST]: string;
    [Filter.ENHET]: string;
    [Filter.SAKSBEHANDLER]: string;
}

export const FILTER_STANDARDVERDIER: Filterverdier = {
    [Filter.REGISTRERT_DATO]: '',
    [Filter.OPPGAVETYPE]: OppgavetypeFilter.ALLE,
    [Filter.BEHANDLINGSTEMA]: BehandlingstemaFilter.ALLE,
    [Filter.BEHANDLINGSTYPE]: BehandlingstypeFilter.ALLE,
    [Filter.FRIST]: '',
    [Filter.ENHET]: EnhetFilter.VELG,
    [Filter.SAKSBEHANDLER]: SaksbehandlerFilter.ALLE,
};

function lagFilterverdier(hentVerdi: (filter: Filter) => string | null, saksbehandler: Saksbehandler): Filterverdier {
    const valideringer = lagValideringer(saksbehandler);

    function hentGyldigVerdi(filter: Filter): string {
        const verdi = hentVerdi(filter);
        return verdi !== null && valideringer[filter](verdi) ? verdi : FILTER_STANDARDVERDIER[filter];
    }

    return {
        [Filter.REGISTRERT_DATO]: hentGyldigVerdi(Filter.REGISTRERT_DATO),
        [Filter.OPPGAVETYPE]: hentGyldigVerdi(Filter.OPPGAVETYPE),
        [Filter.BEHANDLINGSTEMA]: hentGyldigVerdi(Filter.BEHANDLINGSTEMA),
        [Filter.BEHANDLINGSTYPE]: hentGyldigVerdi(Filter.BEHANDLINGSTYPE),
        [Filter.FRIST]: hentGyldigVerdi(Filter.FRIST),
        [Filter.ENHET]: hentGyldigVerdi(Filter.ENHET),
        [Filter.SAKSBEHANDLER]: hentGyldigVerdi(Filter.SAKSBEHANDLER),
    };
}

export function harFilterverdierIURL(searchParams: URLSearchParams): boolean {
    return Object.values(Filter).some(filter => searchParams.has(filter));
}

export function hentFilterverdierFraURL(searchParams: URLSearchParams, saksbehandler: Saksbehandler): Filterverdier {
    return lagFilterverdier(filter => searchParams.get(filter), saksbehandler);
}

export function hentFilterverdierFraLocalStorage(saksbehandler: Saksbehandler): Filterverdier {
    return lagFilterverdier(filter => LocalStorage.get(LocalStorageKeyFactory.oppgavefilter(filter)), saksbehandler);
}

function erUfullstendigDato(filter: Filter, verdi: string): boolean {
    return DATOFILTRE.includes(filter) && verdi !== '' && !erGyldigDato(verdi);
}

export function lagreFilterverdiILocalStorage(filter: Filter, verdi: string) {
    if (erUfullstendigDato(filter, verdi)) {
        return;
    }
    LocalStorage.set(LocalStorageKeyFactory.oppgavefilter(filter), verdi);
}

export function lagreFilterverdierILocalStorage(filterverdier: Filterverdier) {
    for (const filter of Object.values(Filter)) {
        lagreFilterverdiILocalStorage(filter, filterverdier[filter]);
    }
}

function settFilterverdiISøkeparametere(searchParams: URLSearchParams, filter: Filter, verdi: string) {
    if (erUfullstendigDato(filter, verdi)) {
        return;
    }
    if (verdi === FILTER_STANDARDVERDIER[filter]) {
        searchParams.delete(filter);
    } else {
        searchParams.set(filter, verdi);
    }
}

export function settFilterverdierISøkeparametere(searchParams: URLSearchParams, filterverdier: Filterverdier) {
    for (const filter of Object.values(Filter)) {
        settFilterverdiISøkeparametere(searchParams, filter, filterverdier[filter]);
    }
}
