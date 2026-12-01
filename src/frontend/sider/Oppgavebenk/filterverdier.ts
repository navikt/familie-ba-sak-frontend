import {
    BehandlingstypeFilter,
    EnhetFilter,
    GjelderFilter,
    OppgavetypeFilter,
    SaksbehandlerFilter,
} from '@typer/oppgave';
import type { Saksbehandler } from '@typer/saksbehandler';
import { LocalStorage, LocalStorageKeyFactory } from '@utils/localStorage';

import { Filter } from './filter';
import { migrerGamleSøkeparametere } from './form/migrering';
import { lagValideringer } from './form/validering';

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
    [Filter.BEHANDLINGSTEMA]: GjelderFilter.ALLE,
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
    const migrerteSøkeparametere = migrerGamleSøkeparametere(searchParams);
    return Object.values(Filter).some(filter => migrerteSøkeparametere.has(filter));
}

export function hentFilterverdierFraURL(searchParams: URLSearchParams, saksbehandler: Saksbehandler): Filterverdier {
    const migrerteSøkeparametere = migrerGamleSøkeparametere(searchParams);
    return lagFilterverdier(filter => migrerteSøkeparametere.get(filter), saksbehandler);
}

export function hentFilterverdierFraLocalStorage(saksbehandler: Saksbehandler): Filterverdier {
    return lagFilterverdier(filter => LocalStorage.get(LocalStorageKeyFactory.oppgavefilter(filter)), saksbehandler);
}
