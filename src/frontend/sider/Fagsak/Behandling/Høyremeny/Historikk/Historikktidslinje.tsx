import type { Historikkinnslag } from '@hooks/useHentHistorikkinnslag';
import { Process } from '@navikt/ds-react';

import Styles from './Historikktidslinje.module.css';
import { lagRolle } from './rolle';

/** Historikken i konsept 2 og 3, som en tidslinje. */
export function Historikktidslinje({ historikkinnslag }: { historikkinnslag: Historikkinnslag[] }) {
    return (
        <Process className={Styles.prosess}>
            {historikkinnslag.map(innslag => (
                <Process.Event key={innslag.id} title={innslag.tittel} timestamp={innslag.dato}>
                    {innslag.beskrivelse && <div>{innslag.beskrivelse}</div>}
                    <div>{`${innslag.utførtAv} ${lagRolle(innslag.rolle)}`}</div>
                </Process.Event>
            ))}
        </Process>
    );
}
