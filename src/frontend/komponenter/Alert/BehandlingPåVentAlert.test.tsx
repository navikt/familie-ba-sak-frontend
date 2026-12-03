import { AktivSettPåVentProvider } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';
import { lagSettPåVent } from '@testutils/testdata/settPåVentTestdata';
import { render, TestProviders } from '@testutils/testrender';
import { type ISettPåVent, SettPåVentÅrsak } from '@typer/behandling';
import type { PropsWithChildren } from 'react';
import { describe, expect, test } from 'vitest';

import { BehandlingPåVentAlert } from './BehandlingPåVentAlert';

function lagWrapper(aktivSettPåVent: ISettPåVent | null) {
    return ({ children }: PropsWithChildren) => (
        <TestProviders>
            <AktivSettPåVentProvider aktivSettPåVent={aktivSettPåVent}>{children}</AktivSettPåVentProvider>
        </TestProviders>
    );
}

describe('BehandlingPåVentAlert', () => {
    test('skal vise årsak og frist når behandlingen er satt på vent', () => {
        // Arrange
        const aktivSettPåVent = lagSettPåVent({
            frist: '2026-12-10',
            årsak: SettPåVentÅrsak.AVVENTER_SAMTYKKE_ULOVFESTET_MOTREGNING,
        });

        // Act
        const { screen } = render(<BehandlingPåVentAlert />, { wrapper: lagWrapper(aktivSettPåVent) });

        // Assert
        expect(screen.getByText('Behandlingen er satt på vent.')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Årsak: Avventer samtykke om ulovfestet motregning etter unntaksregel. Frist: 10.12.2026. Fortsett behandling via menyen.'
            )
        ).toBeInTheDocument();
    });

    test('skal ikke vise noe når behandlingen ikke er satt på vent', () => {
        // Act
        const { screen } = render(<BehandlingPåVentAlert />, { wrapper: lagWrapper(null) });

        // Assert
        expect(screen.queryByText('Behandlingen er satt på vent.')).not.toBeInTheDocument();
    });
});
