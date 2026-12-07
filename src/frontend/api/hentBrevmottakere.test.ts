import { apiClient } from '@api/client/apiClient';
import { hentBrevmottakere } from '@api/hentBrevmottakere';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagBrevmottakerBehandling } from '@testutils/testdata/brevmottakerTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const brevmottakere = [lagBrevmottakerBehandling()];

describe('hentBrevmottakere', () => {
    test('skal hente brevmottakere for behandlingen', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockResolvedValueOnce(brevmottakere);

        // Act
        const svar = await hentBrevmottakere(BEHANDLING_ID);

        // Assert
        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/brevmottaker/${BEHANDLING_ID}`,
        });
        expect(svar).toEqual(brevmottakere);
    });

    test('skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockRejectedValueOnce(new Error('Noe gikk galt'));

        // Act & assert
        await expect(hentBrevmottakere(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
