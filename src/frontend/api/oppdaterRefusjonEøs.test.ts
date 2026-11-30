import { apiClient } from '@api/client/apiClient';
import { type OppdaterRefusjonEøsPayload, oppdaterRefusjonEøs } from '@api/oppdaterRefusjonEøs';
import { lagRefusjonEøs } from '@testutils/testdata/refusjonEøsTestdata';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        put: vi.fn(),
    },
}));

const behandlingId = BehandlingId.fra(123);

afterEach(() => {
    vi.clearAllMocks();
});

const payload: OppdaterRefusjonEøsPayload = {
    fom: '2024-01-01',
    tom: '2024-06-30',
    refusjonsbeløp: 1000,
    land: 'SE',
    refusjonAvklart: false,
};

const refusjonEøsPerioder = [lagRefusjonEøs()];

describe('oppdaterRefusjonEøs', () => {
    test('skal sende forespørsel om å oppdatere refusjon EØS', async () => {
        vi.mocked(apiClient.put).mockResolvedValueOnce(refusjonEøsPerioder);

        const svar = await oppdaterRefusjonEøs(behandlingId, 5, payload);

        expect(apiClient.put).toHaveBeenCalledTimes(1);
        expect(apiClient.put).toHaveBeenCalledWith({
            data: payload,
            url: `/familie-ba-sak/api/refusjon-eøs/behandlinger/${behandlingId}/perioder/5`,
        });
        expect(svar).toEqual(refusjonEøsPerioder);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.put).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(oppdaterRefusjonEøs(behandlingId, 5, payload)).rejects.toThrow('Noe gikk galt');
    });
});
