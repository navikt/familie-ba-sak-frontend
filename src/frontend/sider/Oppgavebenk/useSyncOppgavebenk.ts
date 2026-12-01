import { useOnMount } from '@hooks/useOnMount';
import { useSearchParams } from 'react-router';

import { lagreFilterverdierILocalStorage, settFilterverdierISøkeparametere } from './filterverdier';
import { lagreSorteringILocalStorage, settSorteringISøkeparametere } from './sortering';
import { useInitielleFilterverdier } from './useInitielleFilterverdier';
import { useInitiellSortering } from './useInitiellSortering';

/**
 * Når oppgavebenken åpnes, lagres de initielle filterverdiene og sorteringen i localStorage og URL-en. URL-en
 * erstatter gjeldende innslag i nettleserhistorikken, og endres bare dersom søkeparameterne faktisk endres.
 */
export function useSyncOppgavebenk() {
    const filterverdier = useInitielleFilterverdier();
    const sortering = useInitiellSortering();

    const [searchParams, setSearchParams] = useSearchParams();

    useOnMount(() => {
        lagreFilterverdierILocalStorage(filterverdier);
        lagreSorteringILocalStorage(sortering);

        const oppdaterteSøkeparametere = new URLSearchParams(searchParams);
        settFilterverdierISøkeparametere(oppdaterteSøkeparametere, filterverdier);
        settSorteringISøkeparametere(oppdaterteSøkeparametere, sortering);
        if (oppdaterteSøkeparametere.toString() !== searchParams.toString()) {
            setSearchParams(oppdaterteSøkeparametere, { replace: true });
        }
    });
}
