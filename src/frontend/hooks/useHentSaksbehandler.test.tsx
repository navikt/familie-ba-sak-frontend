import { QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { lagQueryClient } from '@testutils/queryClient';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hentSaksbehandler } from '../api/hentSaksbehandler';
import { lagISaksbehandler } from '../testutils/testdata/saksbehandlerTestdata';
import { BehandlerRolle } from '../typer/behandling';
import { useHentSaksbehandler } from './useHentSaksbehandler';

vi.mock('../api/hentSaksbehandler', () => ({
    hentSaksbehandler: vi.fn(),
}));

describe('useHentSaksbehandler', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('skal hente saksbehandler', async () => {
        // Arrange
        const iSaksbehandler = lagISaksbehandler();
        vi.mocked(hentSaksbehandler).mockResolvedValueOnce(iSaksbehandler);

        const queryClient = lagQueryClient();
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        );

        // Act
        const { result } = renderHook(() => useHentSaksbehandler(), { wrapper });

        // Assert
        expect(result.current.isPending).toBe(true);
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toEqual({
            ...iSaksbehandler,
            rolle: BehandlerRolle.SAKSBEHANDLER,
            harSkrivetilgang: true,
            harSuperbrukertilgang: false,
        });
        expect(result.current.isPending).toBe(false);
        expect(result.current.error).toBe(null);
        expect(hentSaksbehandler).toHaveBeenCalledTimes(1);
    });

    it('skal håndtere feil ved API-kallet', async () => {
        // Arrange
        const networkError = new Error('Nettverksfeil');
        vi.mocked(hentSaksbehandler).mockRejectedValueOnce(networkError);

        const queryClient = lagQueryClient();
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        );

        // Suppress console.error for clean test output (React Query logs errors to console)
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        // Act
        const { result } = renderHook(() => useHentSaksbehandler(), { wrapper });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.data).toBe(undefined);
        expect(result.current.isPending).toBe(false);
        expect(result.current.error).toBe(networkError);

        // Cleanup
        consoleSpy.mockRestore();
    });

    it('skal kunne sette initialData', () => {
        // Arrange
        const iSaksbehandler = lagISaksbehandler();
        const queryClient = lagQueryClient();
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        );

        // Act
        const { result } = renderHook(() => useHentSaksbehandler({ initialData: iSaksbehandler }), { wrapper });

        // Assert
        expect(result.current.data).toEqual({
            ...iSaksbehandler,
            rolle: BehandlerRolle.SAKSBEHANDLER,
            harSkrivetilgang: true,
            harSuperbrukertilgang: false,
        });
        expect(result.current.isPending).toBe(false);
        expect(result.current.error).toBe(null);
    });
});
