import { apiClient } from '@api/client/apiClient';
import { oppdaterBehandlingsresultat } from '@api/oppdaterBehandlingsresultat';
import { BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { post: vi.fn() },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('oppdaterBehandlingsresultat', () => {
    test('skal sende POST til behandlingsresultat-steget og returnere behandlingen', async () => {
        // Arrange
        const behandling = lagBehandling();

        vi.mocked(apiClient.post).mockResolvedValue(behandling);

        // Act
        const svar = await oppdaterBehandlingsresultat(behandling.behandlingId);

        // Assert
        expect(apiClient.post).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/behandlinger/${behandling.behandlingId}/steg/behandlingsresultat`,
        });
        expect(svar).toEqual(behandling);
    });

    test('skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.post).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(oppdaterBehandlingsresultat(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
