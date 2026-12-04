import { hentVedtak } from '@api/hentVedtak';
import { renderHook, waitFor } from '@testing-library/react';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagVedtak } from '@testutils/testdata/vedtakTestdata';
import { TestProviders } from '@testutils/testrender';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useHentVedtak } from './useHentVedtak';

vi.mock('@api/hentVedtak');

afterEach(() => {
    vi.clearAllMocks();
});

describe('useHentVedtak', () => {
    test('henter vedtaket for behandlingen', async () => {
        const vedtak = lagVedtak();
        vi.mocked(hentVedtak).mockResolvedValue(vedtak);

        const { result } = renderHook(() => useHentVedtak(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentVedtak).toHaveBeenCalledWith(BEHANDLING_ID);
        expect(result.current.data).toBe(vedtak);
    });

    test('setter isError ved feil fra api-funksjon', async () => {
        vi.mocked(hentVedtak).mockRejectedValue(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useHentVedtak(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
