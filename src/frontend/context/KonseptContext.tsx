import type { PropsWithChildren } from 'react';
import { createContext, useContext, useSyncExternalStore } from 'react';

/**
 * UI-konseptene som kan sammenlignes i preprod. Velges med bryteren i headeren eller med `?konsept=<verdi>` i URL-en,
 * og huskes i nettleseren. Hva som skiller konseptene, står i `useOppsett`.
 */
export enum Konsept {
    DAGENS = 'dagens',
    KONSEPT_2 = 'konsept-2',
    KONSEPT_3 = 'konsept-3',
}

// Gjelder også i prod, der bryteren er skjult
const STANDARDKONSEPT = Konsept.KONSEPT_2;
const NØKKEL = 'ba-sak-frontend.konsept';

const lyttere = new Set<() => void>();

function erKonsept(verdi: string | null): verdi is Konsept {
    return Object.values(Konsept).includes(verdi as Konsept);
}

function lesKonsept(): Konsept {
    const lagret = window.localStorage.getItem(NØKKEL);
    return erKonsept(lagret) ? lagret : STANDARDKONSEPT;
}

export function settKonsept(konsept: Konsept) {
    window.localStorage.setItem(NØKKEL, konsept);
    for (const lytter of lyttere) {
        lytter();
    }
}

function abonner(lytter: () => void) {
    lyttere.add(lytter);
    window.addEventListener('storage', lytter);
    return () => {
        lyttere.delete(lytter);
        window.removeEventListener('storage', lytter);
    };
}

/** En lenke med `?konsept=...` skal åpne det konseptet, også for den som ikke har valgt noe før. */
export function lagreKonseptFraUrl(søk: string) {
    const konsept = new URLSearchParams(søk).get('konsept');
    if (erKonsept(konsept)) {
        window.localStorage.setItem(NØKKEL, konsept);
    }
}

/**
 * Uten provider får komponentene dagens løsning, så enhetstestene sjekker det samme som på main.
 */
const KonseptContext = createContext<Konsept>(Konsept.DAGENS);

export function KonseptProvider({ children }: PropsWithChildren) {
    const konsept = useSyncExternalStore(abonner, lesKonsept);

    return <KonseptContext.Provider value={konsept}>{children}</KonseptContext.Provider>;
}

export function useKonseptContext() {
    return useContext(KonseptContext);
}
