import { RessursStatus } from '@api/client/apiClient';
import { queryKeys } from '@hooks/keys/queryKeys';
import { byggSuksessRessurs } from '@navikt/familie-typer';
import { act, waitFor, within } from '@testing-library/react';
import { server } from '@testutils/mocks/node';
import { lagDokumentInfo } from '@testutils/testdata/dokumentInfoTestdata';
import { lagDataForManuellJournalføring } from '@testutils/testdata/manuellJournalføringTestdata';
import { lagOppgave } from '@testutils/testdata/oppgaveTestdata';
import { lagTestQueryClient, render, TestProviders } from '@testutils/testrender';
import { type IDataForManuellJournalføring, JournalpostTittel } from '@typer/manuell-journalføring';
import { HttpResponse, http, type RequestHandler } from 'msw';
import { Link, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { ManuellJournalføring } from './ManuellJournalføring';

const createObjectURL = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');

beforeEach(() => {
    let dokumentnummer = 0;
    Object.defineProperty(URL, 'createObjectURL', {
        configurable: true,
        value: vi.fn(() => `blob:dokument-${++dokumentnummer}`),
    });
});

afterEach(() => {
    if (createObjectURL) {
        Object.defineProperty(URL, 'createObjectURL', createObjectURL);
    } else {
        Reflect.deleteProperty(URL, 'createObjectURL');
    }
});

const nesteOppgaveId = '2';

function renderJournalføring(
    dataForManuellJournalføring = lagDataForManuellJournalføring(),
    {
        queryClient = lagTestQueryClient(),
        handlers = [],
    }: { queryClient?: ReturnType<typeof lagTestQueryClient>; handlers?: RequestHandler[] } = {}
) {
    const hentDokument = vi.fn();
    server.use(
        http.get('/familie-ba-sak/api/oppgave/:oppgaveId', () =>
            HttpResponse.json(byggSuksessRessurs(dataForManuellJournalføring))
        ),
        http.get('/familie-ba-sak/api/journalpost/:journalpostId/hent/:dokumentId', ({ params }) => {
            hentDokument(params.journalpostId, params.dokumentId);
            return HttpResponse.json(byggSuksessRessurs(btoa('Testdokument')));
        }),
        http.get('/familie-ba-sak/api/fagsaker/:fagsakId/hent-klagebehandlinger', () =>
            HttpResponse.json(byggSuksessRessurs([]))
        ),
        http.post('/familie-ba-sak/api/fagsaker/hent-fagsaker-paa-person', () =>
            HttpResponse.json(byggSuksessRessurs([]))
        )
    );
    server.use(...handlers);

    const resultat = render(
        <>
            <Link to={`/journalforing/${nesteOppgaveId}`}>Neste oppgave</Link>
            <Routes>
                <Route path="/journalforing/:oppgaveId" element={<ManuellJournalføring />} />
            </Routes>
        </>,
        {
            wrapper: ({ children }) => (
                <TestProviders
                    queryClient={queryClient}
                    initialEntries={[{ pathname: `/journalforing/${dataForManuellJournalføring.oppgave.id}` }]}
                >
                    {children}
                </TestProviders>
            ),
        }
    );

    return { ...resultat, queryClient, hentDokument };
}

describe('ManuellJournalføring', () => {
    test('skal fylle skjemaet og vise første dokument etter innlasting', async () => {
        const dataForManuellJournalføring = lagDataForManuellJournalføring();
        const { screen, user, hentDokument } = renderJournalføring(dataForManuellJournalføring);

        const journalpost = await screen.findByRole('region', { name: 'journalpost' });
        expect(
            within(journalpost).getByRole('heading', { name: dataForManuellJournalføring.journalpost.tittel })
        ).toBeInTheDocument();
        await user.click(within(journalpost).getByRole('button', { expanded: false }));

        expect(within(journalpost).getByRole('combobox')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Journalfør' })).toBeInTheDocument();
        const avsender = screen.getByRole('region', { name: 'Avsenderpanel' });
        expect(within(avsender).getByRole('heading', { name: /Test Testersen/, level: 2 })).toBeInTheDocument();
        const bruker = screen.getByRole('region', { name: 'Brukerpanel' });
        expect(within(bruker).getByRole('heading', { name: /Test Testersen/, level: 2 })).toBeInTheDocument();
        await waitFor(() => expect(screen.getByTitle('dokument')).toHaveAttribute('src', 'blob:dokument-1'));
        expect(hentDokument).toHaveBeenCalledExactlyOnceWith(
            dataForManuellJournalføring.journalpost.journalpostId,
            '101'
        );
    });

    test.each([undefined, null])('skal kunne knytte til ny behandling når minimalFagsak er %s', async minimalFagsak => {
        const dataForManuellJournalføring = lagDataForManuellJournalføring({ minimalFagsak });
        const { screen, user } = renderJournalføring(dataForManuellJournalføring);

        await user.click(await screen.findByRole('checkbox', { name: 'Knytt til ny behandling' }));

        const behandlingstype = screen.getByRole('combobox', { name: 'Velg type behandling' });
        expect(within(behandlingstype).getByRole('option', { name: 'Førstegangsbehandling' })).toBeInTheDocument();
        expect(within(behandlingstype).queryByRole('option', { name: 'Klage' })).not.toBeInTheDocument();
    });

    test.each([undefined, null])('skal kreve at bruker velges når person er %s', async person => {
        const dataForManuellJournalføring = lagDataForManuellJournalføring({ person, minimalFagsak: null });
        const journalfør = vi.fn(() => HttpResponse.json(byggSuksessRessurs('')));
        const { screen, user } = renderJournalføring(dataForManuellJournalføring, {
            handlers: [
                http.post(
                    encodeURI('/familie-ba-sak/api/journalpost/:journalpostId/journalfør/:oppgaveId'),
                    journalfør
                ),
            ],
        });

        const bruker = await screen.findByRole('region', { name: 'Brukerpanel' });
        expect(within(bruker).getByRole('heading', { name: /Ukjent bruker/, level: 2 })).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Journalfør' }));

        expect(await screen.findByRole('link', { name: 'Bruker er ikke satt' })).toBeInTheDocument();
        expect(journalfør).not.toHaveBeenCalled();
    });

    test('skal vise skjemaet uten dokumenthenting når journalposten mangler dokumenter', async () => {
        const dataForManuellJournalføring = lagDataForManuellJournalføring();
        const { screen, hentDokument } = renderJournalføring({
            ...dataForManuellJournalføring,
            journalpost: { ...dataForManuellJournalføring.journalpost, dokumenter: undefined },
        });

        expect(await screen.findByRole('button', { name: 'Journalfør' })).toBeInTheDocument();
        expect(
            screen.getByRole('heading', { name: dataForManuellJournalføring.journalpost.tittel })
        ).toBeInTheDocument();
        expect(screen.queryByTitle('dokument')).not.toBeInTheDocument();
        expect(hentDokument).not.toHaveBeenCalled();
    });

    test.each([true, false])(
        'skal vente på fullført henting med cachedata når serverdata er endret: %s',
        async endredeData => {
            const dataForManuellJournalføring = lagDataForManuellJournalføring();
            const gamleData = lagDataForManuellJournalføring({
                journalpost: {
                    ...dataForManuellJournalføring.journalpost,
                    tittel: endredeData ? 'Gammel journalposttittel' : dataForManuellJournalføring.journalpost.tittel,
                },
            });
            const queryClient = lagTestQueryClient();
            queryClient.setQueryData(
                queryKeys.dataForManuellJournalføring(dataForManuellJournalføring.oppgave.id),
                gamleData
            );
            const svar = Promise.withResolvers<void>();
            const forespurt = Promise.withResolvers<void>();
            const { screen } = renderJournalføring(dataForManuellJournalføring, {
                queryClient,
                handlers: [
                    http.get('/familie-ba-sak/api/oppgave/:oppgaveId', async () => {
                        forespurt.resolve();
                        await svar.promise;
                        return HttpResponse.json(byggSuksessRessurs(dataForManuellJournalføring));
                    }),
                ],
            });

            try {
                await forespurt.promise;
                expect(screen.queryByRole('heading', { name: gamleData.journalpost.tittel })).not.toBeInTheDocument();
                expect(screen.queryByRole('button', { name: 'Journalfør' })).not.toBeInTheDocument();
            } finally {
                svar.resolve();
            }

            expect(
                await screen.findByRole('heading', { name: dataForManuellJournalføring.journalpost.tittel })
            ).toBeInTheDocument();
            if (endredeData) {
                expect(screen.queryByRole('heading', { name: gamleData.journalpost.tittel })).not.toBeInTheDocument();
            }
            await waitFor(() => expect(screen.getByTitle('dokument')).toHaveAttribute('src', 'blob:dokument-1'));
        }
    );

    test('skal bevare brukerens tittel og dokumentvalg ved bakgrunnshenting', async () => {
        const dataForManuellJournalføring = lagDataForManuellJournalføring();
        const { screen, user, queryClient, hentDokument } = renderJournalføring(dataForManuellJournalføring);
        const journalpost = await screen.findByRole('region', { name: 'journalpost' });
        await user.click(within(journalpost).getByRole('button', { expanded: false }));
        await waitFor(() => expect(screen.getByTitle('dokument')).toHaveAttribute('src', 'blob:dokument-1'));

        const combobox = within(journalpost).getByRole('combobox');
        await user.click(combobox);
        const alternativer = document.getElementById(combobox.getAttribute('aria-controls') ?? '');
        if (!alternativer) {
            throw new Error('Fant ikke alternativene til journalposttittelen');
        }
        await user.click(
            within(alternativer).getByRole('option', { name: JournalpostTittel.SØKNAD_OM_UTVIDET_BARNETRYGD })
        );
        const dokumenter = screen.getAllByRole('region', { name: 'Dokumentvelger' });
        const vedlegg = dokumenter.find(dokument =>
            within(dokument).queryByRole('heading', { name: /Vedlegg til søknad/ })
        );
        if (!vedlegg) {
            throw new Error('Fant ikke vedlegget');
        }
        await user.click(within(vedlegg).getByRole('button', { expanded: false }));
        await waitFor(() => expect(screen.getByTitle('dokument')).toHaveAttribute('src', 'blob:dokument-2'));

        const oppdaterteData: IDataForManuellJournalføring = {
            ...dataForManuellJournalføring,
            journalpost: { ...dataForManuellJournalføring.journalpost, tittel: 'Oppdatert tittel fra serveren' },
        };
        server.use(
            http.get('/familie-ba-sak/api/oppgave/:oppgaveId', () =>
                HttpResponse.json(byggSuksessRessurs(oppdaterteData))
            )
        );

        await act(async () => {
            await queryClient.invalidateQueries({
                queryKey: queryKeys.dataForManuellJournalføring(dataForManuellJournalføring.oppgave.id),
            });
        });

        expect(
            queryClient.getQueryData(queryKeys.dataForManuellJournalføring(dataForManuellJournalføring.oppgave.id))
        ).toEqual(oppdaterteData);
        expect(
            screen.getByRole('heading', { name: JournalpostTittel.SØKNAD_OM_UTVIDET_BARNETRYGD })
        ).toBeInTheDocument();
        expect(screen.getByTitle('dokument')).toHaveAttribute('src', 'blob:dokument-2');
        expect(hentDokument).toHaveBeenCalledTimes(2);
    });

    test('skal initialisere skjemaet på nytt ved bytte av oppgave', async () => {
        const dataForManuellJournalføring = lagDataForManuellJournalføring();
        const nesteData = lagDataForManuellJournalføring({
            oppgave: lagOppgave({ ...dataForManuellJournalføring.oppgave, id: nesteOppgaveId, journalpostId: '200' }),
            journalpost: {
                ...dataForManuellJournalføring.journalpost,
                journalpostId: '200',
                tittel: 'Neste journalpost',
                dokumenter: [lagDokumentInfo({ dokumentInfoId: '201', tittel: 'Neste dokument' })],
            },
            minimalFagsak: undefined,
        });
        const { screen, user, hentDokument } = renderJournalføring(dataForManuellJournalføring, {
            handlers: [
                http.get(`/familie-ba-sak/api/oppgave/${nesteOppgaveId}`, () =>
                    HttpResponse.json(byggSuksessRessurs(nesteData))
                ),
            ],
        });
        await screen.findByRole('heading', { name: dataForManuellJournalføring.journalpost.tittel });
        await waitFor(() => expect(screen.getByTitle('dokument')).toHaveAttribute('src', 'blob:dokument-1'));

        await user.click(screen.getByRole('link', { name: 'Neste oppgave' }));

        expect(await screen.findByRole('heading', { name: nesteData.journalpost.tittel })).toBeInTheDocument();
        expect(
            screen.queryByRole('heading', { name: dataForManuellJournalføring.journalpost.tittel })
        ).not.toBeInTheDocument();
        await waitFor(() => expect(hentDokument).toHaveBeenLastCalledWith('200', '201'));
        await waitFor(() => expect(screen.getByTitle('dokument')).toHaveAttribute('src', 'blob:dokument-2'));
    });

    test.each([RessursStatus.FEILET, RessursStatus.FUNKSJONELL_FEIL])('skal vise feilmelding ved %s', async status => {
        const { screen, hentDokument } = renderJournalføring(lagDataForManuellJournalføring(), {
            handlers: [
                http.get('/familie-ba-sak/api/oppgave/:oppgaveId', () =>
                    HttpResponse.json({
                        status,
                        melding: 'Intern feilmelding',
                        frontendFeilmelding: 'Kunne ikke hente journalføringsoppgaven',
                    })
                ),
            ],
        });

        expect(await screen.findByText('Kunne ikke hente journalføringsoppgaven')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Journalfør' })).not.toBeInTheDocument();
        expect(hentDokument).not.toHaveBeenCalled();
    });

    test('skal vise særskilt melding ved manglende tilgang', async () => {
        const { screen, hentDokument } = renderJournalføring(lagDataForManuellJournalføring(), {
            handlers: [
                http.get('/familie-ba-sak/api/oppgave/:oppgaveId', () =>
                    HttpResponse.json({
                        status: RessursStatus.IKKE_TILGANG,
                        melding: 'Ingen tilgang',
                        frontendFeilmelding: 'Generell tilgangsmelding',
                    })
                ),
            ],
        });

        expect(
            await screen.findByText(
                'Kan ikke vise journalføringsoppgave. Personer relatert til journalpost har adressebeskyttelse. Krever ekstra tilganger.'
            )
        ).toBeInTheDocument();
        expect(screen.queryByText('Generell tilgangsmelding')).not.toBeInTheDocument();
        expect(hentDokument).not.toHaveBeenCalled();
    });
});
