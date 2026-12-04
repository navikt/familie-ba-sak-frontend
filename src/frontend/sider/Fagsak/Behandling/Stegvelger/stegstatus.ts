import {
    BehandlingResultat,
    BehandlingStatus,
    BehandlingSteg,
    erBehandlingAvslått,
    erBehandlingHenlagt,
    hentStegnummer,
    type IBehandling,
} from '@typer/behandling';

import { erSidenAktiv, type Side, SideId } from '../Sider/sider';
import { mapFraRestPersonResultatTilPersonResultat } from '../Sider/Vilkårsvurdering/utils';
import {
    finnVilkårForPerson,
    utledPersonstatus,
    utledVilkårstatus,
    Vilkårstatus,
} from '../Sider/Vilkårsvurdering/vilkårstatus';

/** Statusene i Figma-komponenten «XProsessteg». */
export enum Stegstatus {
    INNVILGET = 'INNVILGET',
    AKSJONSPUNKT = 'AKSJONSPUNKT',
    AVSLAG = 'AVSLAG',
    IKKE_FULLFØRT = 'IKKE_FULLFØRT',
    DELVIS_INNVILGET = 'DELVIS_INNVILGET',
    LÅST_INNVILGET = 'LÅST_INNVILGET',
    LÅST_AVSLAG = 'LÅST_AVSLAG',
}

const delvisInnvilgetResultater = [
    BehandlingResultat.DELVIS_INNVILGET,
    BehandlingResultat.DELVIS_INNVILGET_OG_OPPHØRT,
    BehandlingResultat.DELVIS_INNVILGET_OG_ENDRET,
    BehandlingResultat.DELVIS_INNVILGET_ENDRET_OG_OPPHØRT,
];

/** Stegene som viser utfallet av behandlingen får farge etter behandlingsresultatet. */
const stegMedUtfall = [SideId.BEHANDLINGRESULTAT, SideId.VEDTAK];

/** Samlet status for alle vilkårene i behandlingen, etter samme regel som for en person i personmenyen. */
function utledSamletVilkårstatus(behandling: IBehandling): Vilkårstatus | undefined {
    const vilkårstatuser = mapFraRestPersonResultatTilPersonResultat(behandling.personResultater, behandling.personer)
        .flatMap(finnVilkårForPerson)
        .map(vilkår => utledVilkårstatus(vilkår.vilkårResultater));
    return vilkårstatuser.length > 0 ? utledPersonstatus(vilkårstatuser) : undefined;
}

export function utledStegstatus(side: Side, behandling: IBehandling, gjeldendeSide: Side | undefined): Stegstatus {
    if (!erSidenAktiv(side, behandling)) {
        return Stegstatus.IKKE_FULLFØRT;
    }
    const erGjeldendeSide = side.id === gjeldendeSide?.id;
    const visUtfallAvBehandlingen = stegMedUtfall.includes(side.id);
    // Vilkårsvurderingen får farge etter vilkårene (Figma-arket «Stegindikator»), også mens behandlingen står på steget.
    const vilkårstatus = side.id === SideId.VILKÅRSVURDERING ? utledSamletVilkårstatus(behandling) : undefined;
    const erAvslag =
        vilkårstatus === Vilkårstatus.IKKE_OPPFYLT ||
        (visUtfallAvBehandlingen && erBehandlingAvslått(behandling.resultat));
    const erDelvisInnvilget =
        vilkårstatus === Vilkårstatus.DELVIS_OPPFYLT ||
        (visUtfallAvBehandlingen && delvisInnvilgetResultater.includes(behandling.resultat));

    // Hengelås først når behandlingen er avsluttet. Underveis vises stegene som utført, også i lesevisning.
    if (behandling.status === BehandlingStatus.AVSLUTTET) {
        // Steget en henlagt behandling stod på ble aldri fullført
        if (erGjeldendeSide && erBehandlingHenlagt(behandling.resultat)) {
            return Stegstatus.IKKE_FULLFØRT;
        }
        return erAvslag ? Stegstatus.LÅST_AVSLAG : Stegstatus.LÅST_INNVILGET;
    }

    const harAksjonspunkter = (side.undersider?.(behandling) ?? []).some(
        underside => underside.antallAksjonspunkter() > 0
    );
    // Steget behandlingen står på er det noen må gjøre noe med, også når den som ser på ikke kan endre.
    // Etter at beslutter har godkjent er det bare systemet som jobber (iverksetting, journalføring, distribusjon).
    const venterPåSaksbehandlerEllerBeslutter =
        hentStegnummer(behandling.steg) <= hentStegnummer(BehandlingSteg.BESLUTTE_VEDTAK);
    const kreverHandling =
        vilkårstatus === undefined
            ? harAksjonspunkter || (erGjeldendeSide && venterPåSaksbehandlerEllerBeslutter)
            : vilkårstatus === Vilkårstatus.IKKE_VURDERT;
    if (kreverHandling) {
        return Stegstatus.AKSJONSPUNKT;
    }
    if (erAvslag) {
        return Stegstatus.AVSLAG;
    }
    if (erDelvisInnvilget) {
        return Stegstatus.DELVIS_INNVILGET;
    }
    return Stegstatus.INNVILGET;
}
