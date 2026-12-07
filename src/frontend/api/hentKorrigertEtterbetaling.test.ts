import { apiClient } from '@api/client/apiClient';
import { hentKorrigertEtterbetaling } from '@api/hentKorrigertEtterbetaling';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagKorrigertEtterbetaling } from '@testutils/testdata/korrigertEtterbetalingTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const korrigertEtterbetaling = lagKorrigertEtterbetaling();

describe('hentKorrigertEtterbetaling', () => {
    test('skal hente korrigert etterbetaling for behandlingen', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(korrigertEtterbetaling);

        const svar = await hentKorrigertEtterbetaling(BEHANDLING_ID);

        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/korrigertetterbetaling/behandling/${BEHANDLING_ID}`,
        });
        expect(svar).toEqual(korrigertEtterbetaling);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentKorrigertEtterbetaling(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
