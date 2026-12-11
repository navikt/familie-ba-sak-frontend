import { useCallback } from 'react';
import { type NavigateOptions, useSearchParams } from 'react-router';

import { DATOFILTRE, Filter } from './filter';
import { FILTER_STANDARDVERDIER, type Filterverdier } from './filterverdier';
import { GAMLE_SØKEPARAMETERE, migrerGamleSøkeparametere } from './form/migrering';
import { erGyldigDato } from './form/validering';
import { type Oppgavesortering, settSorteringISøkeparametere } from './sortering';

/**
 * Oppdaterer URL-en med de oppgitte filterverdiene, og eventuelt sorteringen. Som standard legges endringen til i
 * nettleserhistorikken.
 *
 * Felter med standardverdi fjernes fra URL-en. Ufullstendige eller ugyldige datoer endrer ikke URL-en, slik at
 * inntasting ikke gir ekstra innslag i historikken.
 */
export function useOppdaterURL() {
    const [searchParams, setSearchParams] = useSearchParams();

    return useCallback(
        (verdier: Partial<Filterverdier>, sortering?: Oppgavesortering, options?: NavigateOptions) => {
            const oppdaterteSøkeparametere = migrerGamleSøkeparametere(searchParams);
            for (const field of Object.values(Filter)) {
                const verdi = verdier[field];
                if (verdi === undefined) {
                    continue;
                }
                if (DATOFILTRE.includes(field) && verdi !== '' && !erGyldigDato(verdi)) {
                    continue;
                }
                if (verdi !== FILTER_STANDARDVERDIER[field]) {
                    oppdaterteSøkeparametere.set(field, verdi);
                } else {
                    oppdaterteSøkeparametere.delete(field);
                }
            }
            for (const gammelSøkeparameter of GAMLE_SØKEPARAMETERE) {
                oppdaterteSøkeparametere.delete(gammelSøkeparameter);
            }
            if (sortering) {
                settSorteringISøkeparametere(oppdaterteSøkeparametere, sortering);
            }
            if (oppdaterteSøkeparametere.toString() !== searchParams.toString()) {
                setSearchParams(oppdaterteSøkeparametere, options);
            }
        },
        [searchParams, setSearchParams]
    );
}
