import { apiClient } from '@api/client/apiClient';
import { oppdaterBehandlingsresultat } from '@api/oppdaterBehandlingsresultat';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { post: vi.fn() },
}));

const behandlingId = BehandlingId.fra(123);

afterEach(() => {
    vi.clearAllMocks();
});

describe('oppdaterBehandlingsresultat', () => {
    test('skal sende POST til behandlingsresultat-steget og returnere behandlingen', async () => {
        // Arrange
        const behandling = lagBehandling({ behandlingId });
        vi.mocked(apiClient.post).mockResolvedValue(behandling);

        // Act
        const svar = await oppdaterBehandlingsresultat(behandlingId);

        // Assert
        expect(apiClient.post).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/behandlinger/${behandlingId}/steg/behandlingsresultat`,
        });
        expect(svar).toEqual(behandling);
    });

    test('skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.post).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(oppdaterBehandlingsresultat(behandlingId)).rejects.toThrow('Noe gikk galt');
    });
});
