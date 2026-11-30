import * as ToastContext from '@context/ToastContext';
import { queryKeys } from '@hooks/keys/queryKeys';
import { AlertType, ToastTyper } from '@komponenter/Toast/typer';
import { byggSuksessRessurs } from '@navikt/familie-typer';
import { useBehandlingContext } from '@sider/Fagsak/Behandling/BehandlingContext';
import type { QueryClient } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { server } from '@testutils/mocks/node';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagBrevmottakerBehandling } from '@testutils/testdata/brevmottakerTestdata';
import { lagTestQueryClient, TestProviders } from '@testutils/testrender';
import { BehandlingId } from '@typer/behandling';
import { Brevmottakertype } from '@typer/brevmottaker';
import { HttpResponse, http } from 'msw';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { BrevmottakerField, type BrevmottakerTransformedFormValues } from '../Felles/Form/useBrevmottakerForm';
import { useBrevmottakerFormBehandling } from './useBrevmottakerFormBehandling';

vi.mock('@sider/Fagsak/Behandling/BehandlingContext');

const behandlingId = BehandlingId.fra(42);
const OPPRETT_BREVMOTTAKER_URL = '/familie-ba-sak/api/brevmottaker/:behandlingId';
const behandling = lagBehandling({ behandlingId });
const oppdatertBehandling = lagBehandling({ behandlingId, brevmottakere: [lagBrevmottakerBehandling()] });
const settÅpenBehandling = vi.fn();
const settToast = vi.fn();
let queryClient: QueryClient;

function Wrapper({ children }: PropsWithChildren) {
    return <TestProviders queryClient={queryClient}>{children}</TestProviders>;
}

const values: BrevmottakerTransformedFormValues = {
    [BrevmottakerField.BREVMOTTAKERTYPE]: Brevmottakertype.VERGE,
    [BrevmottakerField.NAVN]: 'Vera Verge',
    [BrevmottakerField.LAND]: 'NO',
    [BrevmottakerField.ADRESSELINJE_1]: 'Gate 1',
    [BrevmottakerField.ADRESSELINJE_2]: '',
    [BrevmottakerField.POSTNUMMER]: '0010',
    [BrevmottakerField.POSTSTED]: 'Oslo',
};

describe('useBrevmottakerFormBehandling', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        queryClient = lagTestQueryClient();
        vi.mocked(useBehandlingContext).mockReturnValue({ behandling, settÅpenBehandling });
        vi.spyOn(ToastContext, 'useToastContext').mockReturnValue({
            settToast,
            settToasts: vi.fn(),
            toasts: {},
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    test('skal lagre brevmottakeren på behandlingen, oppdatere behandlingen og vise en suksessmelding', async () => {
        // Arrange
        const onSubmitSuccess = vi.fn();
        const forespørsel = vi.fn();

        server.use(
            http.post(OPPRETT_BREVMOTTAKER_URL, async ({ params, request }) => {
                forespørsel({ params, body: await request.json() });
                return HttpResponse.json(byggSuksessRessurs(oppdatertBehandling));
            })
        );

        const { result } = renderHook(
            () => {
                const { form, onSubmit } = useBrevmottakerFormBehandling({ onSubmitSuccess });
                return { onSubmit, rootFeilmelding: form.formState.errors.root?.message };
            },
            { wrapper: Wrapper }
        );

        // Act
        await act(() => result.current.onSubmit(values));

        // Assert
        expect(forespørsel).toHaveBeenCalledExactlyOnceWith({
            params: { behandlingId: '42' },
            body: {
                type: Brevmottakertype.VERGE,
                navn: 'Vera Verge',
                adresselinje1: 'Gate 1',
                postnummer: '0010',
                poststed: 'Oslo',
                landkode: 'NO',
            },
        });
        expect(queryClient.getQueryData(queryKeys.behandling(behandlingId))).toEqual(oppdatertBehandling);
        expect(settÅpenBehandling).toHaveBeenCalledWith(oppdatertBehandling);
        expect(settToast).toHaveBeenCalledWith(ToastTyper.BREVMOTTAKER_LAGRET, {
            alertType: AlertType.SUCCESS,
            tekst: 'Brevmottaker ble lagret',
        });
        expect(onSubmitSuccess).toHaveBeenCalledOnce();
        expect(result.current.rootFeilmelding).toBeUndefined();
    });

    test('skal vise feilmelding uten å oppdatere behandlingen når lagring feiler', async () => {
        // Arrange
        const onSubmitSuccess = vi.fn();

        server.use(
            http.post(OPPRETT_BREVMOTTAKER_URL, () =>
                HttpResponse.json({
                    status: 'FUNKSJONELL_FEIL',
                    melding: 'Kunne ikke lagre brevmottaker',
                    frontendFeilmelding: 'Brevmottakeren kunne ikke lagres.',
                })
            )
        );

        const { result } = renderHook(
            () => {
                const { form, onSubmit } = useBrevmottakerFormBehandling({ onSubmitSuccess });
                return { onSubmit, rootFeilmelding: form.formState.errors.root?.message };
            },
            { wrapper: Wrapper }
        );

        // Act
        await act(() => result.current.onSubmit(values));

        // Assert
        expect(result.current.rootFeilmelding).toBe('Brevmottakeren kunne ikke lagres.');
        expect(queryClient.getQueryData(queryKeys.behandling(behandlingId))).toBeUndefined();
        expect(settÅpenBehandling).not.toHaveBeenCalled();
        expect(settToast).not.toHaveBeenCalled();
        expect(onSubmitSuccess).not.toHaveBeenCalled();
    });
});
