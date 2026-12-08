import { useBehandling } from '@hooks/useBehandling';
import { useErLesevisning } from '@hooks/useErLesevisning';
import { Skjermstørrelse, useSkjermstørrelse } from '@hooks/useSkjermstørrelse';
import { PersonInformasjon } from '@komponenter/PersonInformasjon/PersonInformasjon';
import { ChevronDownIcon, ChevronUpIcon, PlusCircleIcon } from '@navikt/aksel-icons';
import { Box, Button, ErrorMessage, HStack, LocalAlert, Stack } from '@navikt/ds-react';
import { useEkspanderbareVilkårsvurderingPaneler } from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/EkspanderbareVilkårsvurderingPanelerContext';
import { KopierVilkårFraSøkerTilBarna } from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/Skjema/KopierVilkårFraSøkerTilBarna';
import { PersonType } from '@typer/person';
import { Activity } from 'react';
import Registeropplysninger from '../Registeropplysninger/Registeropplysninger';
import { useVilkårsvurderingContext } from '../VilkårsvurderingContext';
import { lagPersonHash } from '../vilkårsanker';
import { PersonensVilkår } from './PersonensVilkår';
import { utledPersonhandlinger } from './personhandlinger';
import { SkjermetPerson } from './SkjermetPerson';
import { useLeggTilUtvidetVilkår } from './useLeggTilUtvidetVilkår';
import { VilkårSomMåKontrolleresVarsel } from './VilkårSomMåKontrolleresVarsel';
import styles from './VilkårsvurderingSkjema.module.css';

export function VilkårsvurderingSkjemaNormal() {
    const skjermstørrelse = useSkjermstørrelse();
    const behandling = useBehandling();
    const erLesevisning = useErLesevisning();

    const { vilkårsvurdering } = useVilkårsvurderingContext();
    const { erPanelEkspandert, togglePanel } = useEkspanderbareVilkårsvurderingPaneler();

    const erStorSkjerm = skjermstørrelse > Skjermstørrelse['2XL'];

    const {
        leggTilUtvidetVilkår,
        isPending: leggTilUtvidetVilkårIsPending,
        error: leggTilUtvidetVilkårError,
    } = useLeggTilUtvidetVilkår();

    return (
        <>
            <VilkårSomMåKontrolleresVarsel />
            {vilkårsvurdering.map((personResultat, index) => {
                const skrollHash = lagPersonHash(index, personResultat.person.fødselsdato);
                const ident = personResultat.personIdent;
                const erSøker = personResultat.person.type === PersonType.SØKER;
                const personSkalSkjermesForBruker = personResultat.person.skjermesForBruker;
                const { skalKunneLeggeTilUtvidetBarnetrygdVilkår, skalViseKopierVilkårFraSøkerTilBarna } =
                    utledPersonhandlinger(personResultat, behandling, erLesevisning);

                const erEkspandert = erPanelEkspandert(ident);

                return (
                    <div key={personResultat.person.personIdent} id={skrollHash}>
                        {personSkalSkjermesForBruker ? (
                            <SkjermetPerson navn={personResultat.person.navn} />
                        ) : (
                            <>
                                <Stack
                                    direction={erStorSkjerm ? 'row' : 'column'}
                                    gap={'space-8'}
                                    justify={'space-between'}
                                    wrap={true}
                                    className={styles.personLinje}
                                >
                                    <PersonInformasjon person={personResultat.person} />
                                    <HStack gap={'space-8'} justify={'space-between'} wrap={false}>
                                        {erEkspandert && skalKunneLeggeTilUtvidetBarnetrygdVilkår && (
                                            <Button
                                                variant={'tertiary'}
                                                size={erStorSkjerm ? 'medium' : 'small'}
                                                onClick={() => leggTilUtvidetVilkår(ident)}
                                                loading={leggTilUtvidetVilkårIsPending}
                                                icon={<PlusCircleIcon title="Legg til vilkår utvidet barnetrygd" />}
                                            >
                                                Legg til vilkår utvidet barnetrygd
                                            </Button>
                                        )}
                                        <Button
                                            variant={'tertiary'}
                                            size={erStorSkjerm ? 'medium' : 'small'}
                                            onClick={() => togglePanel(ident)}
                                            icon={
                                                erEkspandert ? (
                                                    <ChevronUpIcon aria-hidden />
                                                ) : (
                                                    <ChevronDownIcon aria-hidden />
                                                )
                                            }
                                            iconPosition={'right'}
                                        >
                                            {erEkspandert ? 'Skjul vilkårsvurdering' : 'Vis vilkårsvurdering'}
                                        </Button>
                                    </HStack>
                                </Stack>
                                {erSøker && leggTilUtvidetVilkårError && (
                                    <ErrorMessage>{leggTilUtvidetVilkårError.message}</ErrorMessage>
                                )}
                                <Activity mode={erEkspandert ? 'visible' : 'hidden'}>
                                    <Box paddingInline={erStorSkjerm ? 'space-56 space-0' : 'space-0'}>
                                        {personResultat.person.registerhistorikk ? (
                                            <Registeropplysninger
                                                registerHistorikk={personResultat.person.registerhistorikk}
                                                fødselsdato={personResultat.person.fødselsdato}
                                            />
                                        ) : (
                                            <LocalAlert status="warning">
                                                <LocalAlert.Header>
                                                    <LocalAlert.Title>
                                                        Klarte ikke hente registeropplysninger
                                                    </LocalAlert.Title>
                                                </LocalAlert.Header>
                                            </LocalAlert>
                                        )}
                                        <PersonensVilkår personResultat={personResultat} personHash={skrollHash} />
                                        {skalViseKopierVilkårFraSøkerTilBarna && <KopierVilkårFraSøkerTilBarna />}
                                    </Box>
                                </Activity>
                            </>
                        )}
                    </div>
                );
            })}
        </>
    );
}
