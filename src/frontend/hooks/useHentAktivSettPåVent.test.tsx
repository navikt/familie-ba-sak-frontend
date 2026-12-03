import { hentAktivSettPåVent } from '@api/hentAktivSettPåVent';
import { queryKeys } from '@hooks/keys/queryKeys';
import { renderHook, waitFor } from '@testing-library/react';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagSettPåVent } from '@testutils/testdata/settPåVentTestdata';
import { lagTestQueryClient, TestProviders } from '@testutils/testrender';
import type { PropsWithChildren } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useHentAktivSettPåVent } from './useHentAktivSettPåVent';

vi.mock('@api/hentAktivSettPåVent');

afterEach(() => {
    vi.clearAllMocks();
});

describe('useHentAktivSettPåVent', () => {
    test('skal hente aktiv sett på vent for behandlingen', async () => {
        // Arrange
        const settPåVent = lagSettPåVent();
        vi.mocked(hentAktivSettPåVent).mockResolvedValue(settPåVent);

        // Act
        const { result } = renderHook(() => useHentAktivSettPåVent(BEHANDLING_ID), { wrapper: TestProviders });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentAktivSettPåVent).toHaveBeenCalledWith(BEHANDLING_ID);
        expect(result.current.data).toBe(settPåVent);
    });

    test('skal gi null når behandlingen ikke er satt på vent', async () => {
        // Arrange
        vi.mocked(hentAktivSettPåVent).mockResolvedValue(null);

        // Act
        const { result } = renderHook(() => useHentAktivSettPåVent(BEHANDLING_ID), { wrapper: TestProviders });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toBeNull();
    });

    test('skal ikke hente aktiv sett på vent når enabled er false', () => {
        // Act
        const { result } = renderHook(() => useHentAktivSettPåVent(BEHANDLING_ID, { enabled: false }), {
            wrapper: TestProviders,
        });

        // Assert
        expect(result.current.fetchStatus).toBe('idle');
        expect(hentAktivSettPåVent).not.toHaveBeenCalled();
    });

    test('skal sette isError ved feil fra api-funksjon', async () => {
        // Arrange
        vi.mocked(hentAktivSettPåVent).mockRejectedValue(new Error('Noe gikk galt'));

        // Act
        const { result } = renderHook(() => useHentAktivSettPåVent(BEHANDLING_ID), { wrapper: TestProviders });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });

    test('skal hente aktiv sett på vent på nytt når behandlingen åpnes igjen', async () => {
        // Arrange
        vi.mocked(hentAktivSettPåVent).mockResolvedValue(lagSettPåVent());
        const queryClient = lagTestQueryClient();
        const wrapper = ({ children }: PropsWithChildren) => (
            <TestProviders queryClient={queryClient}>{children}</TestProviders>
        );
        const førsteVisning = renderHook(() => useHentAktivSettPåVent(BEHANDLING_ID), { wrapper });
        await waitFor(() => expect(førsteVisning.result.current.isSuccess).toBe(true));
        førsteVisning.unmount();
        await waitFor(() =>
            expect(queryClient.getQueryState(queryKeys.aktivSettPåVent(BEHANDLING_ID))).toBeUndefined()
        );

        // Act
        const { result } = renderHook(() => useHentAktivSettPåVent(BEHANDLING_ID), { wrapper });

        // Assert
        expect(result.current.isPending).toBe(true);
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentAktivSettPåVent).toHaveBeenCalledTimes(2);
    });
});
