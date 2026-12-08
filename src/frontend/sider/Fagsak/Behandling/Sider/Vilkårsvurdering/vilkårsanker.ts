import type { IPersonResultat } from '@typer/vilkår';
import { ankerFraHash } from '@utils/anker';

import { annenVurderingFeilmeldingId } from './GeneriskAnnenVurdering/AnnenVurderingTabell';
import { vilkårFeilmeldingId } from './GeneriskVilkår/VilkårTabell';

// Ankrene i vilkårsvurderingen: personene, vilkårene deres og feilmeldingene i feiloppsummeringen.

export function lagPersonHash(index: number, fødselsdato: string) {
    return `${index}_${fødselsdato}`;
}

export function lagVilkårHash(personHash: string, vilkårKey: string) {
    return `${personHash}_${vilkårKey}`;
}

/**
 * Finner hvilken person som skal vises i vilkårsvurderingen ut fra ankeret i URL-en.
 * Ankeret kan peke på personen, et av personens vilkår eller en feilmelding i feiloppsummeringen.
 * Faller tilbake til første person.
 */
export function finnValgtPersonIndex(hash: string, vilkårsvurdering: IPersonResultat[]): number {
    const anker = ankerFraHash(hash);
    if (!anker) {
        return 0;
    }
    const index = vilkårsvurdering.findIndex((personResultat, index) => {
        const personHash = lagPersonHash(index, personResultat.person.fødselsdato);
        return (
            anker === personHash ||
            anker.startsWith(`${personHash}_`) ||
            personResultat.vilkårResultater.some(vr => vilkårFeilmeldingId(vr) === anker) ||
            personResultat.andreVurderinger.some(av => annenVurderingFeilmeldingId(av) === anker)
        );
    });
    return Math.max(index, 0);
}
