import { ActionMenu } from '@navikt/ds-react';
import { AktivSettPåVentProvider } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';
import { lagSettPåVent } from '@testutils/testdata/settPåVentTestdata';
import type { PropsWithChildren } from 'react';
import { describe } from 'vitest';
import { BehandlingProvider } from '../../../../sider/Fagsak/Behandling/BehandlingContext';
import { FagsakProvider } from '../../../../sider/Fagsak/FagsakContext';
import { lagBehandling } from '../../../../testutils/testdata/behandlingTestdata';
import { lagFagsak } from '../../../../testutils/testdata/fagsakTestdata';
import { render, TestProviders } from '../../../../testutils/testrender';
import { BehandlingStatus, type IBehandling, type ISettPåVent } from '../../../../typer/behandling';
import type { IMinimalFagsak } from '../../../../typer/fagsak';
import { SettEllerOppdaterVenting } from './SettEllerOppdaterVenting';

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

describe('SettEllerOppdaterVenting', () => {
    test('skal rendre komponent når behandlingen ikke er satt på vent', () => {
        const åpneModal = vi.fn();
        const { screen } = render(<SettEllerOppdaterVenting åpneModal={åpneModal} />, {
            wrapper: props => <Wrapper {...props} aktivSettPåVent={null} />,
        });
        expect(screen.getByRole('menuitem', { name: 'Sett behandling på vent' })).toBeInTheDocument();
    });

    test('skal rendre komponent når behandlingen allerede er satt på vent', () => {
        const åpneModal = vi.fn();
        const { screen } = render(<SettEllerOppdaterVenting åpneModal={åpneModal} />, {
            wrapper: props => <Wrapper {...props} aktivSettPåVent={lagSettPåVent()} />,
        });
        expect(screen.getByRole('menuitem', { name: 'Endre ventende behandling' })).toBeInTheDocument();
    });

    test('skal ikke rendre komponent når behandlingenstatus er noe annet enn UTREDES', () => {
        const åpneModal = vi.fn();
        const { screen } = render(<SettEllerOppdaterVenting åpneModal={åpneModal} />, {
            wrapper: props => (
                <Wrapper
                    {...props}
                    behandling={lagBehandling({
                        status: BehandlingStatus.AVSLUTTET,
                    })}
                    aktivSettPåVent={null}
                />
            ),
        });
        expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
    });
});
