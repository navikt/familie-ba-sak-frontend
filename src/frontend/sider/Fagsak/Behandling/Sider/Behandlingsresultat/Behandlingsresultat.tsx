import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandling } from '@hooks/useBehandling';
import { useErLesevisning } from '@hooks/useErLesevisning';
import { useFagsak } from '@hooks/useFagsak';
import { useHentEndretUtbetalingAndeler } from '@hooks/useHentEndretUtbetalingAndeler';
import { useHentPersonerMedUgyldigEtterbetalingsperiode } from '@hooks/useHentPersonerMedUgyldigEtterbetalingsperiode';
import { useHentUtbetalingsperioder } from '@hooks/useHentUtbetalingsperioder';
import { useOppdaterBehandlingsresultat } from '@hooks/useOppdaterBehandlingsresultat';
import { useOpprettEndretUtbetalingAndel } from '@hooks/useOpprettEndretUtbetalingAndel';
import { useTidslinjeContext } from '@komponenter/Tidslinje/TidslinjeContext';
import { PencilIcon } from '@navikt/aksel-icons';
import { Box, Button, ErrorMessage, ErrorSummary, HStack, Label, LocalAlert } from '@navikt/ds-react';
import { useQueryClient } from '@tanstack/react-query';
import { BehandlingResultat, BehandlingSteg, Behandlingstype, type IBehandling } from '@typer/behandling';
import type { IRestKompetanse, IRestUtenlandskPeriodeBeløp, IRestValutakurs } from '@typer/eøsPerioder';
import type { Utbetalingsperiode } from '@typer/vedtaksperiode';
import { periodeOverlapperMedValgtDato } from '@utils/dato';
import { formaterIdent, slåSammenListeTilStreng } from '@utils/formatter';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import Skjemasteg from '../Skjemasteg';
import EndretUtbetalingAndelTabell from './EndretUtbetaling/EndretUtbetalingAndelTabell';
import KompetanseSkjema from './Eøs/Kompetanse/KompetanseSkjema';
import { kompetanseFeilmeldingId } from './Eøs/Kompetanse/useKompetansePeriodeSkjema';
import UtbetaltAnnetLand from './Eøs/UtbetaltAnnetLand/UtbetaltAnnetLand';
import { utenlandskPeriodeBeløpFeilmeldingId } from './Eøs/UtbetaltAnnetLand/useUtenlandskPeriodeBeløpSkjema';
import { useEøs } from './Eøs/useEøs';
import { valutakursFeilmeldingId } from './Eøs/Valutakurs/useValutakursSkjema';
import Valutakurser from './Eøs/Valutakurs/Valutakurser';
import { MigreringInfoboks } from './MigreringInfoboks';
import { Oppsummeringsboks } from './Oppsummeringsboks';
import TilkjentYtelseTidslinje from './TilkjentYtelseTidslinje';

const Behandlingsresultat = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const fagsak = useFagsak();
    const behandling = useBehandling();
    const erLesevisning = useErLesevisning();

    const [visFeilmeldinger, settVisFeilmeldinger] = useState(false);

    const { data: endretUtbetalingAndeler = [], error: endretUtbetalingAndelerError } = useHentEndretUtbetalingAndeler(
        behandling.behandlingId
    );

    const { data: personerMedUgyldigEtterbetalingsperiode = [] } = useHentPersonerMedUgyldigEtterbetalingsperiode(
        behandling.behandlingId
    );

    const { data: utbetalingsperioder, error: utbetalingsperioderError } = useHentUtbetalingsperioder(
        behandling.behandlingId
    );

    const {
        mutate: oppdaterBehandlingsresultat,
        isPending: oppdaterBehandlingsresultatIsPending,
        error: oppdaterBehandlingsresultatError,
    } = useOppdaterBehandlingsresultat({
        onSuccess: behandling => {
            queryClient.setQueryData(queryKeys.behandling(behandling), behandling);
            if (behandling.resultat !== BehandlingResultat.AVSLÅTT) {
                navigate(`/fagsak/${fagsak.id}/${behandling.behandlingId}/simulering`);
            } else {
                navigate(`/fagsak/${fagsak.id}/${behandling.behandlingId}/vedtak`);
            }
        },
    });

    const {
        mutate: opprettEndretUtbetalingAndel,
        isPending: isOpprettEndretUtbetalingAndelPending,
        isError: isOpprettEndretUtbetalingAndelError,
        error: opprettEndretUtbetalingAndelError,
    } = useOpprettEndretUtbetalingAndel({
        onSuccess: (behandling: IBehandling) => {
            queryClient.setQueryData(queryKeys.behandling(behandling), behandling);
            queryClient.invalidateQueries({ queryKey: queryKeys.endretUtbetalingAndeler(behandling.behandlingId) });
        },
    });

    const { aktivEtikett, filterOgSorterAndelPersonerIGrunnlag, filterOgSorterGrunnlagPersonerMedAndeler } =
        useTidslinjeContext();

    const {
        erEøsInformasjonGyldig,
        kompetanser,
        hentKompetanserMedFeil,
        utbetaltAnnetLandBeløp,
        erUtbetaltAnnetLandBeløpGyldige,
        hentUtbetaltAnnetLandBeløpMedFeil,
        valutakurser,
        erValutakurserGyldige,
        hentValutakurserMedFeil,
    } = useEøs();

    const finnUtbetalingsperiodeForAktivEtikett = (
        utbetalingsperioder: Utbetalingsperiode[]
    ): Utbetalingsperiode | undefined => {
        return aktivEtikett
            ? utbetalingsperioder.find((utbetalingsperiode: Utbetalingsperiode) =>
                  periodeOverlapperMedValgtDato(
                      utbetalingsperiode.periodeFom,
                      utbetalingsperiode.periodeTom,
                      aktivEtikett.date
                  )
              )
            : undefined;
    };

    const grunnlagPersoner = filterOgSorterGrunnlagPersonerMedAndeler(
        behandling.personer,
        behandling.personerMedAndelerTilkjentYtelse
    );

    const tidslinjePersoner = filterOgSorterAndelPersonerIGrunnlag(
        grunnlagPersoner,
        behandling.personerMedAndelerTilkjentYtelse
    );

    const erMigreringFraInfotrygd = behandling.type === Behandlingstype.MIGRERING_FRA_INFOTRYGD;

    const harKompetanser = behandling.kompetanser?.length > 0;
    const harUtenlandskeBeløper = behandling.utenlandskePeriodebeløp?.length > 0;
    const harValutakurser = behandling.utenlandskePeriodebeløp?.length > 0;

    const harEøs = harKompetanser || harUtenlandskeBeløper || harValutakurser;

    return (
        <Skjemasteg
            senderInn={oppdaterBehandlingsresultatIsPending}
            tittel="Behandlingsresultat"
            className="behandlingsresultat"
            forrigeOnClick={() => navigate(`/fagsak/${fagsak.id}/${behandling.behandlingId}/vilkaarsvurdering`)}
            nesteOnClick={() => {
                if (erLesevisning) {
                    navigate(`/fagsak/${fagsak.id}/${behandling.behandlingId}/simulering`);
                } else if (harEøs && !erEøsInformasjonGyldig()) {
                    settVisFeilmeldinger(true);
                } else {
                    oppdaterBehandlingsresultat({ behandlingId: behandling.behandlingId });
                }
            }}
            maxWidthStyle={'80rem'}
            feilmelding={oppdaterBehandlingsresultatError?.message}
            steg={BehandlingSteg.BEHANDLINGSRESULTAT}
        >
            {utbetalingsperioderError && (
                <Box marginBlock={'space-0 space-16'}>
                    <LocalAlert status="error">
                        <LocalAlert.Header>
                            <LocalAlert.Title>Klarte ikke å hente utbetalingsperiodene</LocalAlert.Title>
                        </LocalAlert.Header>
                        <LocalAlert.Content>{utbetalingsperioderError.message}</LocalAlert.Content>
                    </LocalAlert>
                </Box>
            )}
            {personerMedUgyldigEtterbetalingsperiode.length > 0 && (
                <Box marginBlock={'space-0 space-16'}>
                    <LocalAlert status="warning">
                        <LocalAlert.Header>
                            <LocalAlert.Title>
                                Du har perioder som kan føre til etterbetaling utover tre måneder for person{' '}
                                {slåSammenListeTilStreng(
                                    personerMedUgyldigEtterbetalingsperiode.map(ident => formaterIdent(ident))
                                )}
                                .
                            </LocalAlert.Title>
                        </LocalAlert.Header>
                    </LocalAlert>
                </Box>
            )}
            {endretUtbetalingAndelerError && (
                <Box marginBlock={'space-0 space-16'}>
                    <LocalAlert status="error">
                        <LocalAlert.Header>
                            <LocalAlert.Title>Klarte ikke å hente de endrede utbetalingsperiodene</LocalAlert.Title>
                        </LocalAlert.Header>
                        <LocalAlert.Content>{endretUtbetalingAndelerError.message}</LocalAlert.Content>
                    </LocalAlert>
                </Box>
            )}
            {erMigreringFraInfotrygd && <MigreringInfoboks />}
            <TilkjentYtelseTidslinje
                grunnlagPersoner={grunnlagPersoner}
                tidslinjePersoner={tidslinjePersoner}
                fagsakType={fagsak.fagsakType}
            />
            {!erLesevisning && (
                <HStack marginBlock={'space-0 space-16'} justify="end">
                    <Button
                        variant="tertiary"
                        size="small"
                        onClick={() => opprettEndretUtbetalingAndel()}
                        icon={<PencilIcon />}
                        disabled={isOpprettEndretUtbetalingAndelPending}
                        loading={isOpprettEndretUtbetalingAndelPending}
                    >
                        <Label>Endre utbetalingsperiode</Label>
                    </Button>
                    {isOpprettEndretUtbetalingAndelError && (
                        <ErrorMessage>{opprettEndretUtbetalingAndelError.message}</ErrorMessage>
                    )}
                </HStack>
            )}
            {aktivEtikett && utbetalingsperioder && (
                <Oppsummeringsboks
                    utbetalingsperiode={finnUtbetalingsperiodeForAktivEtikett(utbetalingsperioder)}
                    aktivEtikett={aktivEtikett}
                    kompetanser={kompetanser}
                    utbetaltAnnetLandBeløp={utbetaltAnnetLandBeløp}
                    valutakurser={valutakurser}
                />
            )}
            {endretUtbetalingAndeler.length > 0 && (
                <EndretUtbetalingAndelTabell endretUtbetalingAndeler={endretUtbetalingAndeler} />
            )}
            {harKompetanser && (
                <KompetanseSkjema
                    kompetanser={kompetanser}
                    visFeilmeldinger={visFeilmeldinger}
                    åpenBehandling={behandling}
                />
            )}
            {harUtenlandskeBeløper && (
                <UtbetaltAnnetLand
                    utbetaltAnnetLandBeløp={utbetaltAnnetLandBeløp}
                    erUtbetaltAnnetLandBeløpGyldige={erUtbetaltAnnetLandBeløpGyldige}
                    visFeilmeldinger={visFeilmeldinger}
                    åpenBehandling={behandling}
                />
            )}
            {harValutakurser && (
                <Valutakurser
                    valutakurser={valutakurser}
                    erValutakurserGyldige={erValutakurserGyldige}
                    visFeilmeldinger={visFeilmeldinger}
                    åpenBehandling={behandling}
                />
            )}
            {visFeilmeldinger && !erEøsInformasjonGyldig() && (
                <Box asChild marginBlock={'space-80 space-0'}>
                    <ErrorSummary heading={'For å gå videre må du rette opp følgende:'}>
                        {[
                            ...hentKompetanserMedFeil().map((kompetanse: IRestKompetanse) => ({
                                feilmelding: `Kompetanse barn: ${kompetanse.barnIdenter}, f.o.m.: ${kompetanse.fom} er ikke fullstendig.`,
                                skjemaelementId: kompetanseFeilmeldingId(kompetanse),
                            })),
                            ...hentUtbetaltAnnetLandBeløpMedFeil().map(
                                (utenlandskPeriodeBeløp: IRestUtenlandskPeriodeBeløp) => ({
                                    feilmelding: `Utenlandsk beløp barn: ${utenlandskPeriodeBeløp.barnIdenter}, f.o.m.: ${utenlandskPeriodeBeløp.fom} er ikke fullstendig.`,
                                    skjemaelementId: utenlandskPeriodeBeløpFeilmeldingId(utenlandskPeriodeBeløp),
                                })
                            ),
                            ...hentValutakurserMedFeil().map((valutakurs: IRestValutakurs) => ({
                                feilmelding: `Valutakurs barn: ${valutakurs.barnIdenter}, f.o.m.: ${valutakurs.fom} er ikke fullstendig.`,
                                skjemaelementId: valutakursFeilmeldingId(valutakurs),
                            })),
                        ].map(item => (
                            <ErrorSummary.Item key={item.skjemaelementId} href={`#${item.skjemaelementId}`}>
                                {item.feilmelding}
                            </ErrorSummary.Item>
                        ))}
                    </ErrorSummary>
                </Box>
            )}
        </Skjemasteg>
    );
};

export default Behandlingsresultat;
