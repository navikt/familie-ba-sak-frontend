import { LocalStorageKeyFactory } from '@utils/localStorage';

import { Filter } from '../filter';

const GAMMEL_LOCAL_STORAGE_NØKKEL = 'oppgaveFeltVerdier';

const gamleFilternavn: Record<Filter, string> = {
    [Filter.REGISTRERT_DATO]: 'opprettetTidspunkt',
    [Filter.OPPGAVETYPE]: 'oppgavetype',
    [Filter.BEHANDLINGSTEMA]: 'behandlingstema',
    [Filter.BEHANDLINGSTYPE]: 'behandlingstype',
    [Filter.FRIST]: 'fristFerdigstillelse',
    [Filter.ENHET]: 'tildeltEnhetsnr',
    [Filter.SAKSBEHANDLER]: 'tilordnetRessurs',
};

/**
 * Midlertidig: søkeparametere som bare ble brukt av det gamle filterskjemaet, og som skal fjernes fra URL-en.
 * Kan fjernes etter en måned eller to.
 */
export const GAMLE_SØKEPARAMETERE = [
    'opprettetTidspunkt',
    'fristFerdigstillelse',
    'tildeltEnhetsnr',
    'tilordnetRessurs',
] as const;

/**
 * Midlertidig: oversetter søkeparametere fra det gamle filterskjemaet til nye nøkler. Nye nøkler beholdes dersom
 * begge variantene finnes. Kan fjernes etter en måned eller to.
 */
export function migrerGamleSøkeparametere(searchParams: URLSearchParams): URLSearchParams {
    const migrerteSøkeparametere = new URLSearchParams(searchParams);
    for (const field of Object.values(Filter)) {
        const gammelVerdi = searchParams.get(gamleFilternavn[field]);
        if (gammelVerdi !== null && !searchParams.has(field)) {
            migrerteSøkeparametere.set(field, gammelVerdi);
        }
    }
    return migrerteSøkeparametere;
}

/**
 * Midlertidig: flytter filterverdier lagret av det gamle filterskjemaet over til nye nøkler.
 * Kan fjernes etter en måned eller to.
 */
export function migrerGamleFilterverdier() {
    const gammelVerdi = localStorage.getItem(GAMMEL_LOCAL_STORAGE_NØKKEL);
    if (gammelVerdi === null) {
        return;
    }
    try {
        const gamleFilterverdier: Record<string, unknown> = JSON.parse(gammelVerdi) ?? {};
        for (const field of Object.values(Filter)) {
            const key = LocalStorageKeyFactory.oppgavefilter(field);
            const value = gamleFilterverdier[gamleFilternavn[field]];
            if (typeof value === 'string' && localStorage.getItem(key) === null) {
                localStorage.setItem(key, value);
            }
        }
    } catch {
        // Ugyldig JSON i gammel lagring – ingenting å migrere.
    }
    localStorage.removeItem(GAMMEL_LOCAL_STORAGE_NØKKEL);
}
