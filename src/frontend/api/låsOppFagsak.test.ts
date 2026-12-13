import { apiClient } from '@api/client/apiClient';
import { låsOppFagsak } from '@api/låsOppFagsak';
import { FAGSAK_ID, lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        patch: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('låsOppFagsak', () => {
    test('skal sende forespørsel om å låse opp fagsak', async () => {
        // Arrange
        const payload = { begrunnelse: 'En begrunnelse' };
        const fagsak = lagFagsak();
        vi.mocked(apiClient.patch).mockResolvedValueOnce(fagsak);

        // Act
        const svar = await låsOppFagsak(fagsak.id, payload);

        // Assert
        expect(apiClient.patch).toHaveBeenCalledTimes(1);
        expect(apiClient.patch).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/fagsaker/${fagsak.id}/laas-opp`,
            data: payload,
        });
        expect(svar).toEqual(fagsak);
    });

    test('skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.patch).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(låsOppFagsak(FAGSAK_ID, { begrunnelse: 'En begrunnelse' })).rejects.toThrow('Noe gikk galt');
    });
});
