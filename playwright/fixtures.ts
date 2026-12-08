import { test as base, expect } from '@playwright/test';
import { handlers } from '@testutils/mocks/handlers/handlers';

import { type ApiMock, settOppApiMock } from './apiMock';

interface Fixtures {
    apiMock: ApiMock;
    /** UI-konseptet testen starter i. Standard er dagens løsning, som på main; `null` gir appens standard (konsept 2). */
    konsept: 'dagens' | 'konsept-2' | 'konsept-3' | null;
    startkonsept: void;
}

export const test = base.extend<Fixtures>({
    apiMock: [
        async ({ page, baseURL }, use) => {
            if (!baseURL) {
                throw new Error('baseURL må være satt i playwright.config.ts');
            }

            const apiMock = await settOppApiMock(page, new URL(baseURL).origin, handlers);

            await use(apiMock);

            await page.unrouteAll({ behavior: 'ignoreErrors' });
            expect(
                apiMock.ubehandledeKall,
                'Det ble gjort API-kall uten mock-handler. Legg til handler i src/frontend/testutils/mocks/handlers eller bruk apiMock.use() i testen.'
            ).toEqual([]);
        },
        { auto: true },
    ],
    konsept: ['dagens', { option: true }],
    startkonsept: [
        async ({ page, konsept }, use) => {
            if (konsept) {
                // Bare når ingenting er valgt, så et valg i headeren overlever omlasting
                await page.addInitScript(startverdi => {
                    if (!window.localStorage.getItem('ba-sak-frontend.konsept')) {
                        window.localStorage.setItem('ba-sak-frontend.konsept', startverdi);
                    }
                }, konsept);
            }
            await use();
        },
        { auto: true },
    ],
});

export { expect };
