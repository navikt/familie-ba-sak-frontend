import { defineConfig } from 'vitest/config';

export default defineConfig({
    root: import.meta.dirname,
    test: {
        setupFiles: ['./vitest.setup.ts'],
        globals: true,
        environment: 'jsdom',
        deps: {
            optimizer: {
                client: {
                    enabled: true,
                    // Forhåndsbundler tunge barrel-pakker. Uten dette lastes de på nytt for hver testfil
                    // (date-fns ~0,5 s og @navikt/ds-react ~0,9 s per fil). Pakker som importerer
                    // .css/.less (familie-form-elements, familie-header, familie-tidslinje) kan ikke tas med.
                    include: [
                        'date-fns',
                        '@navikt/ds-react',
                        '@navikt/aksel-icons',
                        '@navikt/familie-http',
                        '@navikt/familie-ikoner',
                        '@navikt/familie-skjema',
                        '@navikt/familie-typer',
                    ],
                },
            },
        },
    },
    resolve: {
        tsconfigPaths: true,
    },
});
