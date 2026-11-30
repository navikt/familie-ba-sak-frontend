import { apiClient } from '@api/client/apiClient';
import type { HistorikkinnslagDto } from '@api/hentHistorikkinnslag';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { hentHistorikkinnslag } from './hentHistorikkinnslag';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { get: vi.fn() },
}));

const behandlingId = BehandlingId.fra(123);

afterEach(() => {
    vi.clearAllMocks();
});

describe('hentHistorikkinnslag', () => {
    test('skal hente historikkinnslag for behandlingen', async () => {
        const historikkinnslag: HistorikkinnslagDto[] = [];
        vi.mocked(apiClient.get).mockResolvedValue(historikkinnslag);

        const result = await hentHistorikkinnslag(behandlingId);

        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/logg/${behandlingId}`,
        });
        expect(result).toEqual(historikkinnslag);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentHistorikkinnslag(behandlingId)).rejects.toThrow('Noe gikk galt');
    });
});
