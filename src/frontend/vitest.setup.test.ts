import { render } from '@testing-library/react';
import { createElement, useEffect } from 'react';
import { afterEach, beforeAll, describe, expect, onTestFinished, test, vi } from 'vitest';

function KomponentSomKasterVedUnmount() {
    useEffect(() => {
        return () => {
            throw new Error('Feil ved avmontering');
        };
    }, []);

    return null;
}

// Testene i en fil kjøres i rekkefølge, så den andre testen i hvert par ser tilstanden den første etterlot.
describe('vitest.setup', () => {
    const globalnavn = '__vitestGlobalopprydding';
    const opprinneligGlobal = Reflect.get(globalThis, globalnavn);
    const envnavn = 'VITEST_ENV_OPPRYDDING';
    const standardCreateObjectURL = URL.createObjectURL;

    describe('opprydding etter hver test', () => {
        test('skal stubbe og spionere', () => {
            vi.stubGlobal(globalnavn, Symbol('globalstubb'));
            vi.stubEnv(envnavn, 'stubbet');
            vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
            localStorage.setItem('lekk', '1');
            sessionStorage.setItem('lekk', '1');
            vi.useFakeTimers();

            expect(URL.createObjectURL(new Blob())).toBe('blob:mock');
        });

        test('skal ha fjernet stubber, spioner, lagring og falske timere', () => {
            expect(Reflect.get(globalThis, globalnavn)).toBe(opprinneligGlobal);
            expect(process.env[envnavn]).toBeUndefined();
            expect(URL.createObjectURL).toBe(standardCreateObjectURL);
            expect(localStorage.getItem('lekk')).toBeNull();
            expect(sessionStorage.getItem('lekk')).toBeNull();
            expect(vi.isFakeTimers()).toBe(false);
        });
    });

    describe('opprydding når cleanup kaster', () => {
        const feil: (string[] | undefined)[] = [];

        test.fails('skal feile testen ved unmount, men fortsatt rydde opp', () => {
            onTestFinished(({ task }) => {
                feil.push(task.result?.errors?.map(f => f.message));
            });
            vi.stubGlobal(globalnavn, Symbol('globalstubb'));
            vi.stubEnv(envnavn, 'stubbet');
            vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
            localStorage.setItem('lekk', '1');
            sessionStorage.setItem('lekk', '1');
            vi.useFakeTimers();

            render(createElement(KomponentSomKasterVedUnmount));
            render(createElement('p', null, 'Montert etter komponenten som kaster'));

            try {
                window.open('/side');
            } catch {
                // Feilen svelges med vilje. Kallet skal likevel meldes sammen med feilen fra avmonteringen.
            }
        });

        test('skal ha avmontert alt, ryddet opp og meldt alle feil', () => {
            expect(feil).toEqual([
                [
                    'Feil ved avmontering',
                    'Testen kalte window.open uten mock. Mock med vi.spyOn(...).mockImplementation(...) i testen, selv om feilen ble fanget.',
                ],
            ]);
            expect(document.body).toBeEmptyDOMElement();
            expect(Reflect.get(globalThis, globalnavn)).toBe(opprinneligGlobal);
            expect(process.env[envnavn]).toBeUndefined();
            expect(URL.createObjectURL).toBe(standardCreateObjectURL);
            expect(localStorage.getItem('lekk')).toBeNull();
            expect(sessionStorage.getItem('lekk')).toBeNull();
            expect(vi.isFakeTimers()).toBe(false);
        });
    });

    // Testing Library slår på act-miljøet i første testfil per worker. Testen fanger derfor bare en feil når
    // denne filen ikke kjøres først i workeren, noe den sjelden gjør med stokket rekkefølge.
    test('skal ha slått på act-miljøet til React', () => {
        expect(Reflect.get(globalThis, 'IS_REACT_ACT_ENVIRONMENT')).toBe(true);
    });

    // test.fails snur resultatet, så testene under består uansett hvorfor de feiler. Feilene samles derfor inn og
    // sjekkes i en vanlig test etterpå.
    describe('kall uten mock', () => {
        const standardfunksjoner: [string, () => unknown][] = [
            ['URL.createObjectURL', () => URL.createObjectURL(new Blob())],
            ['URL.revokeObjectURL', () => URL.revokeObjectURL('blob:mock')],
            ['window.alert', () => window.alert('hei')],
            ['window.open', () => window.open('/side')],
        ];
        const funn: { navn: string; kastet?: string; feil?: string[]; årsak?: unknown[] }[] = [];

        test.fails.each(standardfunksjoner)(
            'skal feile testen når %s kalles uten mock, selv om feilen fanges',
            (navn, kall) => {
                const resultat: (typeof funn)[number] = { navn };
                funn.push(resultat);
                onTestFinished(({ task }) => {
                    resultat.feil = task.result?.errors?.map(feil => feil.message);
                    resultat.årsak = task.result?.errors?.map(feil => feil.cause);
                });

                try {
                    kall();
                } catch (feil) {
                    resultat.kastet = (feil as Error).message;
                }
            }
        );

        test('skal ha kastet en tydelig feil og feilet testen i afterEach', () => {
            expect(funn).toEqual(
                standardfunksjoner.map(([navn]) => ({
                    navn,
                    kastet: `${navn} må mockes med vi.spyOn(...).mockImplementation(...) i testen.`,
                    feil: [
                        `Testen kalte ${navn} uten mock. Mock med vi.spyOn(...).mockImplementation(...) i testen, selv om feilen ble fanget.`,
                    ],
                    årsak: [
                        expect.objectContaining({
                            message: `${navn} må mockes med vi.spyOn(...).mockImplementation(...) i testen.`,
                        }),
                    ],
                }))
            );
        });
    });

    describe('kall uten mock før testen', () => {
        const feil: (string[] | undefined)[] = [];

        beforeAll(() => {
            try {
                window.open('/side');
            } catch {
                // Feilen svelges med vilje. Kallet skal likevel meldes i beforeEach.
            }
        });

        afterEach(({ task }) => {
            feil.push(task.result?.errors?.map(f => f.message));
        });

        test.fails('skal feile første test i beforeEach, ikke i afterEach', () => {});

        test('skal ha meldt kallet som kode utenfor testene', () => {
            expect(feil).toEqual([
                [
                    'Kode utenfor testene (i modulen, i beforeAll, etter forrige test eller i forrige testfil) kalte window.open uten mock. Mock med vi.spyOn(...).mockImplementation(...) i testen, selv om feilen ble fanget.',
                ],
            ]);
        });
    });

    // Standardfunksjonene fra forrige testfil legger kallene i listen på globalThis. Simuler et slikt kall.
    describe('kall uten mock fra forrige testfil', () => {
        const feil: (string[] | undefined)[] = [];

        beforeAll(() => {
            Reflect.get(globalThis, Symbol.for('vitest.umockedeKall')).push({
                navn: 'window.open',
                feil: new Error('window.open må mockes med vi.spyOn(...).mockImplementation(...) i testen.'),
            });
        });

        afterEach(({ task }) => {
            feil.push(task.result?.errors?.map(f => f.message));
        });

        test.fails('skal feile første test i beforeEach', () => {});

        test('skal ha meldt kallet som kode utenfor testene', () => {
            expect(feil).toEqual([
                [
                    'Kode utenfor testene (i modulen, i beforeAll, etter forrige test eller i forrige testfil) kalte window.open uten mock. Mock med vi.spyOn(...).mockImplementation(...) i testen, selv om feilen ble fanget.',
                ],
            ]);
        });
    });
});
