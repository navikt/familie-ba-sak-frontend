import { apiClient } from '@api/client/apiClient';
import { hentAktivSettPåVent } from '@api/hentAktivSettPåVent';
import { lagSettPåVent } from '@testutils/testdata/settPåVentTestdata';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const behandlingId = BehandlingId.fra(1);

describe('hentAktivSettPåVent', () => {
    test('skal hente aktiv sett på vent for behandlingen', async () => {
        // Arrange
        const settPåVent = lagSettPåVent();
        vi.mocked(apiClient.get).mockResolvedValueOnce(settPåVent);

        // Act
        const svar = await hentAktivSettPåVent(behandlingId);

        // Assert
        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/sett-på-vent/behandling/${behandlingId}`,
        });
        expect(svar).toEqual(settPåVent);
    });

    test('skal returnere null når behandlingen ikke er satt på vent', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockResolvedValueOnce(null);

        // Act
        const svar = await hentAktivSettPåVent(behandlingId);

        // Assert
        expect(svar).toBeNull();
    });

    test('skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & Assert
        await expect(hentAktivSettPåVent(behandlingId)).rejects.toThrow('Noe gikk galt');
    });
});
