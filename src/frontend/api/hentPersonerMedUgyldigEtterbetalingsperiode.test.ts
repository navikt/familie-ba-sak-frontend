import { apiClient } from '@api/client/apiClient';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { hentPersonerMedUgyldigEtterbetalingsperiode } from './hentPersonerMedUgyldigEtterbetalingsperiode';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { get: vi.fn() },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('hentPersonerMedUgyldigEtterbetalingsperiode', () => {
    test('kaller GET med riktig URL, og får forventet resultat', async () => {
        // Arrange
        const personer = ['12345678901', '10987654321'];
        vi.mocked(apiClient.get).mockResolvedValue(personer);

        // Act
        const result = await hentPersonerMedUgyldigEtterbetalingsperiode(BEHANDLING_ID);

        // Assert
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/behandlinger/${BEHANDLING_ID}/personer-med-ugyldig-etterbetalingsperiode`,
        });
        expect(result).toEqual(personer);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(hentPersonerMedUgyldigEtterbetalingsperiode(BEHANDLING_ID)).rejects.toThrow();
    });
});
