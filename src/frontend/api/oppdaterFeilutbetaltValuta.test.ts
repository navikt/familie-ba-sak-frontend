import { apiClient } from '@api/client/apiClient';
import { type OppdaterFeilutbetaltValutaPayload, oppdaterFeilutbetaltValuta } from '@api/oppdaterFeilutbetaltValuta';
import { lagFeilutbetaltValuta } from '@testutils/testdata/feilutbetaltValutaTestdata';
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

const payload: OppdaterFeilutbetaltValutaPayload = {
    fom: '2024-01-01',
    tom: '2024-06-30',
    feilutbetaltBeløp: 1000,
};

const feilutbetaltValutaPerioder = [lagFeilutbetaltValuta()];

describe('oppdaterFeilutbetaltValuta', () => {
    test('skal sende forespørsel om å oppdatere feilutbetalt valuta', async () => {
        vi.mocked(apiClient.put).mockResolvedValueOnce(feilutbetaltValutaPerioder);

        const svar = await oppdaterFeilutbetaltValuta(behandlingId, 5, payload);

        expect(apiClient.put).toHaveBeenCalledTimes(1);
        expect(apiClient.put).toHaveBeenCalledWith({
            data: payload,
            url: `/familie-ba-sak/api/feilutbetalt-valuta/behandling/${behandlingId}/periode/5`,
        });
        expect(svar).toEqual(feilutbetaltValutaPerioder);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.put).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(oppdaterFeilutbetaltValuta(behandlingId, 5, payload)).rejects.toThrow('Noe gikk galt');
    });
});
