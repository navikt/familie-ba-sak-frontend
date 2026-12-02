import { apiClient } from '@api/client/apiClient';
import { hentFiltreringsresultater } from '@api/hentFiltreringsresultater';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { Filtreringsregel, type IFiltreringResultat } from '@typer/filtreringsregler';
import { Resultat } from '@typer/vilkår';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const filtreringsresultater: IFiltreringResultat[] = [
    {
        filtreringsregel: Filtreringsregel.MOR_LEVER,
        resultat: Resultat.OPPFYLT,
        begrunnelse: 'Mor lever',
    },
];

describe('hentFiltreringsresultater', () => {
    test('skal hente filtreringsresultater for behandlingen', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(filtreringsresultater);

        const svar = await hentFiltreringsresultater(BEHANDLING_ID);

        expect(apiClient.get).toHaveBeenCalledTimes(1);
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/behandlinger/${BEHANDLING_ID}/filtreringsresultater`,
        });
        expect(svar).toEqual(filtreringsresultater);
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(hentFiltreringsresultater(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
