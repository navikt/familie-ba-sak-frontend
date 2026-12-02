import { apiClient } from '@api/client/apiClient';
import { hentBarnetrygdbehandlinger } from '@api/hentBarnetrygdbehandlinger';
import { lagVisningBehandling } from '@testutils/testdata/behandlingTestdata';
import { FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('hentBarnetrygdbehandlinger', () => {
    test('kaller apiClient.get med riktig URL og returnerer forventet resultat', async () => {
        const behandlinger = [lagVisningBehandling()];
        vi.mocked(apiClient.get).mockResolvedValue(behandlinger);

        const result = await hentBarnetrygdbehandlinger(FAGSAK_ID);

        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/behandlinger/fagsak/${FAGSAK_ID}`,
        });
        expect(result).toBe(behandlinger);
    });

    test('kaster feil ved avvist promise', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentBarnetrygdbehandlinger(FAGSAK_ID)).rejects.toThrow('Noe gikk galt');
    });
});
