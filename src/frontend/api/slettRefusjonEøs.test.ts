import { apiClient } from '@api/client/apiClient';
import { slettRefusjonEøs } from '@api/slettRefusjonEøs';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagRefusjonEøs } from '@testutils/testdata/refusjonEøsTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        delete: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const refusjonEøsPerioder = [lagRefusjonEøs()];

describe('slettRefusjonEøs', () => {
    test('skal sende forespørsel om å slette refusjon EØS', async () => {
        vi.mocked(apiClient.delete).mockResolvedValueOnce(refusjonEøsPerioder);

        const svar = await slettRefusjonEøs(BEHANDLING_ID, 5);

        expect(apiClient.delete).toHaveBeenCalledTimes(1);
        expect(apiClient.delete).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/refusjon-eøs/behandlinger/${BEHANDLING_ID}/perioder/5`,
        });
        expect(svar).toEqual(refusjonEøsPerioder);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.delete).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(slettRefusjonEøs(BEHANDLING_ID, 5)).rejects.toThrow('Noe gikk galt');
    });
});
