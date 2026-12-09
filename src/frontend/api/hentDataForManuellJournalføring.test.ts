import { apiClient } from '@api/client/apiClient';
import { lagDataForManuellJournalføring } from '@testutils/testdata/manuellJournalføringTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { hentDataForManuellJournalføring } from './hentDataForManuellJournalføring';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const dataForManuellJournalføring = lagDataForManuellJournalføring();
const oppgaveId = dataForManuellJournalføring.oppgave.id;

describe('hentDataForManuellJournalføring', () => {
    test('skal hente journalføringsdata med riktig oppgave-ID', async () => {
        vi.mocked(apiClient.get).mockResolvedValue(dataForManuellJournalføring);

        const resultat = await hentDataForManuellJournalføring(oppgaveId);

        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/oppgave/${oppgaveId}`,
        });
        expect(resultat).toEqual(dataForManuellJournalføring);
    });

    test('skal videreføre feil fra API-klienten', async () => {
        const feil = new Error('Kunne ikke hente oppgaven');
        vi.mocked(apiClient.get).mockRejectedValue(feil);

        await expect(hentDataForManuellJournalføring(oppgaveId)).rejects.toBe(feil);
    });
});
