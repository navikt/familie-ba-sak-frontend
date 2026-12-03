import { opprettTilbakekreving } from '@api/opprettTilbakekreving';
import { useOpprettTilbakekreving } from '@hooks/useOpprettTilbakekreving';
import { renderHook, waitFor } from '@testing-library/react';
import { FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { TestProviders } from '@testutils/testrender';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/opprettTilbakekreving');

afterEach(() => {
    vi.clearAllMocks();
});

const tilbakemelding = 'Tilbakekreving opprettet';

describe('useOpprettTilbakekreving', () => {
    test('kaller opprettTilbakekreving med riktig fagsakId', async () => {
        // Arrange
        vi.mocked(opprettTilbakekreving).mockResolvedValue(tilbakemelding);

        const { result } = renderHook(() => useOpprettTilbakekreving(), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate({ fagsakId: FAGSAK_ID });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(opprettTilbakekreving).toHaveBeenCalledWith(FAGSAK_ID);
        expect(result.current.data).toEqual(tilbakemelding);
    });

    test('skal kalle onSuccess-callback ved vellykket mutasjon', async () => {
        // Arrange
        const onSuccess = vi.fn();
        vi.mocked(opprettTilbakekreving).mockResolvedValue(tilbakemelding);

        const { result } = renderHook(() => useOpprettTilbakekreving({ onSuccess }), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate({ fagsakId: FAGSAK_ID });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(onSuccess).toHaveBeenCalledWith(tilbakemelding, { fagsakId: FAGSAK_ID }, undefined, expect.any(Object));
    });

    test('skal sette isError dersom opprettTilbakekreving feiler', async () => {
        // Arrange
        const feilmelding = new Error('Noe gikk galt');
        vi.mocked(opprettTilbakekreving).mockRejectedValueOnce(feilmelding);

        const { result } = renderHook(() => useOpprettTilbakekreving(), {
            wrapper: TestProviders,
        });

        // Act
        result.current.mutate({ fagsakId: FAGSAK_ID });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
