import { useBehandling } from '@hooks/useBehandling';
import { useErLesevisning } from '@hooks/useErLesevisning';
import { PlusCircleIcon } from '@navikt/aksel-icons';
import { BodyShort, Button, ErrorMessage, HStack, VStack } from '@navikt/ds-react';
import { KopierVilkårFraSøkerTilBarna } from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/Skjema/KopierVilkårFraSøkerTilBarna';
import { PersonType } from '@typer/person';
import { useLocation } from 'react-router';
import { useVilkårsvurderingContext } from '../VilkårsvurderingContext';
import { finnValgtPersonIndex, lagPersonHash } from '../vilkårsanker';
import { PersonensVilkår } from './PersonensVilkår';
import { Personkort } from './Personkort';
import { utledPersonhandlinger } from './personhandlinger';
import { SkjermetPerson } from './SkjermetPerson';
import { useLeggTilUtvidetVilkår } from './useLeggTilUtvidetVilkår';
import { VilkårSomMåKontrolleresVarsel } from './VilkårSomMåKontrolleresVarsel';
import styles from './VilkårsvurderingSkjemaNyttOppsett.module.css';

/**
 * Konsept 2 og 3: viser bare personen som er valgt i venstremenyen (ankeret i URL-en), med personkort og vilkårskort.
 */
export function VilkårsvurderingSkjemaNyttOppsett() {
    const behandling = useBehandling();
    const erLesevisning = useErLesevisning();
    const { vilkårsvurdering } = useVilkårsvurderingContext();
    const { hash } = useLocation();

    const {
        leggTilUtvidetVilkår,
        isPending: leggTilUtvidetVilkårIsPending,
        error: leggTilUtvidetVilkårError,
    } = useLeggTilUtvidetVilkår();

    const valgtIndex = finnValgtPersonIndex(hash, vilkårsvurdering);
    const personResultat = vilkårsvurdering[valgtIndex];

    const { person } = personResultat;
    const personHash = lagPersonHash(valgtIndex, person.fødselsdato);
    const { skalKunneLeggeTilUtvidetBarnetrygdVilkår, skalViseKopierVilkårFraSøkerTilBarna } = utledPersonhandlinger(
        personResultat,
        behandling,
        erLesevisning
    );

    return (
        <>
            <VilkårSomMåKontrolleresVarsel />
            {/* Ny nøkkel når en annen person velges, så kortene starter åpne igjen */}
            <div key={person.personIdent} id={personHash}>
                {person.skjermesForBruker ? (
                    <SkjermetPerson navn={person.navn} />
                ) : (
                    <VStack gap="space-32">
                        <Personkort person={person} />
                        <HStack justify="space-between" align="center" className={styles.seksjonshode}>
                            <BodyShort size="large" as="h2" textColor="subtle" className={styles.seksjonsoverskrift}>
                                Vilkår
                            </BodyShort>
                            {skalKunneLeggeTilUtvidetBarnetrygdVilkår && (
                                <Button
                                    variant={'tertiary'}
                                    size={'small'}
                                    onClick={() => leggTilUtvidetVilkår(personResultat.personIdent)}
                                    loading={leggTilUtvidetVilkårIsPending}
                                    icon={<PlusCircleIcon title="Legg til vilkår utvidet barnetrygd" />}
                                >
                                    Legg til vilkår utvidet barnetrygd
                                </Button>
                            )}
                        </HStack>
                        {person.type === PersonType.SØKER && leggTilUtvidetVilkårError && (
                            <ErrorMessage>{leggTilUtvidetVilkårError.message}</ErrorMessage>
                        )}
                        <div>
                            <PersonensVilkår personResultat={personResultat} personHash={personHash} />
                        </div>
                        {skalViseKopierVilkårFraSøkerTilBarna && <KopierVilkårFraSøkerTilBarna />}
                    </VStack>
                )}
            </div>
        </>
    );
}
