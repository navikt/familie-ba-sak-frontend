import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

import { type Filterverdier, settFilterverdierISøkeparametere } from '../filterverdier';

/**
 * Setter filterverdiene i URL-en. Andre søkeparametere beholdes. Endringen legges til i nettleserhistorikken, men
 * URL-en endres bare dersom søkeparameterne faktisk endres, slik at det ikke blir ekstra innslag i historikken.
 */
export function useOppdaterFilterverdierISøkeparametere() {
    const [searchParams, setSearchParams] = useSearchParams();

    return useCallback(
        (filterverdier: Filterverdier) => {
            const oppdaterteSøkeparametere = new URLSearchParams(searchParams);
            settFilterverdierISøkeparametere(oppdaterteSøkeparametere, filterverdier);
            if (oppdaterteSøkeparametere.toString() !== searchParams.toString()) {
                setSearchParams(oppdaterteSøkeparametere);
            }
        },
        [searchParams, setSearchParams]
    );
}
