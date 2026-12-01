import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router';

import { PAGE_SEARCH_PARAM } from './PaginationContext';
import {
    erSorteringsnøkkel,
    hentSortering,
    hentSorteringFraURL,
    lagreSorteringILocalStorage,
    type Retning,
    settSorteringISøkeparametere,
} from './sortering';

/**
 * Sorteringen av oppgavetabellen leses fra URL-en, ellers fra localStorage, ellers brukes standardsorteringen, slik
 * at tabellen alltid er sortert. Gyldig sortering i URL-en lagres i localStorage, slik at den brukes neste gang
 * oppgavebenken åpnes uten sortering i URL-en.
 */
export function useSortering() {
    const [searchParams, setSearchParams] = useSearchParams();

    const { orderBy, direction } = hentSortering(searchParams);
    const sortering = useMemo(() => ({ orderBy, direction }), [orderBy, direction]);
    const erSorteringIURL = hentSorteringFraURL(searchParams) !== undefined;

    useEffect(() => {
        if (erSorteringIURL) {
            lagreSorteringILocalStorage(sortering);
        }
    }, [erSorteringIURL, sortering]);

    function sorter(sorteringsnøkkel: string) {
        if (!erSorteringsnøkkel(sorteringsnøkkel)) {
            return;
        }
        const retning: Retning =
            sorteringsnøkkel === sortering.orderBy && sortering.direction === 'ascending' ? 'descending' : 'ascending';
        setSearchParams(forrigeSøkeparametere => {
            const nesteSøkeparametere = new URLSearchParams(forrigeSøkeparametere);
            settSorteringISøkeparametere(nesteSøkeparametere, { orderBy: sorteringsnøkkel, direction: retning });
            nesteSøkeparametere.delete(PAGE_SEARCH_PARAM);
            return nesteSøkeparametere;
        });
    }

    return { sortering, sorter };
}
