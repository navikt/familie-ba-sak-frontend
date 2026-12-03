import { taBehandlingAvVent } from '@api/taBehandlingAvVent';
import { queryKeys } from '@hooks/keys/queryKeys';
import { AktivSettPåVentProvider } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';
import { waitFor } from '@testing-library/react';
import { BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagSettPåVent } from '@testutils/testdata/settPåVentTestdata';
import { lagTestQueryClient, render, TestProviders } from '@testutils/testrender';
import { BehandlingStatus } from '@typer/behandling';
import type { PropsWithChildren } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { TaBehandlingAvVentModal } from './TaBehandlingAvVentModal';

const behandling = lagBehandling({ status: BehandlingStatus.SATT_PÅ_VENT });

vi.mock('@api/taBehandlingAvVent');
vi.mock('@hooks/useBehandling', () => ({ useBehandling: () => behandling }));

function renderTaBehandlingAvVentModal() {
    const queryClient = lagTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const lukkModal = vi.fn();
    const utils = render(<TaBehandlingAvVentModal lukkModal={lukkModal} />, {
        wrapper: ({ children }: PropsWithChildren) => (
            <TestProviders queryClient={queryClient}>
                <AktivSettPåVentProvider aktivSettPåVent={lagSettPåVent({ frist: '2025-10-10' })}>
                    {children}
                </AktivSettPåVentProvider>
            </TestProviders>
        ),
    });
    return { ...utils, invalidateQueriesSpy, lukkModal };
}

describe('TaBehandlingAvVentModal', () => {
    afterEach(() => {
        vi.clearAllMocks();
    });

    test('skal vise årsak og frist fra aktiv sett på vent', () => {
        // Act
        const { screen } = renderTaBehandlingAvVentModal();

        // Assert
        expect(screen.getByText('Behandlingen er satt på vent. Årsak: Avventer dokumentasjon.')).toBeInTheDocument();
        expect(screen.getByText(/^Frist: 10\.10\.2025\./)).toBeInTheDocument();
    });

    test('skal ta behandlingen av vent, invalidere aktiv sett på vent og lukke modalen', async () => {
        // Arrange
        vi.mocked(taBehandlingAvVent).mockResolvedValue(lagBehandling({ status: BehandlingStatus.UTREDES }));
        const { screen, user, invalidateQueriesSpy, lukkModal } = renderTaBehandlingAvVentModal();

        // Act
        await user.click(screen.getByRole('button', { name: 'Ja, fortsett' }));

        // Assert
        await waitFor(() => expect(lukkModal).toHaveBeenCalledOnce());
        expect(taBehandlingAvVent).toHaveBeenCalledWith(BEHANDLING_ID);
        expect(invalidateQueriesSpy).toHaveBeenCalledWith({ queryKey: queryKeys.aktivSettPåVent(BEHANDLING_ID) });
    });
});
