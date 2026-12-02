import { apiClient } from '@api/client/apiClient';
import { hentKorrigertVedtak } from '@api/hentKorrigertVedtak';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagKorrigertVedtak } from '@testutils/testdata/korrigertVedtakTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const korrigertVedtak = lagKorrigertVedtak();

describe('hentKorrigertVedtak', () => {
    test('skal hente korrigert vedtak for behandlingen', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(korrigertVedtak);

        const svar = await hentKorrigertVedtak(BEHANDLING_ID);

        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/korrigertvedtak/behandling/${BEHANDLING_ID}`,
        });
        expect(svar).toEqual(korrigertVedtak);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentKorrigertVedtak(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
