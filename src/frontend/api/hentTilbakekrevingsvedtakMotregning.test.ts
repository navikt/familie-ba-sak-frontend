import { apiClient } from '@api/client/apiClient';
import { hentTilbakekrevingsvedtakMotregning } from '@api/hentTilbakekrevingsvedtakMotregning';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagTilbakekrevingsvedtakMotregning } from '@testutils/testdata/tilbakekrevingsvedtakMotregningTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const tilbakekrevingsvedtakMotregning = lagTilbakekrevingsvedtakMotregning();

describe('hentTilbakekrevingsvedtakMotregning', () => {
    test('skal hente tilbakekrevingsvedtak motregning for behandlingen', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(tilbakekrevingsvedtakMotregning);

        const svar = await hentTilbakekrevingsvedtakMotregning(BEHANDLING_ID);

        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/behandling/${BEHANDLING_ID}/tilbakekrevingsvedtak-motregning`,
        });
        expect(svar).toEqual(tilbakekrevingsvedtakMotregning);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentTilbakekrevingsvedtakMotregning(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
