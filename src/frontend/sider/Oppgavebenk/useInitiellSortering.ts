import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { hentSortering, type Oppgavesortering } from './sortering';

/**
 * Sorteringen når oppgavebenken åpnes, se {@link hentSortering}. Verdien leses bare ved første render.
 */
export function useInitiellSortering(): Oppgavesortering {
    const [searchParams] = useSearchParams();
    const [sortering] = useState(() => hentSortering(searchParams));
    return sortering;
}
