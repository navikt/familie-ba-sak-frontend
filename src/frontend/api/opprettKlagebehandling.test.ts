import { apiClient } from '@api/client/apiClient';
import { opprettKlagebehandling } from '@api/opprettKlagebehandling';
import { FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        post: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('opprettKlagebehandling', () => {
    test('skal sende forespørsel om opprettelse av klagebehandling', async () => {
        const payload = {
            klageMottattDato: '2026-08-05',
        };

        vi.mocked(apiClient.post).mockResolvedValueOnce(FAGSAK_ID);

        const svar = await opprettKlagebehandling(payload, FAGSAK_ID);

        expect(apiClient.post).toHaveBeenCalledTimes(1);
        expect(apiClient.post).toHaveBeenCalledWith({
            data: payload,
            url: `/familie-ba-sak/api/fagsaker/${FAGSAK_ID}/opprett-klagebehandling`,
        });
        expect(svar).toEqual(FAGSAK_ID);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.post).mockRejectedValue(new Error('Noe gikk galt'));

        const payload = {
            klageMottattDato: '2026-08-05',
        };

        await expect(opprettKlagebehandling(payload, FAGSAK_ID)).rejects.toThrow('Noe gikk galt');
    });
});
