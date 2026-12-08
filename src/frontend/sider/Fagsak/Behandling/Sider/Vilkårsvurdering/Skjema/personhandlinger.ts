import {
    erRiktigBehandlingForKopieringAvVilkårFraSøkerTilBarna,
    type IBehandling,
    kanLeggeTilUtvidetVilkår,
} from '@typer/behandling';
import { PersonType } from '@typer/person';
import { type IPersonResultat, VilkårType } from '@typer/vilkår';

/** Handlingene saksbehandler kan gjøre på søker i vilkårsvurderingen. */
export function utledPersonhandlinger(
    personResultat: IPersonResultat,
    behandling: IBehandling,
    erLesevisning: boolean
) {
    const kanEndreSøker = !erLesevisning && personResultat.person.type === PersonType.SØKER;
    const harUtvidet = personResultat.vilkårResultater.some(
        vilkårResultat => vilkårResultat.vilkårType === VilkårType.UTVIDET_BARNETRYGD
    );

    return {
        skalKunneLeggeTilUtvidetBarnetrygdVilkår: kanEndreSøker && !harUtvidet && kanLeggeTilUtvidetVilkår(behandling),
        skalViseKopierVilkårFraSøkerTilBarna:
            kanEndreSøker && erRiktigBehandlingForKopieringAvVilkårFraSøkerTilBarna(behandling),
    };
}
