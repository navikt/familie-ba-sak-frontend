import { apiClient } from '@api/client/apiClient';
import { hentVedtak } from '@api/hentVedtak';
import { lagVedtak } from '@testutils/testdata/vedtakTestdata';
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

const vedtak = lagVedtak();

describe('hentVedtak', () => {
    test('skal hente vedtaket for behandlingen', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(vedtak);

        const svar = await hentVedtak(behandlingId);

        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/vedtak/behandling/${behandlingId}`,
        });
        expect(svar).toEqual(vedtak);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentVedtak(behandlingId)).rejects.toThrow('Noe gikk galt');
    });
});
