import { PersonType } from '@typer/person';
import {
    type IPersonResultat,
    type IRestVilkårResultat,
    type IVilkårConfig,
    Resultat,
    resultatVisningsnavn,
    vilkårConfig,
} from '@typer/vilkår';

/** Samlet resultat for alle periodene til et vilkår (eller alle vilkårene til en person). */
export enum Vilkårstatus {
    IKKE_VURDERT = 'IKKE_VURDERT',
    OPPFYLT = 'OPPFYLT',
    DELVIS_OPPFYLT = 'DELVIS_OPPFYLT',
    IKKE_OPPFYLT = 'IKKE_OPPFYLT',
}

export const vilkårstatusVisningsnavn: Record<Vilkårstatus, string> = {
    [Vilkårstatus.IKKE_VURDERT]: resultatVisningsnavn.IKKE_VURDERT,
    [Vilkårstatus.OPPFYLT]: resultatVisningsnavn.OPPFYLT,
    [Vilkårstatus.DELVIS_OPPFYLT]: 'Delvis oppfylt',
    [Vilkårstatus.IKKE_OPPFYLT]: resultatVisningsnavn.IKKE_OPPFYLT,
};

interface VilkårForPerson {
    vilkårFraConfig: IVilkårConfig;
    vilkårResultater: IRestVilkårResultat[];
}

export function finnVilkårForPerson(personResultat: IPersonResultat): VilkårForPerson[] {
    return Object.values(vilkårConfig)
        .filter(vc => vc.parterDetteGjelderFor.includes(personResultat.person.type))
        .map(vc => ({
            vilkårFraConfig: vc,
            vilkårResultater: personResultat.vilkårResultater.filter(vr => vr.vilkårType === vc.key),
        }))
        .filter(
            // For barn viser vi alltid alle vilkår, så saksbehandler kan legge til en tom periode
            ({ vilkårResultater }) => vilkårResultater.length > 0 || personResultat.person.type !== PersonType.SØKER
        );
}

/**
 * Ikke vurdert så lenge minst én periode ikke er vurdert. Ellers: kun oppfylt → oppfylt, kun ikke oppfylt → ikke oppfylt,
 * og en blanding av oppfylte og ikke oppfylte perioder → delvis oppfylt.
 */
export function utledVilkårstatus(vilkårResultater: IRestVilkårResultat[]): Vilkårstatus {
    if (vilkårResultater.length === 0 || vilkårResultater.some(vr => vr.resultat === Resultat.IKKE_VURDERT)) {
        return Vilkårstatus.IKKE_VURDERT;
    }
    const harOppfylt = vilkårResultater.some(vr => vr.resultat === Resultat.OPPFYLT);
    const harIkkeOppfylt = vilkårResultater.some(vr => vr.resultat === Resultat.IKKE_OPPFYLT);
    if (harOppfylt && harIkkeOppfylt) {
        return Vilkårstatus.DELVIS_OPPFYLT;
    }
    return harIkkeOppfylt ? Vilkårstatus.IKKE_OPPFYLT : Vilkårstatus.OPPFYLT;
}

/**
 * Samlet status for flere vilkår, f.eks. alle vilkårene til en person. Ikke vurdert til alle er vurdert; deretter vinner
 * den mest alvorlige statusen, og samlet er det bare oppfylt når alle vilkårene er det.
 */
export function samleVilkårstatuser(vilkårstatuser: Vilkårstatus[]): Vilkårstatus {
    if (vilkårstatuser.length === 0 || vilkårstatuser.some(status => status === Vilkårstatus.IKKE_VURDERT)) {
        return Vilkårstatus.IKKE_VURDERT;
    }
    if (vilkårstatuser.some(status => status === Vilkårstatus.IKKE_OPPFYLT)) {
        return Vilkårstatus.IKKE_OPPFYLT;
    }
    if (vilkårstatuser.some(status => status === Vilkårstatus.DELVIS_OPPFYLT)) {
        return Vilkårstatus.DELVIS_OPPFYLT;
    }
    return Vilkårstatus.OPPFYLT;
}

/** Alle periodene i vilkåret er vurdert automatisk. */
export function erAlleAutomatiskVurdert(vilkårResultater: IRestVilkårResultat[]) {
    return vilkårResultater.length > 0 && vilkårResultater.every(vr => vr.erAutomatiskVurdert);
}
