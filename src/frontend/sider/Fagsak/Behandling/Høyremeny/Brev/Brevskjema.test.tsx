import { queryKeys } from '@hooks/keys/queryKeys';
import { byggSuksessRessurs } from '@navikt/familie-typer';
import type { QueryClient } from '@tanstack/react-query';
import { waitFor } from '@testing-library/react';
import { server } from '@testutils/mocks/node';
import { BehandlingTestdata, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { lagGrunnlagPerson, lagPerson } from '@testutils/testdata/personTestdata';
import { lagTestQueryClient, render, TestProviders } from '@testutils/testrender';
import {
    BehandlingStatus,
    BehandlingSteg,
    Behandlingstype,
    BehandlingÅrsak,
    type IBehandling,
} from '@typer/behandling';
import type { IPersonInfo } from '@typer/person';
import { Adressebeskyttelsegradering, ForelderBarnRelasjonRolle } from '@typer/person';
import { HttpResponse, http } from 'msw';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { BrukerProvider } from '../../../BrukerContext';
import { FagsakProvider } from '../../../FagsakContext';
import { BehandlingProvider } from '../../BehandlingContext';
import { BrevmottakereBehandlingProvider } from '../../BrevmottakereBehandlingContext';
import Brevskjema from './Brevskjema';

const OBLIGATORISK_FEILMELDING = 'Dette kulepunktet er obligatorisk. Du må skrive tekst i feltet.';

const behandling = lagBehandling({
    type: Behandlingstype.REVURDERING,
    årsak: BehandlingÅrsak.NYE_OPPLYSNINGER,
    steg: BehandlingSteg.VILKÅRSVURDERING,
    personer: [lagGrunnlagPerson()],
});

interface WrapperProps {
    children: ReactNode;
    bruker?: IPersonInfo;
    behandlingForVisning?: IBehandling;
    queryClient?: QueryClient;
}

function Wrapper({ children, bruker = lagPerson(), behandlingForVisning = behandling, queryClient }: WrapperProps) {
    return (
        <TestProviders
            queryClient={queryClient}
            initialEntries={[
                {
                    pathname: `/fagsak/${behandlingForVisning.fagsakId}/${behandlingForVisning.behandlingId}/vilkaarsvurdering`,
                },
            ]}
        >
            <FagsakProvider fagsak={lagFagsak()}>
                <BrukerProvider bruker={bruker}>
                    <BehandlingProvider behandling={behandlingForVisning}>
                        <BrevmottakereBehandlingProvider brevmottakere={[]}>{children}</BrevmottakereBehandlingProvider>
                    </BehandlingProvider>
                </BrukerProvider>
            </FagsakProvider>
        </TestProviders>
    );
}

function lagWrapper(bruker: IPersonInfo, behandlingForVisning = behandling) {
    return ({ children }: { children: ReactNode }) => (
        <Wrapper bruker={bruker} behandlingForVisning={behandlingForVisning}>
            {children}
        </Wrapper>
    );
}

describe('Brevskjema validering', () => {
    test('skal ikke vise valideringsfeil når brevskjemaet lastes', () => {
        const { screen } = render(<Brevskjema onSubmitSuccess={vi.fn()} />, {
            wrapper: Wrapper,
        });

        expect(screen.queryByText('Du må velge en brevmal')).not.toBeInTheDocument();
        expect(screen.queryByText(OBLIGATORISK_FEILMELDING)).not.toBeInTheDocument();
    });

    test('skal ikke vise valideringsfeil når brevmal velges', async () => {
        const { screen, user } = render(<Brevskjema onSubmitSuccess={vi.fn()} />, {
            wrapper: Wrapper,
        });

        await user.selectOptions(screen.getByRole('combobox', { name: /Velg brevmal/ }), 'FORLENGET_SVARTIDSBREV');

        expect(screen.getByLabelText('Skriv inn kulepunkt')).toBeInTheDocument();
        expect(screen.queryByText(OBLIGATORISK_FEILMELDING)).not.toBeInTheDocument();
    });

    test('skal skjule valideringsfeil igjen når brevmal endres etter en innsending', async () => {
        const { screen, user } = render(<Brevskjema onSubmitSuccess={vi.fn()} />, {
            wrapper: Wrapper,
        });

        const brevmalvelger = screen.getByRole('combobox', { name: /Velg brevmal/ });
        await user.selectOptions(brevmalvelger, 'FORLENGET_SVARTIDSBREV');

        // Innsending med tomt obligatorisk kulepunkt gjør at valideringsfeil vises
        await user.click(screen.getByRole('button', { name: 'Send brev' }));
        expect(await screen.findByText(OBLIGATORISK_FEILMELDING)).toBeInTheDocument();

        // Ved bytte av brevmal skal skjemaet nullstilles slik at feilen ikke lenger vises
        await user.selectOptions(brevmalvelger, 'VARSEL_OM_REVURDERING');
        expect(screen.queryByText(OBLIGATORISK_FEILMELDING)).not.toBeInTheDocument();
    });

    test('skal ikke forhåndsvise brev når brevmal ikke er valgt', async () => {
        const forhåndsvisBrev = vi.fn();
        server.use(
            http.post('/familie-ba-sak/api/dokument/forhaandsvis-brev/:behandlingId', () => {
                forhåndsvisBrev();
                return HttpResponse.json(byggSuksessRessurs(''));
            })
        );

        const { screen, user } = render(<Brevskjema onSubmitSuccess={vi.fn()} />, {
            wrapper: Wrapper,
        });

        await user.click(screen.getByRole('button', { name: 'Forhåndsvis' }));

        expect(await screen.findByText('Du må velge en brevmal')).toBeInTheDocument();
        expect(screen.queryByText('Forhåndsvisning av brev')).not.toBeInTheDocument();
        expect(forhåndsvisBrev).not.toHaveBeenCalled();
    });

    test('skal kunne sende brev for en brevmal uten delt bosted', async () => {
        server.use(
            http.post('/familie-ba-sak/api/dokument/send-brev/:behandlingId', () =>
                HttpResponse.json(byggSuksessRessurs(BehandlingTestdata.lagBehandling()))
            )
        );

        const onSubmitSuccess = vi.fn();
        const { screen, user } = render(<Brevskjema onSubmitSuccess={onSubmitSuccess} />, {
            wrapper: Wrapper,
        });

        await user.selectOptions(screen.getByRole('combobox', { name: /Velg brevmal/ }), 'VARSEL_OM_REVURDERING');
        await user.type(screen.getByLabelText('Skriv inn kulepunkt'), 'Et kulepunkt');

        await user.click(screen.getByRole('button', { name: 'Send brev' }));

        // Innsending skal ikke blokkeres av delt bosted-validering når brevmalen ikke gjelder delt bosted
        expect(screen.queryByText('Du må velge barn')).not.toBeInTheDocument();
        await waitFor(() => expect(onSubmitSuccess).toHaveBeenCalledOnce());
    });
});

describe('Brevskjema innsending', () => {
    test('skal invalidere aktiv sett på vent når brevet er sendt', async () => {
        // Arrange
        server.use(
            http.post('/familie-ba-sak/api/dokument/send-brev/:behandlingId', () =>
                HttpResponse.json(byggSuksessRessurs(behandling))
            )
        );
        const queryClient = lagTestQueryClient();
        const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
        const onSubmitSuccess = vi.fn();
        const { screen, user } = render(<Brevskjema onSubmitSuccess={onSubmitSuccess} />, {
            wrapper: props => <Wrapper {...props} queryClient={queryClient} />,
        });
        await user.selectOptions(screen.getByRole('combobox', { name: /Velg brevmal/ }), 'VARSEL_OM_REVURDERING');
        await user.type(screen.getByLabelText('Skriv inn kulepunkt'), 'Et kulepunkt');

        // Act
        await user.click(screen.getByRole('button', { name: 'Send brev' }));

        // Assert
        await waitFor(() =>
            expect(invalidateQueriesSpy).toHaveBeenCalledWith({
                queryKey: queryKeys.aktivSettPåVent(behandling.behandlingId),
            })
        );
        expect(onSubmitSuccess).toHaveBeenCalledOnce();
    });
});

describe('Brevskjema delt bosted', () => {
    const brukerMedBarn = lagPerson({
        forelderBarnRelasjon: [
            {
                adressebeskyttelseGradering: Adressebeskyttelsegradering.UGRADERT,
                fødselsdato: '2015-05-05',
                navn: 'Barn Barnesen',
                personIdent: '12345678910',
                relasjonRolle: ForelderBarnRelasjonRolle.BARN,
            },
        ],
    });

    test('skal vise avtalefelt når et barn velges, uten valideringsfeil før innsending', async () => {
        const { screen, user } = render(<Brevskjema onSubmitSuccess={vi.fn()} />, {
            wrapper: lagWrapper(brukerMedBarn),
        });

        await user.selectOptions(
            screen.getByRole('combobox', { name: /Velg brevmal/ }),
            'VARSEL_OM_REVURDERING_DELT_BOSTED_PARAGRAF_14'
        );

        const barnCheckbox = screen.getByRole('checkbox', { name: /Barn Barnesen/ });
        expect(barnCheckbox).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Legg til dato for avtale' })).not.toBeInTheDocument();

        // Når barnet velges skal avtale-UI vises via RHF-context uten prop-drilling
        await user.click(barnCheckbox);
        expect(screen.getByRole('button', { name: 'Legg til dato for avtale' })).toBeInTheDocument();

        // Ingen valideringsfeil skal vises før innsending
        expect(screen.queryByText('Du må velge barn')).not.toBeInTheDocument();
        expect(screen.queryByText('Du må fylle inn dato for avtale')).not.toBeInTheDocument();
    });
});

describe('Brevskjema lesevisning', () => {
    const avsluttetBehandling = lagBehandling({
        type: Behandlingstype.REVURDERING,
        årsak: BehandlingÅrsak.NYE_OPPLYSNINGER,
        personer: [lagGrunnlagPerson()],
        status: BehandlingStatus.AVSLUTTET,
    });

    test('skal låse knappene under lesevisning', () => {
        const { screen } = render(<Brevskjema onSubmitSuccess={vi.fn()} />, {
            wrapper: lagWrapper(lagPerson(), avsluttetBehandling),
        });

        // «Send brev» skal være deaktivert og «Forhåndsvis» skal ikke vises under lesevisning
        expect(screen.getByRole('button', { name: 'Send brev' })).toBeDisabled();
        expect(screen.queryByRole('button', { name: 'Forhåndsvis' })).not.toBeInTheDocument();
    });
});
