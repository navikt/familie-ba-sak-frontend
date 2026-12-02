import { angreKorrigertEtterbetaling } from '@api/angreKorrigertEtterbetaling';
import { apiClient } from '@api/client/apiClient';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagKorrigertEtterbetaling } from '@testutils/testdata/korrigertEtterbetalingTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        patch: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const korrigertEtterbetaling = lagKorrigertEtterbetaling();

describe('angreKorrigertEtterbetaling', () => {
    test('skal sende forespørsel om å angre korrigert etterbetaling', async () => {
        vi.mocked(apiClient.patch).mockResolvedValueOnce(korrigertEtterbetaling);

        const svar = await angreKorrigertEtterbetaling(BEHANDLING_ID);

        expect(apiClient.patch).toHaveBeenCalledTimes(1);
        expect(apiClient.patch).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/korrigertetterbetaling/behandling/${BEHANDLING_ID}`,
        });
        expect(svar).toEqual(korrigertEtterbetaling);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.patch).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(angreKorrigertEtterbetaling(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
