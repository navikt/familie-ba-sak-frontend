import { apiClient } from '@api/client/apiClient';
import { hentEndretUtbetalingAndeler } from '@api/hentEndretUtbetalingAndeler';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagEndretUtbetalingAndel } from '@testutils/testdata/endretUtbetalingAndelTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('hentEndretUtbetalingAndeler', () => {
    test('skal hente de endrede utbetalingsandelene for behandlingen', async () => {
        // Arrange
        const endretUtbetalingAndeler = [lagEndretUtbetalingAndel()];
        vi.mocked(apiClient.get).mockResolvedValueOnce(endretUtbetalingAndeler);

        // Act
        const svar = await hentEndretUtbetalingAndeler(BEHANDLING_ID);

        // Assert
        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/endretutbetalingandel/behandling/${BEHANDLING_ID}`,
        });
        expect(svar).toEqual(endretUtbetalingAndeler);
    });

    test('skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & Assert
        await expect(hentEndretUtbetalingAndeler(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
