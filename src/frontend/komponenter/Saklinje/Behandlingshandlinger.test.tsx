import { BehandlingProvider } from '@sider/Fagsak/Behandling/BehandlingContext';
import { BrevmottakereBehandlingProvider } from '@sider/Fagsak/Behandling/BrevmottakereBehandlingContext';
import { BrevmottakereFagsakProvider } from '@sider/Fagsak/BrevmottakereFagsakContext';
import { BrukerProvider } from '@sider/Fagsak/BrukerContext';
import { FagsakProvider } from '@sider/Fagsak/FagsakContext';
import { lagBehandling, lagVisningBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { lagPerson } from '@testutils/testdata/personTestdata';
import { lagSaksbehandler } from '@testutils/testdata/saksbehandlerTestdata';
import { render, TestProviders } from '@testutils/testrender';
import type { PropsWithChildren } from 'react';
import { Route, Routes } from 'react-router';
import { describe, expect, test } from 'vitest';
import { Behandlingshandlinger } from './Behandlingshandlinger';

const behandling = lagBehandling();
const fagsak = lagFagsak({ behandlinger: [lagVisningBehandling({ behandlingId: behandling.behandlingId })] });

function Wrapper({ children }: PropsWithChildren) {
    return (
        <TestProviders
            initialEntries={[{ pathname: `/fagsak/${fagsak.id}/${behandling.behandlingId}/vilkaarsvurdering` }]}
            saksbehandler={lagSaksbehandler()}
        >
            <Routes>
                <Route
                    path={'/fagsak/:fagsakId/:behandlingId/*'}
                    element={
                        <FagsakProvider fagsak={fagsak}>
                            <BrukerProvider bruker={lagPerson()}>
                                <BrevmottakereFagsakProvider>
                                    <BehandlingProvider behandling={behandling}>
                                        <BrevmottakereBehandlingProvider brevmottakere={[]}>
                                            {children}
                                        </BrevmottakereBehandlingProvider>
                                    </BehandlingProvider>
                                </BrevmottakereFagsakProvider>
                            </BrukerProvider>
                        </FagsakProvider>
                    }
                />
                <Route path={`/fagsak/:fagsakId/saksoversikt`} element={<h1>Saksoversikt</h1>} />
            </Routes>
        </TestProviders>
    );
}

describe('Behandlingshandlinger', () => {
    test('skal vise behandlingsmenyen', () => {
        const { screen } = render(<Behandlingshandlinger />, { wrapper: Wrapper });

        expect(screen.getByRole('button', { name: 'Meny' })).toBeInTheDocument();
    });

    test('skal kunne navigere til saksoversikt', async () => {
        const { screen, user } = render(<Behandlingshandlinger />, { wrapper: Wrapper });

        await user.click(screen.getByRole('button', { name: 'Saksoversikt' }));

        expect(screen.getByRole('heading', { name: 'Saksoversikt' })).toBeInTheDocument();
    });
});
