import { annenVurderingConfig, type IPersonResultat } from '@typer/vilkår';

import { GeneriskAnnenVurdering } from '../GeneriskAnnenVurdering/GeneriskAnnenVurdering';
import { GeneriskVilkår } from '../GeneriskVilkår/GeneriskVilkår';
import { lagVilkårHash } from '../vilkårsanker';
import { finnVilkårForPerson } from '../vilkårstatus';

/** Vilkårene og de andre vurderingene til en person. */
export function PersonensVilkår({
    personResultat,
    personHash,
}: {
    personResultat: IPersonResultat;
    personHash: string;
}) {
    const { person, andreVurderinger } = personResultat;
    return (
        <>
            {finnVilkårForPerson(personResultat).map(({ vilkårFraConfig, vilkårResultater }) => (
                <GeneriskVilkår
                    key={vilkårFraConfig.key}
                    generiskVilkårKey={lagVilkårHash(personHash, vilkårFraConfig.key)}
                    person={person}
                    vilkårResultater={vilkårResultater}
                    vilkårFraConfig={vilkårFraConfig}
                />
            ))}
            {andreVurderinger.length > 0 &&
                Object.values(annenVurderingConfig)
                    .filter(config => config.parterDetteGjelderFor.includes(person.type))
                    .map(config => (
                        <GeneriskAnnenVurdering
                            key={config.key}
                            person={person}
                            andreVurderinger={andreVurderinger}
                            annenVurderingConfig={config}
                        />
                    ))}
        </>
    );
}
