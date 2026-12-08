import { ChevronDownIcon, ChevronUpIcon, LightBulbFillIcon } from '@navikt/aksel-icons';
import { Heading, HStack } from '@navikt/ds-react';
import classNames from 'classnames';
import { Activity, type PropsWithChildren, useState } from 'react';
import ramme from '../Kortramme.module.css';
import { Vilkårstatus } from '../vilkårstatus';
import styles from './Vilkårskort.module.css';

const statusklasse: Record<Vilkårstatus, string | undefined> = {
    [Vilkårstatus.IKKE_VURDERT]: undefined, // kortets standardfarger
    [Vilkårstatus.OPPFYLT]: styles.oppfylt,
    [Vilkårstatus.DELVIS_OPPFYLT]: styles.delvisOppfylt,
    [Vilkårstatus.IKKE_OPPFYLT]: styles.ikkeOppfylt,
};

interface Props extends PropsWithChildren {
    id: string;
    tittel: string;
    status: Vilkårstatus;
    skalViseLyspære: boolean;
}

/** Konsept 2 og 3: vilkåret som et kort som kan lukkes, farget etter det samlede resultatet for periodene. */
export function Vilkårskort({ id, tittel, status, skalViseLyspære, children }: Props) {
    const [erÅpen, settErÅpen] = useState(true);

    return (
        <section id={id} className={classNames(styles.kort, statusklasse[status])}>
            <Heading size="medium" level="3">
                <button
                    type="button"
                    className={classNames(ramme.hode, styles.hode, { [ramme.lukket]: !erÅpen })}
                    aria-expanded={erÅpen}
                    onClick={() => settErÅpen(forrige => !forrige)}
                >
                    <HStack as="span" gap="space-8" align="center" wrap={false}>
                        {skalViseLyspære && (
                            <LightBulbFillIcon aria-hidden fontSize="1.5rem" color="var(--ax-warning-500)" />
                        )}
                        {tittel}
                    </HStack>
                    {erÅpen ? (
                        <ChevronDownIcon aria-hidden fontSize="2rem" />
                    ) : (
                        <ChevronUpIcon aria-hidden fontSize="2rem" />
                    )}
                </button>
            </Heading>
            <Activity mode={erÅpen ? 'visible' : 'hidden'}>
                <div className={classNames(ramme.innhold, styles.innhold)}>{children}</div>
            </Activity>
        </section>
    );
}
