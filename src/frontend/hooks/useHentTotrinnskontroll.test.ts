import { hentTotrinnskontroll } from '@api/hentTotrinnskontroll';
import { renderHook, waitFor } from '@testing-library/react';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagTotrinnskontroll } from '@testutils/testdata/totrinnskontrollTestdata';
import { TestProviders } from '@testutils/testrender';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useHentTotrinnskontroll } from './useHentTotrinnskontroll';

vi.mock('@api/hentTotrinnskontroll');

afterEach(() => {
    vi.clearAllMocks();
});

describe('useHentTotrinnskontroll', () => {
    test('henter totrinnskontroll for behandlingen', async () => {
        const totrinnskontroll = lagTotrinnskontroll();
        vi.mocked(hentTotrinnskontroll).mockResolvedValue(totrinnskontroll);

        const { result } = renderHook(() => useHentTotrinnskontroll(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentTotrinnskontroll).toHaveBeenCalledWith(BEHANDLING_ID);
        expect(result.current.data).toBe(totrinnskontroll);
    });

    test('henter ikke totrinnskontroll når enabled er false', () => {
        const { result } = renderHook(() => useHentTotrinnskontroll(BEHANDLING_ID, { enabled: false }), {
            wrapper: TestProviders,
        });

        expect(result.current.fetchStatus).toBe('idle');
        expect(hentTotrinnskontroll).not.toHaveBeenCalled();
    });

    test('setter isError ved feil fra api-funksjon', async () => {
        vi.mocked(hentTotrinnskontroll).mockRejectedValue(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useHentTotrinnskontroll(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
