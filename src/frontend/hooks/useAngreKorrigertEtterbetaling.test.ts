import { angreKorrigertEtterbetaling } from '@api/angreKorrigertEtterbetaling';
import { useAngreKorrigertEtterbetaling } from '@hooks/useAngreKorrigertEtterbetaling';
import { renderHook, waitFor } from '@testing-library/react';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagKorrigertEtterbetaling } from '@testutils/testdata/korrigertEtterbetalingTestdata';
import { TestProviders } from '@testutils/testrender';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/angreKorrigertEtterbetaling');

afterEach(() => {
    vi.clearAllMocks();
});

const korrigertEtterbetaling = lagKorrigertEtterbetaling();

describe('useAngreKorrigertEtterbetaling', () => {
    test('kaller angreKorrigertEtterbetaling med riktig payload', async () => {
        // Arrange
        vi.mocked(angreKorrigertEtterbetaling).mockResolvedValue(korrigertEtterbetaling);

        const { result } = renderHook(() => useAngreKorrigertEtterbetaling(), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate(BEHANDLING_ID);

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(angreKorrigertEtterbetaling).toHaveBeenCalledWith(BEHANDLING_ID);
        expect(result.current.data).toEqual(korrigertEtterbetaling);
    });

    test('skal kalle onSuccess-callback ved vellykket mutasjon', async () => {
        // Arrange
        const onSuccess = vi.fn();
        vi.mocked(angreKorrigertEtterbetaling).mockResolvedValue(korrigertEtterbetaling);

        const { result } = renderHook(() => useAngreKorrigertEtterbetaling({ onSuccess }), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate(BEHANDLING_ID);

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(onSuccess).toHaveBeenCalledWith(korrigertEtterbetaling, BEHANDLING_ID, undefined, expect.any(Object));
    });

    test('skal sette isError dersom angreKorrigertEtterbetaling feiler', async () => {
        // Arrange
        const feilmelding = new Error('Noe gikk galt');
        vi.mocked(angreKorrigertEtterbetaling).mockRejectedValueOnce(feilmelding);

        const { result } = renderHook(() => useAngreKorrigertEtterbetaling(), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate(BEHANDLING_ID);

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
