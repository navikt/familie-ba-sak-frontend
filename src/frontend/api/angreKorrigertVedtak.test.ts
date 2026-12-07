import { angreKorrigertVedtak } from '@api/angreKorrigertVedtak';
import { apiClient } from '@api/client/apiClient';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagKorrigertVedtak } from '@testutils/testdata/korrigertVedtakTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        patch: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const korrigertVedtak = lagKorrigertVedtak();

describe('angreKorrigertVedtak', () => {
    test('skal sende forespørsel om å angre korrigert vedtak', async () => {
        vi.mocked(apiClient.patch).mockResolvedValueOnce(korrigertVedtak);

        const svar = await angreKorrigertVedtak(BEHANDLING_ID);

        expect(apiClient.patch).toHaveBeenCalledTimes(1);
        expect(apiClient.patch).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/korrigertvedtak/behandling/${BEHANDLING_ID}`,
        });
        expect(svar).toEqual(korrigertVedtak);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.patch).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(angreKorrigertVedtak(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
