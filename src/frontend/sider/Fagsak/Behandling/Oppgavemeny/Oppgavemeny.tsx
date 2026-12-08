import { useBehandling } from '@hooks/useBehandling';
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from '@navikt/aksel-icons';
import { BodyShort, Box, Button, Detail, Heading, HStack, Stack, ToggleGroup, VStack } from '@navikt/ds-react';
import { Resultat } from '@typer/vilkår';
import { ankerFraHash } from '@utils/anker';
import classNames from 'classnames';
import { Activity, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { useVenstremeny } from '../Venstremeny/useVenstremeny';
import VenstremenyStyles from '../Venstremeny/Venstremeny.module.css';
import { Vilkårsankerlenke } from '../Venstremeny/Vilkårsankerlenke';
import Styles from './Oppgavemeny.module.css';
import { lagOppgavegrupper, type Menypunkt } from './oppgavegrupper';

enum Visning {
    ALLE_VILKÅR = 'ALLE_VILKÅR',
    OPPGAVER = 'OPPGAVER',
}

export function Oppgavemeny() {
    const behandling = useBehandling();
    const { hash } = useLocation();

    const [erÅpen, settErÅpen] = useVenstremeny();
    const [visning, settVisning] = useState(Visning.OPPGAVER);

    const grupper = useMemo(() => lagOppgavegrupper(behandling), [behandling]);

    const aktivtAnker = ankerFraHash(hash);

    const antallOppgaver = grupper
        .flatMap(gruppe => gruppe.menypunkter)
        .filter(menypunkt => menypunkt.erOppgave).length;
    const antallUavklarteVilkår = behandling.personResultater
        .flatMap(personResultat => personResultat.vilkårResultater)
        .filter(vilkårResultat => vilkårResultat.resultat === Resultat.IKKE_VURDERT).length;

    const synligeGrupper =
        visning === Visning.OPPGAVER
            ? grupper
                  .map(gruppe => ({
                      ...gruppe,
                      menypunkter: gruppe.menypunkter.filter(menypunkt => menypunkt.erOppgave),
                  }))
                  .filter(gruppe => gruppe.menypunkter.length > 0)
            : grupper;

    function lagKort(menypunkt: Menypunkt) {
        return (
            <li key={menypunkt.nøkkel}>
                <Vilkårsankerlenke
                    anker={menypunkt.anker}
                    className={classNames(Styles.kort, {
                        [Styles.oppgave]: menypunkt.erOppgave,
                        [Styles.aktiv]: menypunkt.anker === aktivtAnker,
                    })}
                    inaktivClassName={Styles.inaktiv}
                >
                    <HStack gap="space-8" align="center" justify="space-between" wrap={false}>
                        <VStack gap="space-2">
                            <BodyShort size="small" weight="semibold" className={Styles.tittel}>
                                {menypunkt.tittel}
                            </BodyShort>
                            {visning === Visning.OPPGAVER && <Detail>{menypunkt.undertittel}</Detail>}
                        </VStack>
                        <ArrowRightIcon aria-hidden fontSize="1.25rem" className={Styles.pil} />
                    </HStack>
                </Vilkårsankerlenke>
            </li>
        );
    }

    return (
        <Stack direction="row-reverse">
            <Button
                title={erÅpen ? 'Skjul venstremeny' : 'Vis venstremeny'}
                aria-label={erÅpen ? 'Skjul venstremeny' : 'Vis venstremeny'}
                className={VenstremenyStyles.knapp}
                variant="secondary"
                size="small"
                icon={erÅpen ? <ChevronLeftIcon aria-hidden /> : <ChevronRightIcon aria-hidden />}
                onMouseDown={e => e.preventDefault()}
                onClick={() => settErÅpen(prev => !prev)}
            />
            <Activity mode={erÅpen ? 'visible' : 'hidden'}>
                <Box as="nav" aria-label="Oppgaver i behandlingen" width="clamp(16rem, 17vw, 22rem)" padding="space-16">
                    <VStack gap="space-12">
                        <Heading size="small" level="2">
                            Vilkår
                        </Heading>
                        <ToggleGroup
                            size="small"
                            data-color="neutral"
                            value={visning}
                            onChange={verdi => settVisning(verdi as Visning)}
                            aria-label="Velg visning"
                            fill
                        >
                            <ToggleGroup.Item value={Visning.ALLE_VILKÅR} label="Alle vilkår" />
                            <ToggleGroup.Item value={Visning.OPPGAVER} label="Oppgaver" />
                        </ToggleGroup>
                        {visning === Visning.OPPGAVER && antallOppgaver > 0 && (
                            <Detail>{`${antallOppgaver} oppgaver · ${antallUavklarteVilkår} uavklarte vilkår`}</Detail>
                        )}
                        {synligeGrupper.length === 0 && (
                            <Detail uppercase textColor="subtle" className={Styles.gruppeetikett}>
                                Alle vilkår vurdert
                            </Detail>
                        )}
                        {synligeGrupper.map(gruppe => (
                            <VStack key={gruppe.nøkkel} gap="space-8">
                                <Detail uppercase textColor="subtle" className={Styles.gruppeetikett}>
                                    {gruppe.etikett}
                                </Detail>
                                {gruppe.erSkjermet ? (
                                    <Detail>Skjermet person</Detail>
                                ) : (
                                    <VStack as="ul" gap="space-8" className={Styles.liste}>
                                        {gruppe.menypunkter.map(lagKort)}
                                    </VStack>
                                )}
                            </VStack>
                        ))}
                        {visning === Visning.OPPGAVER && (
                            <Button
                                variant="tertiary"
                                size="small"
                                icon={<ArrowRightIcon aria-hidden />}
                                iconPosition="right"
                                className={Styles.seAlle}
                                onClick={() => settVisning(Visning.ALLE_VILKÅR)}
                            >
                                Se alle vilkår
                            </Button>
                        )}
                    </VStack>
                </Box>
            </Activity>
        </Stack>
    );
}
