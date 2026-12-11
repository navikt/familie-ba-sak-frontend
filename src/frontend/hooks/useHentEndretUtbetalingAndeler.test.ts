import { hentEndretUtbetalingAndeler } from '@api/hentEndretUtbetalingAndeler';
import { renderHook, waitFor } from '@testing-library/react';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagEndretUtbetalingAndel } from '@testutils/testdata/endretUtbetalingAndelTestdata';
import { TestProviders } from '@testutils/testrender';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useHentEndretUtbetalingAndeler } from './useHentEndretUtbetalingAndeler';

vi.mock('@api/hentEndretUtbetalingAndeler');

afterEach(() => {
    vi.clearAllMocks();
});

describe('useHentEndretUtbetalingAndeler', () => {
    test('skal hente de endrede utbetalingsandelene for behandlingen', async () => {
        // Arrange
        const endretUtbetalingAndeler = [lagEndretUtbetalingAndel()];
        vi.mocked(hentEndretUtbetalingAndeler).mockResolvedValue(endretUtbetalingAndeler);

        // Act
        const { result } = renderHook(() => useHentEndretUtbetalingAndeler(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentEndretUtbetalingAndeler).toHaveBeenCalledWith(BEHANDLING_ID);
        expect(result.current.data).toBe(endretUtbetalingAndeler);
    });

    test('skal sette isError ved feil fra api-funksjon', async () => {
        // Arrange
        vi.mocked(hentEndretUtbetalingAndeler).mockRejectedValue(new Error('Noe gikk galt'));

        // Act
        const { result } = renderHook(() => useHentEndretUtbetalingAndeler(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
