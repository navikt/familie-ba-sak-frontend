import { ActionMenu } from '@navikt/ds-react';
import { AktivSettPåVentProvider } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';
import { lagSettPåVent } from '@testutils/testdata/settPåVentTestdata';
import type { PropsWithChildren } from 'react';
import { describe, expect } from 'vitest';
import { BehandlingProvider } from '../../../../sider/Fagsak/Behandling/BehandlingContext';
import { FagsakProvider } from '../../../../sider/Fagsak/FagsakContext';
import { lagBehandling } from '../../../../testutils/testdata/behandlingTestdata';
import { lagFagsak } from '../../../../testutils/testdata/fagsakTestdata';
import { render, TestProviders } from '../../../../testutils/testrender';
import type { IBehandling, ISettPåVent } from '../../../../typer/behandling';
import type { IMinimalFagsak } from '../../../../typer/fagsak';
import { TaBehandlingAvVent } from './TaBehandlingAvVent';

interface WrapperProps extends PropsWithChildren {
    fagsak?: IMinimalFagsak;
    behandling?: IBehandling;
    aktivSettPåVent?: ISettPåVent | null;
}

function Wrapper({
    fagsak = lagFagsak(),
    behandling = lagBehandling(),
    aktivSettPåVent = null,
    children,
}: WrapperProps) {
    return (
        <TestProviders>
            <FagsakProvider fagsak={fagsak}>
                <BehandlingProvider behandling={behandling}>
                    <AktivSettPåVentProvider aktivSettPåVent={aktivSettPåVent}>
                        <ActionMenu open={true}>
                            <ActionMenu.Content>{children}</ActionMenu.Content>
                        </ActionMenu>
                    </AktivSettPåVentProvider>
                </BehandlingProvider>
            </FagsakProvider>
        </TestProviders>
    );
}

describe('TaBehandlingAvVent', () => {
    test('skal rendre komponent for behandling som er satt på vent', () => {
        const åpneModal = vi.fn();
        const { screen } = render(<TaBehandlingAvVent åpneModal={åpneModal} />, {
            wrapper: props => <Wrapper {...props} aktivSettPåVent={lagSettPåVent()} />,
        });
        expect(screen.getByRole('menuitem', { name: 'Fortsett behandling' })).toBeInTheDocument();
    });

    test('skal ikke rendre komponent for behandling som ikke er satt på vent', () => {
        const åpneModal = vi.fn();
        const { screen } = render(<TaBehandlingAvVent åpneModal={åpneModal} />, {
            wrapper: props => <Wrapper {...props} aktivSettPåVent={null} />,
        });
        expect(screen.queryByRole('menuitem', { name: 'Fortsett behandling' })).not.toBeInTheDocument();
    });
});
