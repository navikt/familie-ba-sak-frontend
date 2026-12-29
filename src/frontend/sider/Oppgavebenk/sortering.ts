import type { SortState } from '@navikt/ds-react';
import {
    hentBehandlingstemanavn,
    hentBehandlingstypenavn,
    hentEnhetsnavn,
    hentFolkeregisterident,
    hentOppgavetypenavn,
    type IOppgave,
    type PrioritetFilter,
} from '@typer/oppgave';
import { LocalStorage, LocalStorageKeyFactory } from '@utils/localStorage';

import { harFilterverdierIURL } from './filterverdier';

export enum Sorteringsnøkkel {
    REGISTRERT_DATO = 'registrertDato',
    OPPGAVETYPE = 'oppgavetype',
    BEHANDLINGSTEMA = 'behandlingstema',
    BEHANDLINGSTYPE = 'behandlingstype',
    FRIST = 'frist',
    PRIORITET = 'prioritet',
    BESKRIVELSE = 'beskrivelse',
    BRUKER = 'bruker',
    ENHET = 'enhet',
    SAKSBEHANDLER = 'saksbehandler',
}

const SORTERING_SØKEPARAMETER = 'sortering';
const RETNING_SØKEPARAMETER = 'retning';

export type Retning = Exclude<SortState['direction'], 'none'>;

const norskRetning: Record<Retning, string> = {
    ascending: 'stigende',
    descending: 'synkende',
};

function hentRetningFraNorsk(verdi: unknown): Retning | undefined {
    const retninger = Object.keys(norskRetning) as Retning[];
    return retninger.find(retning => norskRetning[retning] === verdi);
}

export interface Oppgavesortering {
    orderBy: Sorteringsnøkkel;
    direction: Retning;
}

export const STANDARDSORTERING: Oppgavesortering = {
    orderBy: Sorteringsnøkkel.REGISTRERT_DATO,
    direction: 'ascending',
};

export function erSorteringsnøkkel(verdi: unknown): verdi is Sorteringsnøkkel {
    return Object.values<unknown>(Sorteringsnøkkel).includes(verdi);
}

function lagOppgavesortering(sorteringsnøkkel: unknown, retning: unknown): Oppgavesortering | undefined {
    if (!erSorteringsnøkkel(sorteringsnøkkel)) {
        return undefined;
    }
    const retningFraNorsk = hentRetningFraNorsk(retning);
    if (!retningFraNorsk) {
        return undefined;
    }
    return { orderBy: sorteringsnøkkel, direction: retningFraNorsk };
}

export function hentSorteringFraURL(searchParams: URLSearchParams): Oppgavesortering | undefined {
    const sortering = searchParams.get(SORTERING_SØKEPARAMETER);
    const retning = searchParams.get(RETNING_SØKEPARAMETER);
    return lagOppgavesortering(sortering, retning);
}

export function harSorteringIURL(searchParams: URLSearchParams): boolean {
    return searchParams.has(SORTERING_SØKEPARAMETER) || searchParams.has(RETNING_SØKEPARAMETER);
}

function erStandardsortering(sortering: Oppgavesortering): boolean {
    return sortering.orderBy === STANDARDSORTERING.orderBy && sortering.direction === STANDARDSORTERING.direction;
}

export function settSorteringISøkeparametere(searchParams: URLSearchParams, sortering: Oppgavesortering) {
    if (erStandardsortering(sortering)) {
        searchParams.delete(SORTERING_SØKEPARAMETER);
        searchParams.delete(RETNING_SØKEPARAMETER);
    } else {
        searchParams.set(SORTERING_SØKEPARAMETER, sortering.orderBy);
        searchParams.set(RETNING_SØKEPARAMETER, norskRetning[sortering.direction]);
    }
}

function hentSorteringFraLocalStorage(): Oppgavesortering | undefined {
    try {
        const lagretSortering = JSON.parse(LocalStorage.get(LocalStorageKeyFactory.oppgavesortering()) ?? 'null');
        const sortering = lagretSortering?.sortering;
        const retning = lagretSortering?.retning;
        return lagOppgavesortering(sortering, retning);
    } catch {
        return undefined;
    }
}

export function lagreSorteringILocalStorage(sortering: Oppgavesortering) {
    const value = { sortering: sortering.orderBy, retning: norskRetning[sortering.direction] };
    LocalStorage.set(LocalStorageKeyFactory.oppgavesortering(), JSON.stringify(value));
}

export function hentSortering(searchParams: URLSearchParams): Oppgavesortering {
    if (harFilterverdierIURL(searchParams) || harSorteringIURL(searchParams)) {
        return hentSorteringFraURL(searchParams) ?? STANDARDSORTERING;
    }
    return hentSorteringFraLocalStorage() ?? STANDARDSORTERING;
}

const collator = new Intl.Collator('nb');

type Prioritet = Exclude<keyof typeof PrioritetFilter, 'ALLE'>;

const prioritetsrangering = {
    LAV: 1,
    NORM: 2,
    HOY: 3,
    KRITISK: 4,
} satisfies Record<Prioritet, number>;

function hentSorteringsverdi(oppgave: IOppgave, sorteringsnøkkel: Sorteringsnøkkel): string | number | undefined {
    switch (sorteringsnøkkel) {
        case Sorteringsnøkkel.REGISTRERT_DATO:
            return oppgave.opprettetTidspunkt || undefined;
        case Sorteringsnøkkel.OPPGAVETYPE:
            return oppgave.oppgavetype ? hentOppgavetypenavn(oppgave) : undefined;
        case Sorteringsnøkkel.BEHANDLINGSTEMA:
            return oppgave.behandlingstema ? hentBehandlingstemanavn(oppgave) : undefined;
        case Sorteringsnøkkel.BEHANDLINGSTYPE:
            return oppgave.behandlingstype ? hentBehandlingstypenavn(oppgave) : undefined;
        case Sorteringsnøkkel.FRIST:
            return oppgave.fristFerdigstillelse || undefined;
        case Sorteringsnøkkel.PRIORITET:
            return prioritetsrangering[oppgave.prioritet as Prioritet];
        case Sorteringsnøkkel.BESKRIVELSE:
            return oppgave.beskrivelse || undefined;
        case Sorteringsnøkkel.BRUKER:
            return hentFolkeregisterident(oppgave);
        case Sorteringsnøkkel.ENHET:
            return oppgave.tildeltEnhetsnr ? hentEnhetsnavn(oppgave) : undefined;
        case Sorteringsnøkkel.SAKSBEHANDLER:
            return oppgave.tilordnetRessurs || undefined;
    }
}

export function sorterOppgaver(oppgaver: IOppgave[], sortering: Oppgavesortering): IOppgave[] {
    const sorteringsnøkkel = sortering.orderBy;
    const retning = sortering.direction === 'ascending' ? 1 : -1;
    return oppgaver.toSorted((a, b) => {
        const sorteringsverdiA = hentSorteringsverdi(a, sorteringsnøkkel);
        const sorteringsverdiB = hentSorteringsverdi(b, sorteringsnøkkel);
        // Oppgaver uten verdi skal alltid havne sist, uavhengig av sorteringsretning
        if (sorteringsverdiA === undefined || sorteringsverdiB === undefined) {
            return Number(sorteringsverdiA === undefined) - Number(sorteringsverdiB === undefined);
        }
        if (typeof sorteringsverdiA === 'number' && typeof sorteringsverdiB === 'number') {
            return retning * (sorteringsverdiA - sorteringsverdiB);
        }
        return retning * collator.compare(String(sorteringsverdiA), String(sorteringsverdiB));
    });
}
