import { slettRefusjonEøs } from '@api/slettRefusjonEøs';
import { useSlettRefusjonEøs } from '@hooks/useSlettRefusjonEøs';
import { renderHook, waitFor } from '@testing-library/react';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagRefusjonEøs } from '@testutils/testdata/refusjonEøsTestdata';
import { TestProviders } from '@testutils/testrender';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/slettRefusjonEøs');

afterEach(() => {
    vi.clearAllMocks();
});

const refusjonEøsPerioder = [lagRefusjonEøs()];

const parameters = { behandlingId: BEHANDLING_ID, refusjonEøsId: 5 };

describe('useSlettRefusjonEøs', () => {
    test('skal kalle slettRefusjonEøs med riktige parametere', async () => {
        // Arrange
        vi.mocked(slettRefusjonEøs).mockResolvedValue(refusjonEøsPerioder);

        const { result } = renderHook(() => useSlettRefusjonEøs({ refusjonEøsId: 5 }), { wrapper: TestProviders });

        // Act
        result.current.mutate(parameters);

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(slettRefusjonEøs).toHaveBeenCalledWith(BEHANDLING_ID, 5);
        expect(result.current.data).toEqual(refusjonEøsPerioder);
    });

    test('skal kalle onSuccess-callback ved vellykket mutasjon', async () => {
        // Arrange
        const onSuccess = vi.fn();
        vi.mocked(slettRefusjonEøs).mockResolvedValue(refusjonEøsPerioder);

        const { result } = renderHook(() => useSlettRefusjonEøs({ refusjonEøsId: 5, onSuccess }), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate(parameters);

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(onSuccess).toHaveBeenCalledWith(refusjonEøsPerioder, parameters, undefined, expect.any(Object));
    });

    test('skal sette isError dersom slettRefusjonEøs feiler', async () => {
        // Arrange
        vi.mocked(slettRefusjonEøs).mockRejectedValueOnce(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useSlettRefusjonEøs({ refusjonEøsId: 5 }), { wrapper: TestProviders });

        // Act
        result.current.mutate(parameters);

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
