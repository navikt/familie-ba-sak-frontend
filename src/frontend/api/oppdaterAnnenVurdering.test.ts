import { apiClient } from '@api/client/apiClient';
import { oppdaterAnnenVurdering } from '@api/oppdaterAnnenVurdering';
import { lagAnnenVurdering } from '@testutils/testdata/annenVurderingTestdata';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { BehandlingId } from '@typer/behandling';
import { Resultat } from '@typer/vilkår';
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

const annenVurdering = lagAnnenVurdering({ id: 5, behandlingId, resultat: Resultat.OPPFYLT });

describe('oppdaterAnnenVurdering', () => {
    test('skal sende PUT-forespørsel med riktig URL og data', async () => {
        const behandling = lagBehandling({ behandlingId });
        vi.mocked(apiClient.put).mockResolvedValueOnce(behandling);

        const svar = await oppdaterAnnenVurdering({ behandlingId, annenVurderingId: 5 }, annenVurdering);

        expect(apiClient.put).toHaveBeenCalledTimes(1);

        expect(apiClient.put).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/vilkaarsvurdering/${behandlingId}/annenvurdering/5`,
            data: annenVurdering,
        });
        expect(svar).toEqual(behandling);
    });

    test('skal kaste videre feilen dersom apiClient.put feiler', async () => {
        vi.mocked(apiClient.put).mockRejectedValueOnce(new Error('Noe gikk galt'));

        await expect(oppdaterAnnenVurdering({ behandlingId, annenVurderingId: 5 }, annenVurdering)).rejects.toThrow(
            'Noe gikk galt'
        );
    });
});
