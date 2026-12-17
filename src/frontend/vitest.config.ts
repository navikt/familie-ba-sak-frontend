import { defineConfig } from 'vitest/config';

export default defineConfig({
    root: import.meta.dirname,
    test: {
        setupFiles: ['./vitest.setup.ts'],
        // Testfilene deler jsdom-miljø. Stokket rekkefølge avslører tester som lekker tilstand til hverandre.
        // Hvilke filer som deler worker avhenger også av antall workere (standard: antall CPU-er minus 1).
        // Gjenskap en feil fra CI med seeden som skrives ut og samme antall workere som GitHubs
        // standard Linux-runner (4 CPU-er): pnpm test:frontend --sequence.seed=<seed> --maxWorkers=3
        // I CI utledes seeden fra commiten, slik at en ny kjøring av jobben ikke skjuler feilen. For pull requests
        // er GITHUB_SHA merge-commiten, så rekkefølgen endres når main eller PR-en får nye commits.
        isolate: false,
        sequence: {
            shuffle: { files: true },
            seed: process.env.GITHUB_SHA ? Number.parseInt(process.env.GITHUB_SHA.slice(0, 8), 16) : undefined,
        },
        clearMocks: true,
        globals: true,
        environment: 'jsdom',
        deps: {
            optimizer: {
                client: {
                    enabled: true,
                    // Forhåndsbundler tunge barrel-pakker, så Vite slipper å laste hundrevis av små moduler.
                    // Sparer ca. 10 % med isolate: false, og mye mer hvis isolering skrus på igjen.
                    // Pakker som importerer .css/.less (familie-form-elements, familie-header,
                    // familie-tidslinje) kan ikke tas med.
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
