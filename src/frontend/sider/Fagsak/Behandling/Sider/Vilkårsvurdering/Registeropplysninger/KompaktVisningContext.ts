import { createContext, useContext } from 'react';

/** Registeropplysninger uten overskrift og tabellstil, slik de står i personkortet i konsept 2 og 3. */
export const KompaktVisningContext = createContext(false);

export function useErKompaktVisning() {
    return useContext(KompaktVisningContext);
}
