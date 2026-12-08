import {
    CaretDownFillIcon,
    CaretRightFillIcon,
    CogRotationIcon,
    PersonIcon,
    ShieldLockFillIcon,
} from '@navikt/aksel-icons';
import { BodyShort, Box, CopyButton, Detail, HStack, VStack } from '@navikt/ds-react';
import {
    finnValgtPersonIndex,
    lagPersonHash,
    lagVilkårHash,
} from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/vilkårsanker';
import {
    erAlleAutomatiskVurdert,
    finnVilkårForPerson,
    samleVilkårstatuser,
    utledVilkårstatus,
    Vilkårstatus,
} from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/vilkårstatus';
import type { IPersonResultat, IRestVilkårResultat, IVilkårConfig } from '@typer/vilkår';
import { formaterIdent, formaterPersontypeOgAlder } from '@utils/formatter';
import classNames from 'classnames';
import { useState } from 'react';
import { useLocation } from 'react-router';
import { Vilkårsankerlenke } from '../Venstremeny/Vilkårsankerlenke';
import Styles from './Personmeny.module.css';
import { useVilkårsvurderingFraBehandling } from './useVilkårsvurderingFraBehandling';
import { Vilkårstatusikon } from './Vilkårstatusikon';

export function Personmeny() {
    const { hash } = useLocation();

    const [ekspanderingOverstyrt, settEkspanderingOverstyrt] = useState<Record<string, boolean>>({});

    const vilkårsvurdering = useVilkårsvurderingFraBehandling();
    const valgtIndex = finnValgtPersonIndex(hash, vilkårsvurdering);

    return (
        <Box
            as="nav"
            aria-label="Personer i behandlingen"
            width="clamp(15rem, 14.6vw, 17.5rem)"
            // Menyen er 280px bred i Figma; innholdet er 279px, med 1px luft mot skillelinjen
            paddingInline="space-0 space-1"
        >
            <Detail uppercase textColor="subtle" className={Styles.overskrift}>
                Saksbehandling
            </Detail>
            {vilkårsvurdering.map((personResultat, index) => {
                const { person } = personResultat;
                const personHash = lagPersonHash(index, person.fødselsdato);
                const erValgt = index === valgtIndex;

                if (person.skjermesForBruker) {
                    return (
                        <SkjermetPersonnode
                            key={person.personIdent}
                            navn={person.navn}
                            personHash={personHash}
                            erValgt={erValgt}
                        />
                    );
                }

                const erEkspandert = ekspanderingOverstyrt[personHash] ?? erValgt;
                return (
                    <Personnode
                        key={person.personIdent}
                        personResultat={personResultat}
                        personHash={personHash}
                        erValgt={erValgt}
                        erEkspandert={erEkspandert}
                        onToggle={() =>
                            settEkspanderingOverstyrt(forrige => ({ ...forrige, [personHash]: !erEkspandert }))
                        }
                    />
                );
            })}
        </Box>
    );
}

interface SkjermetPersonnodeProps {
    navn: string;
    personHash: string;
    erValgt: boolean;
}

function SkjermetPersonnode({ navn, personHash, erValgt }: SkjermetPersonnodeProps) {
    return (
        <Box className={classNames(Styles.person, { [Styles.valgt]: erValgt })}>
            <HStack gap="space-8" align="center" wrap={false}>
                <ShieldLockFillIcon aria-hidden fontSize="1rem" color="var(--ax-warning-500)" />
                <Vilkårsankerlenke anker={personHash} className={Styles.personlenke} inaktivClassName={Styles.inaktiv}>
                    <BodyShort>{navn}</BodyShort>
                </Vilkårsankerlenke>
            </HStack>
        </Box>
    );
}

interface PersonnodeProps {
    personResultat: IPersonResultat;
    personHash: string;
    erValgt: boolean;
    erEkspandert: boolean;
    onToggle: () => void;
}

function Personnode({ personResultat, personHash, erValgt, erEkspandert, onToggle }: PersonnodeProps) {
    const { person } = personResultat;
    const etikett = formaterPersontypeOgAlder(person);

    const vilkår = finnVilkårForPerson(personResultat).map(v => ({
        ...v,
        status: utledVilkårstatus(v.vilkårResultater),
    }));
    const antallVurdert = vilkår.filter(v => v.status !== Vilkårstatus.IKKE_VURDERT).length;
    const personstatus = samleVilkårstatuser(vilkår.map(v => v.status));

    return (
        <Box className={classNames(Styles.person, { [Styles.valgt]: erValgt })}>
            <HStack gap="space-4" align="center" wrap={false}>
                <button
                    type="button"
                    className={Styles.caret}
                    aria-expanded={erEkspandert}
                    aria-label={`${erEkspandert ? 'Skjul' : 'Vis'} vilkår for ${etikett}`}
                    onClick={onToggle}
                >
                    {erEkspandert ? <CaretDownFillIcon aria-hidden /> : <CaretRightFillIcon aria-hidden />}
                </button>
                <Vilkårsankerlenke anker={personHash} className={Styles.personlenke} inaktivClassName={Styles.inaktiv}>
                    <HStack gap="space-4" align="center" wrap={false}>
                        <Vilkårstatusikon status={personstatus} variant="person" />
                        <BodyShort weight="semibold" truncate>
                            {etikett}
                        </BodyShort>
                    </HStack>
                </Vilkårsankerlenke>
                <Detail className={Styles.teller}>{`${antallVurdert}/${vilkår.length}`}</Detail>
            </HStack>
            {/* Ident og vilkår står rett under personens statusikon: pilknappen (20px) + mellomrom (4px) */}
            <HStack
                gap="space-4"
                align="center"
                wrap={false}
                paddingBlock="space-6 space-2"
                paddingInline="space-24 space-0"
            >
                <BodyShort>{formaterIdent(person.personIdent)}</BodyShort>
                <CopyButton copyText={person.personIdent} size="xsmall" />
            </HStack>
            {erEkspandert && (
                <VStack
                    as="ul"
                    gap="space-4"
                    marginBlock="space-4 space-0"
                    paddingInline="space-24 space-0"
                    className={Styles.liste}
                >
                    {vilkår.map(({ vilkårFraConfig, vilkårResultater, status }) => (
                        <Vilkårnode
                            key={vilkårFraConfig.key}
                            personHash={personHash}
                            vilkårFraConfig={vilkårFraConfig}
                            vilkårResultater={vilkårResultater}
                            status={status}
                        />
                    ))}
                </VStack>
            )}
        </Box>
    );
}

interface VilkårnodeProps {
    personHash: string;
    vilkårFraConfig: IVilkårConfig;
    vilkårResultater: IRestVilkårResultat[];
    status: Vilkårstatus;
}

function Vilkårnode({ personHash, vilkårFraConfig, vilkårResultater, status }: VilkårnodeProps) {
    const erAutomatisk = erAlleAutomatiskVurdert(vilkårResultater);
    const Vurderingsikon = erAutomatisk ? CogRotationIcon : PersonIcon;
    // Ikonet vises også før vilkåret er vurdert, men får først tittel når det er vurdert
    const vurdertAv =
        status === Vilkårstatus.IKKE_VURDERT ? undefined : `Vurdert ${erAutomatisk ? 'automatisk' : 'manuelt'}`;

    return (
        <li>
            <Vilkårsankerlenke
                anker={lagVilkårHash(personHash, vilkårFraConfig.key)}
                className={Styles.underlenke}
                inaktivClassName={Styles.inaktiv}
            >
                <HStack gap="space-4" align="center" wrap={false}>
                    <Vilkårstatusikon status={status} variant="vilkår" />
                    <BodyShort truncate title={vilkårFraConfig.tittel} className={Styles.vilkårnavn}>
                        {vilkårFraConfig.tittel}
                    </BodyShort>
                    <Vurderingsikon
                        title={vurdertAv}
                        aria-hidden={!vurdertAv}
                        fontSize="1.25rem"
                        className={Styles.vurdertAv}
                    />
                </HStack>
            </Vilkårsankerlenke>
        </li>
    );
}
