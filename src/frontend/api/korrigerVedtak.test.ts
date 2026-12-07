import { apiClient } from '@api/client/apiClient';
import { type KorrigerVedtakPayload, korrigerVedtak } from '@api/korrigerVedtak';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagKorrigertVedtak } from '@testutils/testdata/korrigertVedtakTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        post: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const payload: KorrigerVedtakPayload = {
    vedtaksdato: '2024-01-01',
    begrunnelse: 'Begrunnelse for korrigering',
};

const korrigertVedtak = lagKorrigertVedtak();

describe('korrigerVedtak', () => {
    test('skal sende forespørsel om å korrigere vedtak', async () => {
        vi.mocked(apiClient.post).mockResolvedValueOnce(korrigertVedtak);

        const svar = await korrigerVedtak(payload, BEHANDLING_ID);

        expect(apiClient.post).toHaveBeenCalledTimes(1);
        expect(apiClient.post).toHaveBeenCalledWith({
            data: payload,
            url: `/familie-ba-sak/api/korrigertvedtak/behandling/${BEHANDLING_ID}`,
        });
        expect(svar).toEqual(korrigertVedtak);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.post).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(korrigerVedtak(payload, BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
