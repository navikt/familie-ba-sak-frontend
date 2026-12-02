import { ActionMenu } from '@navikt/ds-react';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import type { IMinimalFagsak } from '@typer/fagsak';
import type { PropsWithChildren } from 'react';
import { describe, expect } from 'vitest';
import { FagsakProvider } from '../../../../sider/Fagsak/FagsakContext';
import { lagSaksbehandler } from '../../../../testutils/testdata/saksbehandlerTestdata';
import { render, TestProviders } from '../../../../testutils/testrender';
import type { Saksbehandler } from '../../../../typer/saksbehandler';
import { SendInformasjonsbrev } from './SendInformasjonsbrev';

interface WrapperProps extends PropsWithChildren {
    fagsak?: IMinimalFagsak;
    side?: string;
    saksbehandler?: Saksbehandler;
}

function Wrapper({ fagsak = lagFagsak(), side, saksbehandler = lagSaksbehandler(), children }: WrapperProps) {
    const pathname = side ? `/fagsak/${fagsak.id}/${side}` : `/fagsak/${fagsak.id}`;
    return (
        <TestProviders initialEntries={[{ pathname }]} saksbehandler={saksbehandler}>
            <FagsakProvider fagsak={fagsak}>
                <ActionMenu open={true}>
                    <ActionMenu.Content>{children}</ActionMenu.Content>
                </ActionMenu>
            </FagsakProvider>
        </TestProviders>
    );
}

describe('SendInformasjonsbrev', () => {
    test('skal ikke vise komponenten hvis man befinner seg på dokumentutsending siden', () => {
        const { screen } = render(<SendInformasjonsbrev />, {
            wrapper: props => <Wrapper {...props} side={'dokumentutsending'} />,
        });

        expect(screen.queryByRole('menuitem', { name: 'Send informasjonsbrev' })).not.toBeInTheDocument();
    });

    test('skal ikke vise komponenten om saksbehandler ikke har høy nok rolle', () => {
        const { screen } = render(<SendInformasjonsbrev />, {
            wrapper: props => (
                <Wrapper
                    {...props}
                    saksbehandler={lagSaksbehandler({ groups: ['93a26831-9866-4410-927b-74ff51a9107c'] })}
                />
            ),
        });

        expect(screen.queryByRole('menuitem', { name: 'Send informasjonsbrev' })).not.toBeInTheDocument();
    });

    test('skal vise komponenten som forventet', () => {
        const { screen } = render(<SendInformasjonsbrev />, {
            wrapper: Wrapper,
        });

        expect(screen.getByRole('menuitem', { name: 'Send informasjonsbrev' })).toBeInTheDocument();
    });
});
