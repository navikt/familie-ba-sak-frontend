import { useOppsett } from '@hooks/useOppsett';
import { VStack } from '@navikt/ds-react';
import { Resultat } from '@typer/vilkår';
import classNames from 'classnames';
import type { PropsWithChildren } from 'react';

import styles from './SkjemaRamme.module.css';
import nyttOppsettStyles from './SkjemaRammeNyttOppsett.module.css';

interface Props extends PropsWithChildren {
    lesevisning: boolean;
    resultat: Resultat;
}

export function SkjemaRamme({ lesevisning, resultat, children }: Props) {
    const { erNyttOppsett } = useOppsett();

    if (erNyttOppsett) {
        // Konsept 2 og 3: skjemaet ligger flatt i vilkårskortet, uten innrykk og uten farget kantlinje
        return (
            <VStack gap={'space-32'} maxWidth="28.75rem" className={nyttOppsettStyles.flat}>
                {children}
            </VStack>
        );
    }

    return (
        <VStack
            gap={'space-16'}
            className={classNames(styles.ramme, {
                [styles.lesevisning]: lesevisning,
                [styles.ikkeVurdert]: !lesevisning && resultat === Resultat.IKKE_VURDERT,
            })}
        >
            {children}
        </VStack>
    );
}
