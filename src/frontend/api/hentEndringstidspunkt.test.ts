import { apiClient } from '@api/client/apiClient';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { hentEndringstidspunkt } from './hentEndringstidspunkt';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('hentEndringstidspunkt', () => {
    test('kaller apiClient.get med riktig URL og returnerer endringstidspunktet', async () => {
        const endringstidspunkt = '2025-01-01';
        vi.mocked(apiClient.get).mockResolvedValue(endringstidspunkt);

        const result = await hentEndringstidspunkt(BEHANDLING_ID);

        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/behandlinger/${BEHANDLING_ID}/endringstidspunkt`,
        });
        expect(result).toBe(endringstidspunkt);
    });

    test('kaster feil ved avvist promise', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentEndringstidspunkt(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
