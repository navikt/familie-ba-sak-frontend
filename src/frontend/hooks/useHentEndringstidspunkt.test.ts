import { hentEndringstidspunkt } from '@api/hentEndringstidspunkt';
import { queryKeys } from '@hooks/keys/queryKeys';
import { renderHook, waitFor } from '@testing-library/react';
import { TestProviders } from '@testutils/testrender';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useHentEndringstidspunkt } from './useHentEndringstidspunkt';

vi.mock('@api/hentEndringstidspunkt');

const behandlingId = BehandlingId.fra(123);

afterEach(() => {
    vi.clearAllMocks();
});

describe('useHentEndringstidspunkt', () => {
    test('henter endringstidspunktet for behandlingId', async () => {
        const endringstidspunkt = '2025-01-01';
        vi.mocked(hentEndringstidspunkt).mockResolvedValue(endringstidspunkt);

        const { result } = renderHook(() => useHentEndringstidspunkt(behandlingId), {
            wrapper: TestProviders,
        });

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentEndringstidspunkt).toHaveBeenCalledWith(behandlingId);
        expect(result.current.data).toBe(endringstidspunkt);
    });

    test('setter isError ved feil fra api-funksjon', async () => {
        vi.mocked(hentEndringstidspunkt).mockRejectedValue(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useHentEndringstidspunkt(behandlingId), {
            wrapper: TestProviders,
        });

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });

    test('lager query key med behandlingId', () => {
        expect(queryKeys.endringstidspunkt(behandlingId)).toEqual(['behandling', behandlingId, 'endringstidspunkt']);
    });
});
