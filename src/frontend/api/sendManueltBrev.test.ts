import { apiClient } from '@api/client/apiClient';
import { Brevmal } from '@sider/Fagsak/Behandling/Høyremeny/Brev/typer';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { Målform } from '@typer/søknad';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { sendManueltBrev } from './sendManueltBrev';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        post: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const payload = {
    multiselectVerdier: [],
    barnIBrev: [],
    mottakerMålform: Målform.NB,
    brevmal: Brevmal.INNHENTE_OPPLYSNINGER,
};

describe('sendManueltBrev', () => {
    test('kaller apiClient.post med riktig URL og data', async () => {
        vi.mocked(apiClient.post).mockResolvedValue(undefined);

        await sendManueltBrev(BEHANDLING_ID, payload);

        expect(apiClient.post).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/dokument/send-brev/${BEHANDLING_ID}`,
            data: payload,
        });
    });

    test('kaster feil ved avvist promise', async () => {
        vi.mocked(apiClient.post).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(sendManueltBrev(BEHANDLING_ID, payload)).rejects.toThrow('Noe gikk galt');
    });
});
