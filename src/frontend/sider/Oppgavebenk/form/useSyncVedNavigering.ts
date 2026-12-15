import { useSaksbehandler } from '@hooks/useSaksbehandler';
import { useEffect, useEffectEvent, useRef } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { NavigationType, useLocation, useNavigationType, useSearchParams } from 'react-router';

import { type Filterverdier, hentFilterverdierFraURL } from '../filterverdier';
import { useOppdaterLocalStorage } from '../useOppdaterLocalStorage';

/**
 * Når saksbehandler går tilbake eller frem i nettleserhistorikken, settes skjemaet og localStorage til verdiene i
 * URL-en.
 */
export function useSyncVedNavigering(form: UseFormReturn<Filterverdier>) {
    const location = useLocation();
    const navigationType = useNavigationType();
    const saksbehandler = useSaksbehandler();

    const [searchParams] = useSearchParams();

    const oppdaterLocalStorage = useOppdaterLocalStorage();

    const forrigeLocation = useRef(location);

    const synkroniser = useEffectEvent(() => {
        const values = hentFilterverdierFraURL(searchParams, saksbehandler);
        form.reset(values, { keepDefaultValues: true });
        oppdaterLocalStorage(values);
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
