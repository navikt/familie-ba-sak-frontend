import { hentManglendeMerkinger } from '@api/hentManglendeMerkinger';
import { renderHook, waitFor } from '@testing-library/react';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import {
    lagManglendeFinnmarkSvalbardMerking,
    lagManglendeMerkinger,
} from '@testutils/testdata/manglendeMerkingerTestdata';
import { TestProviders } from '@testutils/testrender';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useHentManglendeMerkinger } from './useHentManglendeMerkinger';

vi.mock('@api/hentManglendeMerkinger');

afterEach(() => {
    vi.clearAllMocks();
});

describe('useHentManglendeMerkinger', () => {
    test('henter manglende merkinger for behandlingen', async () => {
        // Arrange
        const manglendeMerkinger = lagManglendeMerkinger({
            manglendeSvalbardmerking: [lagManglendeFinnmarkSvalbardMerking()],
        });
        vi.mocked(hentManglendeMerkinger).mockResolvedValue(manglendeMerkinger);

        // Act
        const { result } = renderHook(() => useHentManglendeMerkinger(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentManglendeMerkinger).toHaveBeenCalledWith(BEHANDLING_ID);
        expect(result.current.data).toBe(manglendeMerkinger);
    });

    test('setter isError ved feil fra api-funksjon', async () => {
        // Arrange
        vi.mocked(hentManglendeMerkinger).mockRejectedValue(new Error('Noe gikk galt'));

        // Act
        const { result } = renderHook(() => useHentManglendeMerkinger(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
