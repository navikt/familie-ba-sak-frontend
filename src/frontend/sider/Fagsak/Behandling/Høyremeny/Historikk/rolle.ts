import type { Historikkinnslag } from '@hooks/useHentHistorikkinnslag';
import { BehandlerRolle, behandlerRoller } from '@typer/behandling';

/** Rollen til den som utførte handlingen, i parentes. Tom for systemet. */
export function lagRolle(rolle: Historikkinnslag['rolle']) {
    return rolle.toString() !== BehandlerRolle[BehandlerRolle.SYSTEM] && behandlerRoller[rolle]
        ? `(${behandlerRoller[rolle].navn})`
        : '';
}
