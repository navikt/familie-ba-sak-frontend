import { settPåVent } from '@api/settPåVent';
import { queryKeys } from '@hooks/keys/queryKeys';
import { AktivSettPåVentProvider } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';
import { act, renderHook } from '@testing-library/react';
import { BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagSettPåVent } from '@testutils/testdata/settPåVentTestdata';
import { lagTestQueryClient, TestProviders } from '@testutils/testrender';
import { BehandlingStatus, type ISettPåVent, SettPåVentÅrsak } from '@typer/behandling';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { useSettPåVentSkjema } from './useSettPåVentSkjema';

const behandling = lagBehandling();

vi.mock('@api/settPåVent');
vi.mock('@hooks/useBehandling', () => ({ useBehandling: () => behandling }));

function renderUseSettPåVentSkjema(aktivSettPåVent: ISettPåVent | null) {
    const queryClient = lagTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const lukkModal = vi.fn();
    const { result } = renderHook(() => useSettPåVentSkjema({ lukkModal }), {
        wrapper: ({ children }: PropsWithChildren) => (
            <TestProviders queryClient={queryClient}>
                <AktivSettPåVentProvider aktivSettPåVent={aktivSettPåVent}>{children}</AktivSettPåVentProvider>
            </TestProviders>
        ),
    });
    return { result, invalidateQueriesSpy, lukkModal };
}

describe('useSettPåVentSkjema', () => {
    beforeEach(() => {
        vi.mocked(settPåVent).mockResolvedValue(lagBehandling({ status: BehandlingStatus.SATT_PÅ_VENT }));
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    test('skal fylle ut skjemaet med frist og årsak fra aktiv sett på vent', () => {
        // Arrange
        const aktivSettPåVent = lagSettPåVent({ frist: '2026-12-10' });

        // Act
        const { result } = renderUseSettPåVentSkjema(aktivSettPåVent);

        // Assert
        expect(result.current.erBehandlingAlleredePåVent).toBe(true);
        expect(result.current.form.getValues()).toEqual({
            frist: '2026-12-10',
            årsak: SettPåVentÅrsak.AVVENTER_DOKUMENTASJON,
        });
    });

    test('skal sette behandlingen på vent og invalidere aktiv sett på vent', async () => {
        // Arrange
        const { result, invalidateQueriesSpy, lukkModal } = renderUseSettPåVentSkjema(null);
        const verdier = { frist: '2026-12-10', årsak: SettPåVentÅrsak.AVVENTER_DOKUMENTASJON };

        // Act
        await act(() => result.current.onSubmit(verdier));

        // Assert
        expect(result.current.erBehandlingAlleredePåVent).toBe(false);
        expect(settPåVent).toHaveBeenCalledWith(verdier, BEHANDLING_ID, false);
        expect(invalidateQueriesSpy).toHaveBeenCalledWith({ queryKey: queryKeys.aktivSettPåVent(BEHANDLING_ID) });
        expect(lukkModal).toHaveBeenCalledOnce();
    });

    test('skal oppdatere ventingen og invalidere aktiv sett på vent når behandlingen allerede er på vent', async () => {
        // Arrange
        const { result, invalidateQueriesSpy, lukkModal } = renderUseSettPåVentSkjema(lagSettPåVent());
        const verdier = { frist: '2026-12-24', årsak: SettPåVentÅrsak.AVVENTER_DOKUMENTASJON };

        // Act
        await act(() => result.current.onSubmit(verdier));

        // Assert
        expect(settPåVent).toHaveBeenCalledWith(verdier, BEHANDLING_ID, true);
        expect(invalidateQueriesSpy).toHaveBeenCalledWith({ queryKey: queryKeys.aktivSettPåVent(BEHANDLING_ID) });
        expect(lukkModal).toHaveBeenCalledOnce();
    });
});
