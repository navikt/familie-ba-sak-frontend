import { BodyLong, HGrid, HStack, Label } from '@navikt/ds-react';
import { Fragment, type ReactNode } from 'react';

import styles from './KompaktRegisteropplysning.module.css';

interface Props {
    etikett: string;
    datoetikett: string;
    ikon: ReactNode;
    rader: { nøkkel: string; verdi: string; dato: string }[];
    visFlereKnapp: ReactNode;
}

/** Registeropplysningen i personkortet: etikett over verdien, ikonet foran første verdi, uten tabellstil. */
export function KompaktRegisteropplysning({ etikett, datoetikett, ikon, rader, visFlereKnapp }: Props) {
    return (
        <div className={styles.opplysning}>
            <HGrid columns="1fr 1fr" gap="space-4 space-12">
                <Label as="p">{etikett}</Label>
                <Label as="p">{datoetikett}</Label>
                {rader.map((rad, index) => (
                    <Fragment key={rad.nøkkel}>
                        <HStack gap="space-8" align="start" wrap={false}>
                            {/* Ikonet står midt på verdiens første linje (28px) */}
                            <HStack
                                as="span"
                                align="center"
                                flexShrink="0"
                                width="1.5rem"
                                height="var(--ax-font-line-height-xlarge)"
                            >
                                {index === 0 && ikon}
                            </HStack>
                            <BodyLong className={styles.verdi}>{rad.verdi}</BodyLong>
                        </HStack>
                        <BodyLong>{rad.dato}</BodyLong>
                    </Fragment>
                ))}
            </HGrid>
            {visFlereKnapp}
        </div>
    );
}
