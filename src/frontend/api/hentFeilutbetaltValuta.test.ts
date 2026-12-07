import { apiClient } from '@api/client/apiClient';
import { hentFeilutbetaltValuta } from '@api/hentFeilutbetaltValuta';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagFeilutbetaltValuta } from '@testutils/testdata/feilutbetaltValutaTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const feilutbetaltValutaPerioder = [lagFeilutbetaltValuta()];

describe('hentFeilutbetaltValuta', () => {
    test('skal hente feilutbetalt valuta for behandlingen', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(feilutbetaltValutaPerioder);

        const svar = await hentFeilutbetaltValuta(BEHANDLING_ID);

        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/feilutbetalt-valuta/behandling/${BEHANDLING_ID}`,
        });
        expect(svar).toEqual(feilutbetaltValutaPerioder);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentFeilutbetaltValuta(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
