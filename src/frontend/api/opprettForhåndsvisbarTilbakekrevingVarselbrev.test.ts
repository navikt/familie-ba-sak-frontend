import { apiClient } from '@api/client/apiClient';
import { opprettForhåndsvisbarTilbakekrevingVarselbrev } from '@api/opprettForhåndsvisbarTilbakekrevingVarselbrev';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { post: vi.fn() },
}));

const behandlingId = BehandlingId.fra(123);

afterEach(() => {
    vi.clearAllMocks();
});

describe('opprettForhåndsvisbarTilbakekrevingVarselbrev', () => {
    test('skal sende POST med fritekst og returnere base64-streng', async () => {
        // Arrange
        const bytes = 'JVBERi0xLjQK';
        vi.mocked(apiClient.post).mockResolvedValue(bytes);

        // Act
        const svar = await opprettForhåndsvisbarTilbakekrevingVarselbrev(behandlingId, { fritekst: 'Fritekst' });

        // Assert
        expect(apiClient.post).toHaveBeenCalledWith({
            url: `/familie-ba-sak/api/tilbakekreving/${behandlingId}/forhandsvis-varselbrev`,
            data: { fritekst: 'Fritekst' },
        });
        expect(svar).toBe(bytes);
    });

    test('skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.post).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(
            opprettForhåndsvisbarTilbakekrevingVarselbrev(behandlingId, { fritekst: 'Fritekst' })
        ).rejects.toThrow('Noe gikk galt');
    });
});
