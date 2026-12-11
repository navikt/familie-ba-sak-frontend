import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';

import '@testing-library/jest-dom/vitest';
import { server } from '@testutils/mocks/node';
import { setDefaultOptions } from 'date-fns';
import { nb } from 'date-fns/locale';

// Med isolate: false deler testfilene modulcache. Tidligere importer kan da hindre vi.mock i neste fil.
// Setup kjøres for hver testfil. vi.hoisted tømmer cachen før setup-importene, slik at modulene kan
// lastes på nytt med filens mocker. Dette beholder det delte jsdom-miljøet, men nullstiller ikke globaler.
// Bare prosjektets egne moduler lastes på nytt. Pakker fra node_modules (bl.a. react, @tanstack/react-query,
// @testing-library/react og pakkene i deps.optimizer) lastes én gang per worker, så intern tilstand i dem
// deles mellom filene. Tester som endrer slik tilstand må tilbakestille den selv.
vi.hoisted(() => {
    vi.resetModules();
});

// Kall til standardfunksjonene under kastes, men feilen kan bli svelget, f.eks. i et promise eller en
// react-query-callback. Kallene registreres derfor også, og feiler testen i afterEach. Kall gjort utenfor en test
// meldes i beforeEach (modulen, beforeAll, etter forrige test eller i forrige testfil) eller i afterAll.
// Setup lastes på nytt for hver testfil. Listen ligger derfor på globalThis, slik at kall fra asynkront arbeid i
// forrige fil havner i samme liste og meldes i neste fil. Bare kall etter siste fil i workeren meldes ikke.
const umockedeKallNøkkel = Symbol.for('vitest.umockedeKall');
const umockedeKall: { navn: string; feil: Error }[] = Reflect.get(globalThis, umockedeKallNøkkel) ?? [];
Reflect.set(globalThis, umockedeKallNøkkel, umockedeKall);

function feilVedUmockedeKall(kilde: string) {
    const kall = umockedeKall.splice(0);
    if (kall.length > 0) {
        // Stacken til det første kallet legges ved som cause, så feilmeldingen viser hvor kallet ble gjort.
        throw new Error(
            `${kilde} kalte ${[...new Set(kall.map(({ navn }) => navn))].join(', ')} uten mock. Mock med vi.spyOn(...).mockImplementation(...) i testen, selv om feilen ble fanget.`,
            { cause: kall[0].feil }
        );
    }
}

// jsdom implementerer ikke blob-URL-er. Krev en eksplisitt mock når en test oppretter eller frigjør dem.
// Setup kjøres for hver testfil, så standardfunksjonene settes på nytt og neste fil arver ikke en tidligere mock.
URL.createObjectURL = () => {
    const feil = new Error('URL.createObjectURL må mockes med vi.spyOn(...).mockImplementation(...) i testen.');
    umockedeKall.push({ navn: 'URL.createObjectURL', feil });
    throw feil;
};

URL.revokeObjectURL = () => {
    const feil = new Error('URL.revokeObjectURL må mockes med vi.spyOn(...).mockImplementation(...) i testen.');
    umockedeKall.push({ navn: 'URL.revokeObjectURL', feil });
    throw feil;
};

// jsdom implementerer ikke alert og logger bare en advarsel. Krev en eksplisitt mock, slik at testen kan
// sjekke at varselet vises.
window.alert = () => {
    const feil = new Error('window.alert må mockes med vi.spyOn(...).mockImplementation(...) i testen.');
    umockedeKall.push({ navn: 'window.alert', feil });
    throw feil;
};

// jsdom implementerer ikke open og logger bare en advarsel. Krev en eksplisitt mock, slik at testen kan
// sjekke at riktig side åpnes.
window.open = () => {
    const feil = new Error('window.open må mockes med vi.spyOn(...).mockImplementation(...) i testen.');
    umockedeKall.push({ navn: 'window.open', feil });
    throw feil;
};

beforeAll(() => {
    // Testing Library setter IS_REACT_ACT_ENVIRONMENT i beforeAll og tilbakestiller den i afterAll, men bare i
    // første testfil per worker. Sett den for hver fil, slik at React oppfører seg likt uansett rekkefølge.
    Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', true);
    server.listen({ onUnhandledFrame: 'error' });
});

beforeEach(() => {
    // Kall gjort før testen startet hører ikke til testen. Meld dem her, så de ikke blir lagt på testen i afterEach.
    feilVedUmockedeKall('Kode utenfor testene (i modulen, i beforeAll, etter forrige test eller i forrige testfil)');
});

// cleanup() i Testing Library stopper ved første rot som kaster ved avmontering. Røttene etter den blir stående
// montert, og containerne blir liggende i DOM-en til neste test og testfil. React avmonterer ikke en rot to ganger,
// så et nytt kall hopper over roten som kastet og fortsetter med resten. Hver rot kan derfor bare kaste én gang.
function avmonterAlt(): unknown[] {
    const feil: unknown[] = [];
    for (let forsøk = 0; forsøk < 100; forsøk++) {
        try {
            cleanup();
            return feil;
        } catch (avmonteringsfeil) {
            feil.push(avmonteringsfeil);
        }
    }
    feil.push(new Error('cleanup() feilet 100 ganger. Komponentene kan fortsatt være montert.'));
    return feil;
}

afterEach(() => {
    // Testing Library registrerer automatisk cleanup når modulen lastes. Modulen lastes bare i første
    // testfil per worker, så hooken mangler i resten. Rydd derfor DOM-en eksplisitt etter hver test.
    // Denne hooken kjøres etter testfilens afterEach. Gjenopprettingen under skjer derfor her, etter avmonteringen,
    // og ikke i testfilene (håndheves av biome/ingenGjenopprettingIAfterEach.grit).
    const feil = avmonterAlt();

    // Gjenopprett ekte timere, slik at neste test ikke arver falske timere.
    vi.useRealTimers();

    // Gjenopprett spioner etter hver test, slik at de er borte før neste testfils importer kjøres.
    vi.restoreAllMocks();

    // Fjern globale stubber etter hver test, slik at de er borte før neste testfils importer kjøres.
    vi.unstubAllGlobals();

    // Fjern stubbede miljøvariabler etter hver test, slik at de er borte før neste testfils importer kjøres.
    vi.unstubAllEnvs();

    // Local storage deles i jsdom-miljøet. Fjern verdier fra testen før neste test starter.
    localStorage.clear();

    // Session storage deles i jsdom-miljøet. Fjern verdier fra testen før neste test starter.
    sessionStorage.clear();

    // Fjern MSW-handlere lagt til med server.use(), og behold de opprinnelige handlerne.
    server.resetHandlers();

    // Setter default locale til norsk bokmål for date-fns
    setDefaultOptions({ locale: nb });

    // Sjekkes til slutt, slik at resten av oppryddingen kjøres selv om testen feiler her.
    try {
        feilVedUmockedeKall('Testen');
    } catch (umockedeKallFeil) {
        feil.push(umockedeKallFeil);
    }

    if (feil.length === 1) {
        throw feil[0];
    }
    if (feil.length > 1) {
        throw new AggregateError(feil, `Opprydding etter testen feilet ${feil.length} ganger.`);
    }
});

afterAll(() => {
    server.close();
    feilVedUmockedeKall('Kode i afterAll eller etter siste test');
});
