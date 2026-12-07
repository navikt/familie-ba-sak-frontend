import { apiClient } from '@api/client/apiClient';
import { hentVedtaksperioder } from '@api/hentVedtaksperioder';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import type { IVedtaksperiodeMedBegrunnelser } from '@typer/vedtaksperiode';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('hentVedtaksperioder', () => {
    test('kaller apiClient.get med riktig URL og returnerer forventet resultat', async () => {
        const vedtaksperioder: IVedtaksperiodeMedBegrunnelser[] = [];
        vi.mocked(apiClient.get).mockResolvedValue(vedtaksperioder);

        const result = await hentVedtaksperioder(BEHANDLING_ID);

        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/vedtaksperioder/behandling/${BEHANDLING_ID}/hent-vedtaksperioder`,
        });
        expect(result).toBe(vedtaksperioder);
    });

    test('kaster feil ved avvist promise', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentVedtaksperioder(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
