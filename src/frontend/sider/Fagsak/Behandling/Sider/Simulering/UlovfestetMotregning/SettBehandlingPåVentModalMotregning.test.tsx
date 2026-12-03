import { settPåVent } from '@api/settPåVent';
import { queryKeys } from '@hooks/keys/queryKeys';
import { AktivSettPåVentProvider } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';
import { waitFor } from '@testing-library/react';
import { BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagSettPåVent } from '@testutils/testdata/settPåVentTestdata';
import { lagTestQueryClient, render, TestProviders } from '@testutils/testrender';
import { BehandlingStatus, type ISettPåVent, SettPåVentÅrsak } from '@typer/behandling';
import { dagensDato, dateTilIsoDatoString } from '@utils/dato';
import { addDays } from 'date-fns';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { dagerFristForAvventerSamtykkeUlovfestetMotregning } from './konstanter';
import { SettBehandlingPåVentModalMotregning } from './SettBehandlingPåVentModalMotregning';

const behandling = lagBehandling();

vi.mock('@api/settPåVent');
vi.mock('@hooks/useBehandling', () => ({ useBehandling: () => behandling }));

function renderSettBehandlingPåVentModalMotregning(aktivSettPåVent: ISettPåVent | null) {
    const queryClient = lagTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const lukkModal = vi.fn();
    const utils = render(<SettBehandlingPåVentModalMotregning lukkModal={lukkModal} />, {
        wrapper: ({ children }: PropsWithChildren) => (
            <TestProviders queryClient={queryClient}>
                <AktivSettPåVentProvider aktivSettPåVent={aktivSettPåVent}>{children}</AktivSettPåVentProvider>
            </TestProviders>
        ),
    });
    return { ...utils, invalidateQueriesSpy, lukkModal };
}

describe('SettBehandlingPåVentModalMotregning', () => {
    beforeEach(() => {
        vi.mocked(settPåVent).mockResolvedValue(lagBehandling({ status: BehandlingStatus.SATT_PÅ_VENT }));
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    test('skal sette behandlingen på vent, invalidere aktiv sett på vent og motregningen og lukke modalen', async () => {
        // Arrange
        const { screen, user, invalidateQueriesSpy, lukkModal } = renderSettBehandlingPåVentModalMotregning(null);

        // Act
        await user.click(screen.getByRole('button', { name: 'Bekreft' }));

        // Assert
        await waitFor(() => expect(lukkModal).toHaveBeenCalledOnce());
        expect(settPåVent).toHaveBeenCalledWith(
            {
                frist: dateTilIsoDatoString(addDays(dagensDato, dagerFristForAvventerSamtykkeUlovfestetMotregning)),
                årsak: SettPåVentÅrsak.AVVENTER_SAMTYKKE_ULOVFESTET_MOTREGNING,
            },
            BEHANDLING_ID,
            false
        );
        expect(invalidateQueriesSpy).toHaveBeenCalledWith({ queryKey: queryKeys.aktivSettPåVent(BEHANDLING_ID) });
        expect(invalidateQueriesSpy).toHaveBeenCalledWith({
            queryKey: queryKeys.tilbakekrevingsvedtakMotregning(BEHANDLING_ID),
        });
    });

    test('skal oppdatere ventingen når behandlingen allerede er satt på vent', async () => {
        // Arrange
        const { screen, user, lukkModal } = renderSettBehandlingPåVentModalMotregning(lagSettPåVent());

        // Act
        await user.click(screen.getByRole('button', { name: 'Oppdater' }));

        // Assert
        expect(screen.getByRole('dialog', { name: 'Endre ventende behandling' })).toBeInTheDocument();
        await waitFor(() => expect(lukkModal).toHaveBeenCalledOnce());
        expect(settPåVent).toHaveBeenCalledWith(expect.any(Object), BEHANDLING_ID, true);
    });
});
