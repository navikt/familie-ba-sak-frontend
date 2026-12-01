import { LocalStorage, LocalStorageKeyFactory } from '@utils/localStorage';
import { useCallback } from 'react';

import { DATOFILTRE, Filter } from './filter';
import type { Filterverdier } from './filterverdier';
import { erGyldigDato } from './form/validering';

/**
 * Lagrer de oppgitte filterverdiene i localStorage. Ufullstendige eller ugyldige datoer endrer ikke lagret verdi,
 * slik at localStorage holder seg i takt med URL-en (se useOppdaterURL).
 */
export function useOppdaterLocalStorage() {
    return useCallback((values: Partial<Filterverdier>) => {
        for (const field of Object.values(Filter)) {
            const value = values[field];
            if (value === undefined) {
                continue;
            }
            if (DATOFILTRE.includes(field) && value !== '' && !erGyldigDato(value)) {
                continue;
            }
            LocalStorage.set(LocalStorageKeyFactory.oppgavefilter(field), value);
        }
    }, []);
}
