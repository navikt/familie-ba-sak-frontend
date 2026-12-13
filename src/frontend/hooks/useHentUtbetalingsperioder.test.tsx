import { hentUtbetalingsperioder } from '@api/hentUtbetalingsperioder';
import { renderHook, waitFor } from '@testing-library/react';
import { server } from '@testutils/mocks/node';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagSaksbehandler } from '@testutils/testdata/saksbehandlerTestdata';
import { lagUtbetalingsperiode } from '@testutils/testdata/vedtaksperiodeTestdata';
import { TestProviders } from '@testutils/testrender';
import { HttpResponse, http } from 'msw';
import type { PropsWithChildren } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useHentUtbetalingsperioder } from './useHentUtbetalingsperioder';

vi.mock('@api/hentUtbetalingsperioder');

const VEILEDER_GRUPPE = '93a26831-9866-4410-927b-74ff51a9107c';

afterEach(() => {
    vi.clearAllMocks();
});

describe('useHentUtbetalingsperioder', () => {
    test('henter utbetalingsperiodene for behandlingen', async () => {
        // Arrange
        const utbetalingsperioder = [lagUtbetalingsperiode()];
        vi.mocked(hentUtbetalingsperioder).mockResolvedValue(utbetalingsperioder);

        // Act
        const { result } = renderHook(() => useHentUtbetalingsperioder(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentUtbetalingsperioder).toHaveBeenCalledWith(BEHANDLING_ID);
        expect(result.current.data).toBe(utbetalingsperioder);
    });

    test('obfuskerer navn når saksbehandler ikke har skrivetilgang', async () => {
        // Arrange
        const saksbehandler = lagSaksbehandler({ groups: [VEILEDER_GRUPPE] });
        server.use(http.get('/user/profile', () => HttpResponse.json(saksbehandler)));
        vi.mocked(hentUtbetalingsperioder).mockResolvedValue([lagUtbetalingsperiode()]);
        const wrapper = ({ children }: PropsWithChildren) => (
            <TestProviders saksbehandler={saksbehandler}>{children}</TestProviders>
        );

        // Act
        const { result } = renderHook(() => useHentUtbetalingsperioder(BEHANDLING_ID), { wrapper });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data?.[0].utbetalingsperiodeDetaljer.map(detalj => detalj.person.navn)).toEqual([
            'Søker Søkersen',
        ]);
    });

    test('setter isError ved feil fra api-funksjon', async () => {
        // Arrange
        vi.mocked(hentUtbetalingsperioder).mockRejectedValue(new Error('Noe gikk galt'));

        // Act
        const { result } = renderHook(() => useHentUtbetalingsperioder(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
