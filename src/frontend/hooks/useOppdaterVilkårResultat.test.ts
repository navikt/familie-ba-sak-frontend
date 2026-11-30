import { oppdaterVilkårResultat } from '@api/oppdaterVilkårResultat';
import { renderHook, waitFor } from '@testing-library/react';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { TestProviders } from '@testutils/testrender';
import { BehandlingId } from '@typer/behandling';
import type { IRestPersonResultat } from '@typer/vilkår';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useOppdaterVilkårResultat } from './useOppdaterVilkårResultat';

vi.mock('@api/oppdaterVilkårResultat');

const behandlingId = BehandlingId.fra(123);

afterEach(() => {
    vi.clearAllMocks();
});

const personResultat: IRestPersonResultat = { personIdent: '12345678910', vilkårResultater: [], andreVurderinger: [] };

describe('useOppdaterVilkårResultat', () => {
    test('kaller oppdaterVilkårResultat med riktige parametere', async () => {
        // Arrange
        const behandling = lagBehandling({ behandlingId });
        vi.mocked(oppdaterVilkårResultat).mockResolvedValue(behandling);

        const { result } = renderHook(() => useOppdaterVilkårResultat(), { wrapper: TestProviders });

        // Act
        result.current.mutate({ behandlingId, vilkårResultatId: 7, personResultat });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(oppdaterVilkårResultat).toHaveBeenCalledWith({ behandlingId, vilkårResultatId: 7 }, personResultat);
        expect(result.current.data).toEqual(behandling);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(oppdaterVilkårResultat).mockRejectedValue(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useOppdaterVilkårResultat(), { wrapper: TestProviders });

        // Act
        result.current.mutate({ behandlingId, vilkårResultatId: 7, personResultat });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
