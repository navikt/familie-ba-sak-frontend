import { apiClient } from '@api/client/apiClient';
import { hentTotrinnskontroll } from '@api/hentTotrinnskontroll';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagTotrinnskontroll } from '@testutils/testdata/totrinnskontrollTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const totrinnskontroll = lagTotrinnskontroll();

describe('hentTotrinnskontroll', () => {
    test('skal hente totrinnskontroll for behandlingen', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(totrinnskontroll);

        const svar = await hentTotrinnskontroll(BEHANDLING_ID);

        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/totrinnskontroll/behandling/${BEHANDLING_ID}`,
        });
        expect(svar).toEqual(totrinnskontroll);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentTotrinnskontroll(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
