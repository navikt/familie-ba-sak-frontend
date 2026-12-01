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
import { Sorteringsrekkefølge } from '@utils/tabell';

export enum Sorteringsnøkkel {
    OPPRETTET_TIDSPUNKT = 'opprettetTidspunkt',
    OPPGAVETYPE = 'oppgavetype',
    BEHANDLINGSTEMA = 'behandlingstema',
    BEHANDLINGSTYPE = 'behandlingstype',
    FRIST_FERDIGSTILLELSE = 'fristFerdigstillelse',
    PRIORITET = 'prioritet',
    BESKRIVELSE = 'beskrivelse',
    IDENT = 'ident',
    TILDELT_ENHETSNR = 'tildeltEnhetsnr',
    TILORDNET_RESSURS = 'tilordnetRessurs',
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
        case Sorteringsnøkkel.OPPRETTET_TIDSPUNKT:
            return oppgave.opprettetTidspunkt || undefined;
        case Sorteringsnøkkel.OPPGAVETYPE:
            return oppgave.oppgavetype ? hentOppgavetypenavn(oppgave) : undefined;
        case Sorteringsnøkkel.BEHANDLINGSTEMA:
            return oppgave.behandlingstema ? hentBehandlingstemanavn(oppgave) : undefined;
        case Sorteringsnøkkel.BEHANDLINGSTYPE:
            return oppgave.behandlingstype ? hentBehandlingstypenavn(oppgave) : undefined;
        case Sorteringsnøkkel.FRIST_FERDIGSTILLELSE:
            return oppgave.fristFerdigstillelse || undefined;
        case Sorteringsnøkkel.PRIORITET:
            return prioritetsrangering[oppgave.prioritet as Prioritet];
        case Sorteringsnøkkel.BESKRIVELSE:
            return oppgave.beskrivelse || undefined;
        case Sorteringsnøkkel.IDENT:
            return hentFolkeregisterident(oppgave);
        case Sorteringsnøkkel.TILDELT_ENHETSNR:
            return oppgave.tildeltEnhetsnr ? hentEnhetsnavn(oppgave) : undefined;
        case Sorteringsnøkkel.TILORDNET_RESSURS:
            return oppgave.tilordnetRessurs || undefined;
    }
}

export function sorterOppgaver(oppgaver: IOppgave[], sortering: SortState | undefined): IOppgave[] {
    if (!sortering) {
        return oppgaver;
    }
    const sorteringsnøkkel = sortering.orderBy as Sorteringsnøkkel;
    const retning = sortering.direction === Sorteringsrekkefølge.STIGENDE ? 1 : -1;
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
