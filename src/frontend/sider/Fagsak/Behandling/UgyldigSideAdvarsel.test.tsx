import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { FAGSAK_ID, lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { render, TestProviders } from '@testutils/testrender';
import { BehandlingSteg, BehandlingÅrsak, type IBehandling } from '@typer/behandling';
import type { PropsWithChildren } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { UgyldigSideAdvarsel } from './UgyldigSideAdvarsel';

const { useFagsakMock, useBehandlingMock } = vi.hoisted(() => ({
    useFagsakMock: vi.fn(),
    useBehandlingMock: vi.fn(),
}));

vi.mock('@hooks/useFagsak', () => ({ useFagsak: useFagsakMock }));
vi.mock('@hooks/useBehandling', () => ({ useBehandling: useBehandlingMock }));

const advarselstittel = 'Du befinner deg på en side som ikke er tilgjengelig for behandlingen.';

interface WrapperProps extends PropsWithChildren {
    behandling: IBehandling;
    side: string;
}

function Wrapper({ behandling, side, children }: WrapperProps) {
    return (
        <TestProviders
            initialEntries={[{ pathname: `/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/${side}` }]}
        >
            {children}
        </TestProviders>
    );
}

beforeEach(() => {
    vi.clearAllMocks();
    useFagsakMock.mockReturnValue(lagFagsak({ id: FAGSAK_ID }));
});

describe('UgyldigSideAdvarsel', () => {
    test('skal ikke vise advarsel når saksbehandler er på en gyldig side for behandlingen', () => {
        const behandling = lagBehandling({
            årsak: BehandlingÅrsak.SØKNAD,
            steg: BehandlingSteg.VURDER_TILBAKEKREVING,
        });

        useBehandlingMock.mockReturnValue(behandling);

        const { screen } = render(<UgyldigSideAdvarsel />, {
            wrapper: props => <Wrapper {...props} behandling={behandling} side={'vilkaarsvurdering'} />,
        });

        expect(screen.queryByText(advarselstittel)).not.toBeInTheDocument();
    });

    test('skal ikke vise advarsel når saksbehandler er på roten av behandlingen, siden det navigeres automatisk videre', () => {
        const behandling = lagBehandling({
            årsak: BehandlingÅrsak.SØKNAD,
            steg: BehandlingSteg.VILKÅRSVURDERING,
        });

        useBehandlingMock.mockReturnValue(behandling);

        const { screen } = render(<UgyldigSideAdvarsel />, {
            wrapper: props => <Wrapper {...props} behandling={behandling} side={''} />,
        });

        expect(screen.queryByText(advarselstittel)).not.toBeInTheDocument();
    });

    test('skal vise advarsel med lenke til steget behandlingen står på når siden er etter behandlingens steg', () => {
        const behandling = lagBehandling({
            årsak: BehandlingÅrsak.SØKNAD,
            steg: BehandlingSteg.VILKÅRSVURDERING,
        });

        useBehandlingMock.mockReturnValue(behandling);

        const { screen } = render(<UgyldigSideAdvarsel />, {
            wrapper: props => <Wrapper {...props} behandling={behandling} side={'vedtak'} />,
        });

        expect(screen.getByText(advarselstittel)).toBeInTheDocument();
        expect(screen.getByText(/Gjeldende side for behandlingen er «Vilkårsvurdering»/)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Gå til vilkårsvurdering' })).toHaveAttribute(
            'href',
            `/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/vilkaarsvurdering`
        );
    });

    test('skal vise advarsel med lenke til steget behandlingen står på når siden er skjult for behandlingen', () => {
        const behandling = lagBehandling({
            årsak: BehandlingÅrsak.NYE_OPPLYSNINGER,
            steg: BehandlingSteg.BEHANDLINGSRESULTAT,
        });

        useBehandlingMock.mockReturnValue(behandling);

        const { screen } = render(<UgyldigSideAdvarsel />, {
            wrapper: props => <Wrapper {...props} behandling={behandling} side={'registrer-soknad'} />,
        });

        expect(screen.getByText(advarselstittel)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Gå til behandlingsresultat' })).toHaveAttribute(
            'href',
            `/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/tilkjent-ytelse`
        );
    });

    test('skal vise advarsel uten lenke når behandlingens steg ikke har en egen side', () => {
        const behandling = lagBehandling({ steg: BehandlingSteg.REGISTRERE_PERSONGRUNNLAG });

        useBehandlingMock.mockReturnValue(behandling);

        const { screen } = render(<UgyldigSideAdvarsel />, {
            wrapper: props => <Wrapper {...props} behandling={behandling} side={'vilkaarsvurdering'} />,
        });

        expect(screen.getByText(advarselstittel)).toBeInTheDocument();
        expect(screen.queryByText(/Gjeldende side for behandlingen er/)).not.toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});
