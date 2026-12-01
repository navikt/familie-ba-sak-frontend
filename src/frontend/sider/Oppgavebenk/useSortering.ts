import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

import { PAGE_SEARCH_PARAM } from './PaginationContext';
import {
    erSorteringsnøkkel,
    hentSorteringFraURL,
    lagreSorteringILocalStorage,
    type Retning,
    STANDARDSORTERING,
    settSorteringISøkeparametere,
} from './sortering';

/**
 * Sorteringen av oppgavetabellen leses fra URL-en. Standardsorteringen ligger ikke i URL-en, så mangler sortering i
 * URL-en, brukes standardsorteringen. Ny sortering lagres i localStorage, slik at den brukes neste gang oppgavebenken
 * åpnes uten sortering i URL-en (se Oppgavebenk og useSyncVedNavigering).
 */
export function useSortering() {
    const [searchParams, setSearchParams] = useSearchParams();

    const sortering = useMemo(() => hentSorteringFraURL(searchParams) ?? STANDARDSORTERING, [searchParams]);

    function sorter(sorteringsnøkkel: string) {
        if (!erSorteringsnøkkel(sorteringsnøkkel)) {
            return;
        }

        const erSammeKolonne = sorteringsnøkkel === sortering.orderBy;
        const erStigende = sortering.direction === 'ascending';
        const retning: Retning = erSammeKolonne && erStigende ? 'descending' : 'ascending';

        const nySortering = { orderBy: sorteringsnøkkel, direction: retning };

        lagreSorteringILocalStorage(nySortering);

        const oppdaterteSøkeparametere = new URLSearchParams(searchParams);
        settSorteringISøkeparametere(oppdaterteSøkeparametere, nySortering);
        oppdaterteSøkeparametere.delete(PAGE_SEARCH_PARAM);
        setSearchParams(oppdaterteSøkeparametere);
    }

    return { sortering, sorter };
}
