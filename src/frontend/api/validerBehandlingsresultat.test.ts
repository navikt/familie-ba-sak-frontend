import { apiClient } from '@api/client/apiClient';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { validerBehandlingsresultat } from './validerBehandlingsresultat';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { get: vi.fn() },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('validerBehandlingsresultat', () => {
    test('kaller GET med riktig URL, og får forventet resultat', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockResolvedValue(true);

        // Act
        const result = await validerBehandlingsresultat(BEHANDLING_ID);

        // Assert
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/behandlinger/${BEHANDLING_ID}/steg/behandlingsresultat/valider`,
        });
        expect(result).toBe(true);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(validerBehandlingsresultat(BEHANDLING_ID)).rejects.toThrow();
    });
});
