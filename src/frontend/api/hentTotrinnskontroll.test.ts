import { apiClient } from '@api/client/apiClient';
import { hentTotrinnskontroll } from '@api/hentTotrinnskontroll';
import { lagTotrinnskontroll } from '@testutils/testdata/totrinnskontrollTestdata';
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

const totrinnskontroll = lagTotrinnskontroll();

describe('hentTotrinnskontroll', () => {
    test('skal hente totrinnskontroll for behandlingen', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(totrinnskontroll);

        const svar = await hentTotrinnskontroll(behandlingId);

        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/totrinnskontroll/behandling/${behandlingId}`,
        });
        expect(svar).toEqual(totrinnskontroll);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentTotrinnskontroll(behandlingId)).rejects.toThrow('Noe gikk galt');
    });
});
