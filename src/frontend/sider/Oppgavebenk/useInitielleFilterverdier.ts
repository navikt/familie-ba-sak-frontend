import { useSaksbehandler } from '@hooks/useSaksbehandler';
import { useState } from 'react';
import { useSearchParams } from 'react-router';

import {
    type Filterverdier,
    harFilterverdierIURL,
    hentFilterverdierFraLocalStorage,
    hentFilterverdierFraURL,
} from './filterverdier';
import { harSorteringIURL } from './sortering';

/**
 * Filterverdiene når oppgavebenken åpnes: fra URL-en dersom den har filterverdier eller sortering, også ugyldige, ellers
 * fra localStorage. Standardverdier ligger ikke i URL-en, så filtre som mangler i URL-en får standardverdien.
 * Verdiene leses bare ved første render.
 */
export function useInitielleFilterverdier(): Filterverdier {
    const [searchParams] = useSearchParams();

    const saksbehandler = useSaksbehandler();

    const [filterverdier] = useState(() =>
        harFilterverdierIURL(searchParams) || harSorteringIURL(searchParams)
            ? hentFilterverdierFraURL(searchParams, saksbehandler)
            : hentFilterverdierFraLocalStorage(saksbehandler)
    );

    return filterverdier;
}
