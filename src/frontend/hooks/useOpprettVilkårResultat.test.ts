import { opprettVilkårResultat } from '@api/opprettVilkårResultat';
import { renderHook, waitFor } from '@testing-library/react';
import { BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { TestProviders } from '@testutils/testrender';
import { VilkårType } from '@typer/vilkår';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useOpprettVilkårResultat } from './useOpprettVilkårResultat';

vi.mock('@api/opprettVilkårResultat');

afterEach(() => {
    vi.clearAllMocks();
});

describe('useOpprettVilkårResultat', () => {
    test('kaller opprettVilkårResultat med behandlingId og payload', async () => {
        // Arrange
        const behandling = lagBehandling();
        vi.mocked(opprettVilkårResultat).mockResolvedValue(behandling);

        const { result } = renderHook(() => useOpprettVilkårResultat(), { wrapper: TestProviders });

        // Act
        result.current.mutate({
            behandlingId: behandling.behandlingId,
            personIdent: '12345678910',
            vilkårType: VilkårType.UTVIDET_BARNETRYGD,
        });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(opprettVilkårResultat).toHaveBeenCalledWith(behandling.behandlingId, {
            personIdent: '12345678910',
            vilkårType: VilkårType.UTVIDET_BARNETRYGD,
        });
        expect(result.current.data).toEqual(behandling);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(opprettVilkårResultat).mockRejectedValue(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useOpprettVilkårResultat(), { wrapper: TestProviders });

        // Act
        result.current.mutate({
            behandlingId: BEHANDLING_ID,
            personIdent: '12345678910',
            vilkårType: VilkårType.BOR_MED_SØKER,
        });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
