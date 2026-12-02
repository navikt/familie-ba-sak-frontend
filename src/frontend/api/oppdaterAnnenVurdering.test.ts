import { apiClient } from '@api/client/apiClient';
import { oppdaterAnnenVurdering } from '@api/oppdaterAnnenVurdering';
import { lagAnnenVurdering } from '@testutils/testdata/annenVurderingTestdata';
import { BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { Resultat } from '@typer/vilkår';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        put: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const annenVurdering = lagAnnenVurdering({ id: 5, behandlingId: BEHANDLING_ID, resultat: Resultat.OPPFYLT });

describe('oppdaterAnnenVurdering', () => {
    test('skal sende PUT-forespørsel med riktig URL og data', async () => {
        const behandling = lagBehandling();
        const behandlingId = behandling.behandlingId;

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

        await expect(
            oppdaterAnnenVurdering({ behandlingId: BEHANDLING_ID, annenVurderingId: 5 }, annenVurdering)
        ).rejects.toThrow('Noe gikk galt');
    });
});
