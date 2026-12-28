import * as ToastContext from '@context/ToastContext';
import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandlingId } from '@hooks/useBehandlingId';
import { useErLesevisning } from '@hooks/useErLesevisning';
import { AlertType, ToastTyper } from '@komponenter/Toast/typer';
import { byggSuksessRessurs } from '@navikt/familie-typer';
import { noop, type QueryClient } from '@tanstack/react-query';
import { waitFor } from '@testing-library/react';
import { server } from '@testutils/mocks/node';
import { lagQueryClient } from '@testutils/queryClient';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagBrevmottakerBehandling } from '@testutils/testdata/brevmottakerTestdata';
import { render, TestProviders } from '@testutils/testrender';
import type { BrevmottakerBehandling } from '@typer/brevmottaker';
import { HttpResponse, http } from 'msw';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { BrevmottakerDetaljerBehandling } from './BrevmottakerDetaljerBehandling';

vi.mock('@hooks/useErLesevisning');
vi.mock('@hooks/useBehandlingId');

const SLETT_BREVMOTTAKER_URL = '/familie-ba-sak/api/brevmottaker/:behandlingId/:brevmottakerId';
const brevmottaker = lagBrevmottakerBehandling({ id: 7 });
const oppdaterteBrevmottakere: BrevmottakerBehandling[] = [];
const settToast = vi.fn();
let queryClient: QueryClient;

describe('BrevmottakerDetaljerBehandling', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        queryClient = lagQueryClient();
        vi.mocked(useErLesevisning).mockReturnValue(false);
        vi.mocked(useBehandlingId).mockReturnValue(BEHANDLING_ID);
        vi.spyOn(ToastContext, 'useToastContext').mockReturnValue({
            settToast,
            settToasts: vi.fn(),
            toasts: {},
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    test('skal vise brevmottakeren uten fjern-knapp i lesevisning', () => {
        // Arrange
        vi.mocked(useErLesevisning).mockReturnValue(true);

        // Act
        const { screen } = render(<BrevmottakerDetaljerBehandling brevmottaker={brevmottaker} />);

        // Assert
        expect(screen.getByRole('heading', { name: 'Fullmektig' })).toBeInTheDocument();
        expect(screen.getByText(brevmottaker.navn)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Fjern fullmektig' })).not.toBeInTheDocument();
    });

    test('skal slette riktig brevmottaker, oppdatere brevmottakerne, invalidere historikkinnslag og vise en suksessmelding', async () => {
        // Arrange
        const slettForespørsel = vi.fn();

        queryClient.setQueryData(queryKeys.historikkinnslag(BEHANDLING_ID), []);

        server.use(
            http.delete(SLETT_BREVMOTTAKER_URL, ({ params }) => {
                slettForespørsel(params);
                return HttpResponse.json(byggSuksessRessurs(oppdaterteBrevmottakere));
            })
        );

        const { screen, user } = render(<BrevmottakerDetaljerBehandling brevmottaker={brevmottaker} />, {
            wrapper: ({ children }) => <TestProviders queryClient={queryClient}>{children}</TestProviders>,
        });

        // Act
        await user.click(screen.getByRole('button', { name: 'Fjern fullmektig' }));

        // Assert
        await waitFor(() => {
            expect(queryClient.getQueryData(queryKeys.brevmottakere(BEHANDLING_ID))).toEqual(oppdaterteBrevmottakere);
            expect(settToast).toHaveBeenCalledWith(ToastTyper.BREVMOTTAKER_FJERNET, {
                alertType: AlertType.SUCCESS,
                tekst: 'Brevmottaker fjernet',
            });
        });
        expect(queryClient.getQueryState(queryKeys.historikkinnslag(BEHANDLING_ID))?.isInvalidated).toBe(true);
        expect(slettForespørsel).toHaveBeenCalledExactlyOnceWith({
            behandlingId: String(BEHANDLING_ID),
            brevmottakerId: '7',
        });
    });

    test('skal avbryte pågående henting av brevmottakere slik at utdaterte data ikke overskriver slettet resultat', async () => {
        // Arrange
        let fullførHenting: () => void = () => {};

        void queryClient
            .query({
                queryKey: queryKeys.brevmottakere(BEHANDLING_ID),
                queryFn: () =>
                    new Promise(resolve => {
                        fullførHenting = () => resolve([brevmottaker]);
                    }),
            })
            .catch(noop);

        server.use(
            http.delete(SLETT_BREVMOTTAKER_URL, () => HttpResponse.json(byggSuksessRessurs(oppdaterteBrevmottakere)))
        );

        const { screen, user } = render(<BrevmottakerDetaljerBehandling brevmottaker={brevmottaker} />, {
            wrapper: ({ children }) => <TestProviders queryClient={queryClient}>{children}</TestProviders>,
        });

        // Act
        await user.click(screen.getByRole('button', { name: 'Fjern fullmektig' }));

        await waitFor(() => expect(settToast).toHaveBeenCalled());

        fullførHenting();

        await new Promise(resolve => setTimeout(resolve, 0));

        // Assert
        expect(queryClient.getQueryData(queryKeys.brevmottakere(BEHANDLING_ID))).toEqual(oppdaterteBrevmottakere);
    });

    test('skal deaktivere fjern-knappen mens brevmottakeren slettes', async () => {
        // Arrange
        let fullførForespørsel: () => void = () => {};

        const forespørselFullført = new Promise<void>(resolve => {
            fullførForespørsel = resolve;
        });

        server.use(
            http.delete(SLETT_BREVMOTTAKER_URL, async () => {
                await forespørselFullført;
                return HttpResponse.json(byggSuksessRessurs(oppdaterteBrevmottakere));
            })
        );

        const { screen, user } = render(<BrevmottakerDetaljerBehandling brevmottaker={brevmottaker} />, {
            wrapper: ({ children }) => <TestProviders queryClient={queryClient}>{children}</TestProviders>,
        });

        const fjernKnapp = screen.getByRole('button', { name: 'Fjern fullmektig' });

        // Act & assert
        try {
            await user.click(fjernKnapp);
            await waitFor(() => expect(fjernKnapp).toBeDisabled());
            expect(queryClient.getQueryData(queryKeys.brevmottakere(BEHANDLING_ID))).toBeUndefined();
            expect(settToast).not.toHaveBeenCalled();
        } finally {
            fullførForespørsel();
        }

        await waitFor(() => expect(fjernKnapp).toBeEnabled());
        expect(queryClient.getQueryData(queryKeys.brevmottakere(BEHANDLING_ID))).toEqual(oppdaterteBrevmottakere);
    });

    test('skal vise feil uten å oppdatere brevmottakerne eller vise en suksessmelding når sletting feiler', async () => {
        // Arrange
        server.use(
            http.delete(SLETT_BREVMOTTAKER_URL, () =>
                HttpResponse.json({
                    status: 'FUNKSJONELL_FEIL',
                    melding: 'Kunne ikke slette brevmottaker',
                    frontendFeilmelding: 'Brevmottakeren kunne ikke fjernes.',
                })
            )
        );

        const { screen, user } = render(<BrevmottakerDetaljerBehandling brevmottaker={brevmottaker} />, {
            wrapper: ({ children }) => <TestProviders queryClient={queryClient}>{children}</TestProviders>,
        });

        // Act
        await user.click(screen.getByRole('button', { name: 'Fjern fullmektig' }));

        // Assert
        expect(await screen.findByText('Brevmottakeren kunne ikke fjernes.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Fjern fullmektig' })).toBeEnabled();
        expect(queryClient.getQueryData(queryKeys.brevmottakere(BEHANDLING_ID))).toBeUndefined();
        expect(settToast).not.toHaveBeenCalled();
    });
});
