import { useCallback } from 'react';
import { useFormContext } from 'react-hook-form';

import type { Filter } from '../../filter';
import { type Filterverdier, lagreFilterverdiILocalStorage } from '../../filterverdier';
import { useOppdaterFilterverdierISøkeparametere } from '../useOppdaterFilterverdierISøkeparametere';

/**
 * Lagrer verdien til ett filter i localStorage og URL-en. Endringen legges til i nettleserhistorikken.
 */
export function useLagreFilterverdi() {
    const { getValues } = useFormContext<Filterverdier>();

    const oppdaterFilterverdierISøkeparametere = useOppdaterFilterverdierISøkeparametere();

    return useCallback(
        (filter: Filter, verdi: string) => {
            lagreFilterverdiILocalStorage(filter, verdi);
            oppdaterFilterverdierISøkeparametere({ ...getValues(), [filter]: verdi });
        },
        [getValues, oppdaterFilterverdierISøkeparametere]
    );
}
