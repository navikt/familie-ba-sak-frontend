import { apiClient } from '@api/client/apiClient';
import { oppdaterEndringstidspunkt } from '@api/oppdaterEndringstidspunkt';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { put: vi.fn() },
}));

const behandlingId = BehandlingId.fra(123);

afterEach(() => {
    vi.clearAllMocks();
});

describe('oppdaterEndringstidspunkt', () => {
    test('skal sende PUT med endringstidspunkt og behandlingId og returnere behandlingen', async () => {
        // Arrange
        const behandling = lagBehandling({ behandlingId });
        vi.mocked(apiClient.put).mockResolvedValue(behandling);

        // Act
        const svar = await oppdaterEndringstidspunkt('2024-01-01', behandlingId);

        // Assert
        expect(apiClient.put).toHaveBeenCalledWith({
            url: '/familie-ba-sak/api/vedtaksperioder/endringstidspunkt',
            data: {
                overstyrtEndringstidspunkt: '2024-01-01',
                behandlingId,
            },
        });
        expect(svar).toEqual(behandling);
    });

    test('skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.put).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(oppdaterEndringstidspunkt('2024-01-01', behandlingId)).rejects.toThrow('Noe gikk galt');
    });
});
