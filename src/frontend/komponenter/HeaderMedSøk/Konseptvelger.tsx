import { Konsept, settKonsept, useKonseptContext } from '@context/KonseptContext';
import { Theme, ToggleGroup } from '@navikt/ds-react';
import { erProd } from '@utils/miljø';

import Styles from './Konseptvelger.module.css';

const konseptVisningsnavn: Record<Konsept, string> = {
    [Konsept.DAGENS]: 'Dagens',
    [Konsept.KONSEPT_2]: 'Konsept 2',
    [Konsept.KONSEPT_3]: 'Konsept 3',
};

/** Bryter for å sammenligne UI-konseptene. Vises ikke i prod. */
export function Konseptvelger() {
    const konsept = useKonseptContext();

    if (erProd()) {
        return null;
    }

    return (
        <Theme theme="dark" className={Styles.konseptvelger}>
            <ToggleGroup
                size="small"
                data-color="neutral"
                value={konsept}
                onChange={verdi => settKonsept(verdi as Konsept)}
                aria-label="Velg UI-konsept"
            >
                {Object.values(Konsept).map(k => (
                    <ToggleGroup.Item key={k} value={k} label={konseptVisningsnavn[k]} />
                ))}
            </ToggleGroup>
        </Theme>
    );
}
