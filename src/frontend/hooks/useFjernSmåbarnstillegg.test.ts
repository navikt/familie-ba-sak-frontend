import { fjernSmåbarnstillegg } from '@api/fjernSmåbarnstillegg';
import { renderHook, waitFor } from '@testing-library/react';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { TestProviders } from '@testutils/testrender';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useFjernSmåbarnstillegg } from './useFjernSmåbarnstillegg';

vi.mock('@api/fjernSmåbarnstillegg');

const behandlingId = BehandlingId.fra(123);

afterEach(() => {
    vi.clearAllMocks();
});

const parameters = { behandlingId, årMåned: '2025-01' };

describe('useFjernSmåbarnstillegg', () => {
    test('kaller fjernSmåbarnstillegg med riktig payload og behandlingId', async () => {
        // Arrange
        const behandling = lagBehandling({ behandlingId });
        vi.mocked(fjernSmåbarnstillegg).mockResolvedValue(behandling);

        const { result } = renderHook(() => useFjernSmåbarnstillegg(), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate(parameters);

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(fjernSmåbarnstillegg).toHaveBeenCalledWith({ årMåned: parameters.årMåned }, parameters.behandlingId);
        expect(result.current.data).toEqual(behandling);
    });

    test('kaller onSuccess-callback med behandling ved vellykket mutasjon', async () => {
        // Arrange
        const behandling = lagBehandling({ behandlingId });
        const onSuccess = vi.fn();
        vi.mocked(fjernSmåbarnstillegg).mockResolvedValue(behandling);

        const { result } = renderHook(() => useFjernSmåbarnstillegg({ onSuccess }), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate(parameters);

        // Assert
        await waitFor(() =>
            expect(onSuccess).toHaveBeenCalledWith(behandling, parameters, undefined, expect.any(Object))
        );
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(fjernSmåbarnstillegg).mockRejectedValue(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useFjernSmåbarnstillegg(), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate(parameters);

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
