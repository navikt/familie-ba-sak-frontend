import { SettPåVentÅrsak } from '../../../../typer/behandling';

export const hentVelgbareÅrsaker = () =>
    Object.keys(SettPåVentÅrsak)
        .filter(key => Number.isNaN(Number(key)))
        .filter(årsak => årsak !== SettPåVentÅrsak.AVVENTER_SAMTYKKE_ULOVFESTET_MOTREGNING) as SettPåVentÅrsak[];
