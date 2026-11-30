import { oppdaterBehandlingsresultat } from '@api/oppdaterBehandlingsresultat';
import { renderHook, waitFor } from '@testing-library/react';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { TestProviders } from '@testutils/testrender';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useOppdaterBehandlingsresultat } from './useOppdaterBehandlingsresultat';

vi.mock('@api/oppdaterBehandlingsresultat');

const behandlingId = BehandlingId.fra(123);

afterEach(() => {
    vi.clearAllMocks();
});

describe('useOppdaterBehandlingsresultat', () => {
    test('kaller oppdaterBehandlingsresultat med riktig behandlingId', async () => {
        // Arrange
        const behandling = lagBehandling({ behandlingId });
        vi.mocked(oppdaterBehandlingsresultat).mockResolvedValue(behandling);

        const { result } = renderHook(() => useOppdaterBehandlingsresultat(), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate({ behandlingId: behandling.behandlingId });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(oppdaterBehandlingsresultat).toHaveBeenCalledWith(behandling.behandlingId);
        expect(result.current.data).toEqual(behandling);
    });

    test('kaller onSuccess-callback med behandling ved vellykket mutasjon', async () => {
        // Arrange
        const behandling = lagBehandling({ behandlingId });
        const onSuccess = vi.fn();
        vi.mocked(oppdaterBehandlingsresultat).mockResolvedValue(behandling);

        const { result } = renderHook(() => useOppdaterBehandlingsresultat({ onSuccess }), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate({ behandlingId: behandling.behandlingId });

        // Assert
        await waitFor(() =>
            expect(onSuccess).toHaveBeenCalledWith(
                behandling,
                { behandlingId: behandling.behandlingId },
                undefined,
                expect.any(Object)
            )
        );
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(oppdaterBehandlingsresultat).mockRejectedValue(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useOppdaterBehandlingsresultat(), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate({ behandlingId });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
