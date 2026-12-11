import { apiClient } from '@api/client/apiClient';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagUtbetalingsperiode } from '@testutils/testdata/vedtaksperiodeTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { hentUtbetalingsperioder } from './hentUtbetalingsperioder';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { get: vi.fn() },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('hentUtbetalingsperioder', () => {
    test('kaller GET med riktig URL, og får forventet resultat', async () => {
        // Arrange
        const utbetalingsperioder = [lagUtbetalingsperiode()];
        vi.mocked(apiClient.get).mockResolvedValue(utbetalingsperioder);

        // Act
        const result = await hentUtbetalingsperioder(BEHANDLING_ID);

        // Assert
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/behandlinger/${BEHANDLING_ID}/utbetalingsperioder`,
        });
        expect(result).toEqual(utbetalingsperioder);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(hentUtbetalingsperioder(BEHANDLING_ID)).rejects.toThrow();
    });
});
