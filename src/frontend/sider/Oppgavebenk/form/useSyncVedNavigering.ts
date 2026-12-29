import { useSaksbehandler } from '@hooks/useSaksbehandler';
import { useEffect, useEffectEvent, useRef } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { NavigationType, useLocation, useNavigationType, useSearchParams } from 'react-router';

import { type Filterverdier, hentFilterverdierFraURL, lagreFilterverdierILocalStorage } from '../filterverdier';
import { hentSorteringFraURL, lagreSorteringILocalStorage, STANDARDSORTERING } from '../sortering';

/**
 * Når saksbehandler går tilbake eller frem i nettleserhistorikken, settes skjemaet og localStorage til verdiene og
 * sorteringen i URL-en.
 */
export function useSyncVedNavigering(form: UseFormReturn<Filterverdier>) {
    const location = useLocation();
    const navigationType = useNavigationType();
    const saksbehandler = useSaksbehandler();

    const [searchParams] = useSearchParams();

    const forrigeLocation = useRef(location);

    const synkroniser = useEffectEvent(() => {
        const filterverdier = hentFilterverdierFraURL(searchParams, saksbehandler);
        const sortering = hentSorteringFraURL(searchParams) ?? STANDARDSORTERING;
        form.reset(filterverdier, { keepDefaultValues: true });
        lagreFilterverdierILocalStorage(filterverdier);
        lagreSorteringILocalStorage(sortering);
    });

    useEffect(() => {
        if (location === forrigeLocation.current) {
            return;
        }
        forrigeLocation.current = location;
        if (navigationType === NavigationType.Pop) {
            synkroniser();
        }
    }, [location, navigationType]);
}
