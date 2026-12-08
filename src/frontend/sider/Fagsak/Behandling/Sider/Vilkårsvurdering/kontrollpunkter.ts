import { type BehandlingId, BehandlingSteg, type IBehandling } from '@typer/behandling';
import type { IGrunnlagPerson } from '@typer/person';
import type { IRestVilkårResultat } from '@typer/vilkår';

type VilkårResultatSomMåKontrolleres = IRestVilkårResultat & { begrunnelseForManuellKontroll: string };

/**
 * Mens behandlingen står på vilkårsvurderingssteget: barnet er lagt til manuelt i en automatisk registrert søknad,
 * så relasjonen til søker må kontrolleres.
 */
export function skalKontrollereRelasjonTilSøker(person: IGrunnlagPerson, behandling: IBehandling) {
    return (
        behandling.steg === BehandlingSteg.VILKÅRSVURDERING &&
        !!behandling.søknadsgrunnlag?.erAutomatiskRegistrert &&
        !!person.erManueltLagtTilISøknad
    );
}

/** Periodene som ble preutfylt i denne behandlingen med en begrunnelse saksbehandler skal kontrollere. */
export function finnVilkårSomMåKontrolleres(
    vilkårResultater: IRestVilkårResultat[],
    behandlingId: BehandlingId
): VilkårResultatSomMåKontrolleres[] {
    return vilkårResultater.filter(
        (vilkårResultat): vilkårResultat is VilkårResultatSomMåKontrolleres =>
            vilkårResultat.erOpprinneligPreutfyltIBehandling === behandlingId &&
            vilkårResultat.begrunnelseForManuellKontroll !== null
    );
}
