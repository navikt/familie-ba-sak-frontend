import { apiClient } from '@api/client/apiClient';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import {
    lagManglendeFinnmarkSvalbardMerking,
    lagManglendeMerkinger,
} from '@testutils/testdata/manglendeMerkingerTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { hentManglendeMerkinger } from './hentManglendeMerkinger';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { get: vi.fn() },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('hentManglendeMerkinger', () => {
    test('kaller GET med riktig URL, og får forventet resultat', async () => {
        // Arrange
        const manglendeMerkinger = lagManglendeMerkinger({
            manglendeSvalbardmerking: [lagManglendeFinnmarkSvalbardMerking()],
        });
        vi.mocked(apiClient.get).mockResolvedValue(manglendeMerkinger);

        // Act
        const result = await hentManglendeMerkinger(BEHANDLING_ID);

        // Assert
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/vilkaarsvurdering/${BEHANDLING_ID}/manglende-merkinger`,
        });
        expect(result).toEqual(manglendeMerkinger);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(hentManglendeMerkinger(BEHANDLING_ID)).rejects.toThrow();
    });
});
