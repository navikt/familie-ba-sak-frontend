import { oppdaterAnnenVurdering } from '@api/oppdaterAnnenVurdering';
import { renderHook, waitFor } from '@testing-library/react';
import { lagAnnenVurdering } from '@testutils/testdata/annenVurderingTestdata';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { TestProviders } from '@testutils/testrender';
import { Resultat } from '@typer/vilkår';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useOppdaterAnnenVurdering } from './useOppdaterAnnenVurdering';

vi.mock('@api/oppdaterAnnenVurdering');

afterEach(() => {
    vi.clearAllMocks();
});

const behandling = lagBehandling();
const annenVurdering = lagAnnenVurdering({ id: 5, behandlingId: behandling.behandlingId, resultat: Resultat.OPPFYLT });

describe('useOppdaterAnnenVurdering', () => {
    test('kaller oppdaterAnnenVurdering med id fra annen vurdering', async () => {
        // Arrange
        vi.mocked(oppdaterAnnenVurdering).mockResolvedValue(behandling);

        const { result } = renderHook(() => useOppdaterAnnenVurdering(), { wrapper: TestProviders });

        // Act
        result.current.mutate({ behandlingId: behandling.behandlingId, annenVurdering });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(oppdaterAnnenVurdering).toHaveBeenCalledWith(
            { behandlingId: behandling.behandlingId, annenVurderingId: 5 },
            annenVurdering
        );
        expect(result.current.data).toEqual(behandling);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(oppdaterAnnenVurdering).mockRejectedValue(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useOppdaterAnnenVurdering(), { wrapper: TestProviders });

        // Act
        result.current.mutate({ behandlingId: behandling.behandlingId, annenVurdering });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
