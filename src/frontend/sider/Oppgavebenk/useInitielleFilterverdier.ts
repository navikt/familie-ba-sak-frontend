import { useSaksbehandler } from '@hooks/useSaksbehandler';
import { useState } from 'react';
import { useSearchParams } from 'react-router';

import {
    type Filterverdier,
    harFilterverdierIURL,
    hentFilterverdierFraLocalStorage,
    hentFilterverdierFraURL,
} from './filterverdier';
import { migrerGamleFilterverdier } from './form/migrering';

/**
 * Filterverdiene når oppgavebenken åpnes: fra URL-en dersom den har filterverdier, ellers fra localStorage.
 * Verdiene leses bare ved første render.
 */
export function useInitielleFilterverdier(): Filterverdier {
    const [searchParams] = useSearchParams();

    const saksbehandler = useSaksbehandler();

    const [filterverdier] = useState(() => {
        migrerGamleFilterverdier();
        return harFilterverdierIURL(searchParams)
            ? hentFilterverdierFraURL(searchParams, saksbehandler)
            : hentFilterverdierFraLocalStorage(saksbehandler);
    });

    return filterverdier;
}
