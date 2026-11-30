import { fyllUtVilkårsvurderingITestmiljø } from '@api/fyllUtVilkårsvurderingITestmiljø';
import { renderHook, waitFor } from '@testing-library/react';
import { TestProviders } from '@testutils/testrender';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useFyllUtVilkårsvurderingITestmiljø } from './useFyllUtVilkårsvurderingITestmiljø';

vi.mock('@api/fyllUtVilkårsvurderingITestmiljø');

const behandlingId = BehandlingId.fra(123);

afterEach(() => {
    vi.clearAllMocks();
});

describe('useFyllUtVilkårsvurderingITestmiljø', () => {
    test('kaller fyllUtVilkårsvurderingITestmiljø med behandlingId', async () => {
        // Arrange
        vi.mocked(fyllUtVilkårsvurderingITestmiljø).mockResolvedValue('OK');

        const { result } = renderHook(() => useFyllUtVilkårsvurderingITestmiljø(), { wrapper: TestProviders });

        // Act
        result.current.mutate({ behandlingId });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(fyllUtVilkårsvurderingITestmiljø).toHaveBeenCalledWith(behandlingId);
        expect(result.current.data).toBe('OK');
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(fyllUtVilkårsvurderingITestmiljø).mockRejectedValue(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useFyllUtVilkårsvurderingITestmiljø(), { wrapper: TestProviders });

        // Act
        result.current.mutate({ behandlingId });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
