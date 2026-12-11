import { iverksettVedtak } from '@api/iverksettVedtak';
import { queryKeys } from '@hooks/keys/queryKeys';
import { TabContextProvider } from '@sider/Fagsak/Behandling/Høyremeny/TabContextProvider';
import { TotrinnskontrollModalContextProvider } from '@sider/Fagsak/Behandling/Høyremeny/Totrinnskontroll/TotrinnskontrollModalContextProvider';
import { TotrinnskontrollProvider } from '@sider/Fagsak/Behandling/TotrinnskontrollContext';
import { act, renderHook } from '@testing-library/react';
import { lagQueryClient } from '@testutils/queryClient';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagTotrinnskontroll } from '@testutils/testdata/totrinnskontrollTestdata';
import { TestProviders } from '@testutils/testrender';
import { BehandlingStatus } from '@typer/behandling';
import { TotrinnskontrollBeslutning } from '@typer/totrinnskontroll';
import type { PropsWithChildren } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { useTotrinnskontrollForm } from './useTotrinnskontrollForm';

const behandling = lagBehandling({ status: BehandlingStatus.FATTER_VEDTAK });

vi.mock('@api/iverksettVedtak');
vi.mock('@hooks/useBehandling', () => ({ useBehandling: () => behandling }));
vi.mock('@sider/Fagsak/Behandling/KontrollsiderContext', () => ({
    useKontrollsiderContext: () => ({ kontrollsider: [], settIkkeKontrollerteSiderTilManglerKontroll: vi.fn() }),
}));

function renderTotrinnskontrollForm() {
    const queryClient = lagQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useTotrinnskontrollForm(), {
        wrapper: ({ children }: PropsWithChildren) => (
            <TestProviders queryClient={queryClient}>
                <TotrinnskontrollProvider totrinnskontroll={lagTotrinnskontroll()}>
                    <TotrinnskontrollModalContextProvider>
                        <TabContextProvider>{children}</TabContextProvider>
                    </TotrinnskontrollModalContextProvider>
                </TotrinnskontrollProvider>
            </TestProviders>
        ),
    });
    return { result, invalidateQueriesSpy };
}

describe('useTotrinnskontrollForm', () => {
    beforeEach(() => {
        vi.mocked(iverksettVedtak).mockResolvedValue(lagBehandling({ status: BehandlingStatus.IVERKSETTER_VEDTAK }));
    });

    test('skal invalidere totrinnskontrollen etter beslutning', async () => {
        // Arrange
        const { result, invalidateQueriesSpy } = renderTotrinnskontrollForm();

        // Act
        await act(() => result.current.onSubmit({ beslutning: TotrinnskontrollBeslutning.GODKJENT, begrunnelse: '' }));

        // Assert
        expect(invalidateQueriesSpy).toHaveBeenCalledWith({
            queryKey: queryKeys.totrinnskontroll(behandling.behandlingId),
        });
    });
});
