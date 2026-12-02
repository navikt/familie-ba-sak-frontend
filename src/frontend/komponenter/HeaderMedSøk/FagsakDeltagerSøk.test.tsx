import { søkFagsakDeltagere } from '@api/søkFagsakDeltagere';
import { ModalType } from '@context/ModalContext';
import { useModal } from '@hooks/useModal';
import { useSkalObfuskereData } from '@hooks/useSkalObfuskereData';
import { Adressebeskyttelsegradering } from '@navikt/familie-typer';
import { FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { render } from '@testutils/testrender';
import generator from '@testutils/testverktøy/fnr/fnr-generator';
import type { NoBrand } from '@typer/brand';
import { FagsakId } from '@typer/fagsak';
import { FagsakDeltagerRolle, type IFagsakDeltager } from '@typer/fagsakdeltager';
import { Avvisningskode } from '@typer/tilgang';
import { Route, Routes } from 'react-router';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { FagsakDeltagerSøk } from './FagsakDeltagerSøk';

vi.mock('@api/søkFagsakDeltagere');
vi.mock('@hooks/useSkalObfuskereData');

afterEach(() => {
    vi.resetAllMocks();
});

const gyldigFnr = generator(new Date('2020-02-10')).next().value as string;

function lagFagsakDeltager(fagsakDeltager: Partial<NoBrand<IFagsakDeltager>> = {}): IFagsakDeltager {
    const { fagsakId = 'fagsakId' in fagsakDeltager ? undefined : FAGSAK_ID, ...resten } = fagsakDeltager;
    return {
        navn: 'Søker Søkersen',
        ident: gyldigFnr,
        rolle: FagsakDeltagerRolle.Forelder,
        harTilgang: true,
        erEgenAnsatt: false,
        ...resten,
        fagsakId: fagsakId === undefined ? undefined : FagsakId.fra(fagsakId),
    };
}

function OpprettFagsakModalStatus() {
    const { erModalÅpen, args } = useModal(ModalType.OPPRETT_FAGSAK);
    return erModalÅpen ? <p>Opprett fagsak for {args?.ident}</p> : null;
}

function FagsakDeltagerSøkMedRuter() {
    return (
        <Routes>
            <Route
                path={'/'}
                element={
                    <>
                        <FagsakDeltagerSøk />
                        <OpprettFagsakModalStatus />
                    </>
                }
            />
            <Route path={'/fagsak/:fagsakId/saksoversikt'} element={<p>Saksoversikt</p>} />
        </Routes>
    );
}

describe('FagsakDeltagerSøk', () => {
    test('skal søke automatisk og vise treff når et gyldig fødselsnummer tastes inn', async () => {
        // Arrange
        vi.mocked(søkFagsakDeltagere).mockResolvedValue([lagFagsakDeltager()]);
        const { screen, user } = render(<FagsakDeltagerSøk />);

        // Act
        await user.type(screen.getByRole('searchbox'), gyldigFnr);

        // Assert
        expect(await screen.findByText(/Søker Søkersen/)).toBeInTheDocument();
        expect(søkFagsakDeltagere).toHaveBeenCalledTimes(1);
        expect(søkFagsakDeltagere).toHaveBeenCalledWith(gyldigFnr);
    });

    test('skal forklare hvorfor saksbehandler ikke har tilgang når et treff mangler tilgang', async () => {
        // Arrange
        vi.mocked(søkFagsakDeltagere).mockResolvedValue([
            lagFagsakDeltager({
                navn: undefined,
                harTilgang: false,
                avvisningskode: Avvisningskode.AVVIST_HABILITET,
                adressebeskyttelseGradering: Adressebeskyttelsegradering.UGRADERT,
            }),
        ]);
        const { screen, user } = render(<FagsakDeltagerSøk />);

        // Act
        await user.type(screen.getByRole('searchbox'), gyldigFnr);

        // Assert
        expect(
            await screen.findByText('Du kan ikke gjøre oppslag på deg selv eller dine nærstående')
        ).toBeInTheDocument();
        expect(screen.queryByText(/diskresjonskode/)).not.toBeInTheDocument();
    });

    test('skal vise feilmeldingen fra API-et når søket feiler', async () => {
        // Arrange
        vi.mocked(søkFagsakDeltagere).mockRejectedValue(new Error('Du har ikke tilgang.'));
        const { screen, user } = render(<FagsakDeltagerSøk />);

        // Act
        await user.type(screen.getByRole('searchbox'), gyldigFnr);

        // Assert
        expect(await screen.findByText('Du har ikke tilgang.')).toBeInTheDocument();
    });

    test('skal vise valideringsfeil og ikke søke når et ugyldig fødselsnummer sendes inn', async () => {
        // Arrange
        const { screen, user } = render(<FagsakDeltagerSøk />);

        // Act
        await user.type(screen.getByRole('searchbox'), '12345678900{Enter}');

        // Assert
        expect(await screen.findByText('Ugyldig fødsels- eller d-nummer (11 siffer)')).toBeInTheDocument();
        expect(søkFagsakDeltagere).not.toHaveBeenCalled();
    });

    test('skal skjule navn når data skal obfuskeres', async () => {
        // Arrange
        vi.mocked(useSkalObfuskereData).mockReturnValue(true);
        vi.mocked(søkFagsakDeltagere).mockResolvedValue([lagFagsakDeltager()]);
        const { screen, user } = render(<FagsakDeltagerSøk />);

        // Act
        await user.type(screen.getByRole('searchbox'), gyldigFnr);

        // Assert
        expect(await screen.findByText(/Forelder/)).toBeInTheDocument();
        expect(screen.queryByText(/Søker Søkersen/)).not.toBeInTheDocument();
    });

    test('skal navigere til saksoversikten når et treff med fagsak velges', async () => {
        // Arrange
        vi.mocked(søkFagsakDeltagere).mockResolvedValue([lagFagsakDeltager({ fagsakId: FAGSAK_ID })]);
        const { screen, user } = render(<FagsakDeltagerSøkMedRuter />);
        await user.type(screen.getByRole('searchbox'), gyldigFnr);

        // Act
        await user.click(await screen.findByText(/Søker Søkersen/));

        // Assert
        expect(await screen.findByText('Saksoversikt')).toBeInTheDocument();
    });

    test('skal åpne opprett fagsak når et treff uten fagsak velges', async () => {
        // Arrange
        vi.mocked(søkFagsakDeltagere).mockResolvedValue([lagFagsakDeltager({ fagsakId: undefined })]);
        const { screen, user } = render(<FagsakDeltagerSøkMedRuter />);
        await user.type(screen.getByRole('searchbox'), gyldigFnr);

        // Act
        await user.click(await screen.findByText(/Søker Søkersen/));

        // Assert
        expect(await screen.findByText(`Opprett fagsak for ${gyldigFnr}`)).toBeInTheDocument();
    });
});
