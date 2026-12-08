import { lagPersonResultat } from '@testutils/testdata/personResultatTestdata';
import { lagGrunnlagPerson } from '@testutils/testdata/personTestdata';
import { lagVilkårResultat } from '@testutils/testdata/vilkårResultatTestdata';
import { PersonType } from '@typer/person';
import { VilkårType } from '@typer/vilkår';
import { describe, expect, test } from 'vitest';

import { mapFraRestPersonResultatTilPersonResultat } from './utils';
import { finnValgtPersonIndex } from './vilkårsanker';

describe('finnValgtPersonIndex', () => {
    const søker = lagGrunnlagPerson({ personIdent: '12345678903', type: PersonType.SØKER });
    const barn = lagGrunnlagPerson({ personIdent: '20202020202', fødselsdato: '2020-01-01', type: PersonType.BARN });
    const vilkårsvurdering = mapFraRestPersonResultatTilPersonResultat(
        [
            lagPersonResultat({ personIdent: søker.personIdent }),
            lagPersonResultat({
                personIdent: barn.personIdent,
                vilkårResultater: [lagVilkårResultat({ id: 7, vilkårType: VilkårType.BOR_MED_SØKER })],
            }),
        ],
        [søker, barn]
    );

    test('skal velge personen som eier vilkåret i ankeret', () => {
        const index = finnValgtPersonIndex('#1_2020-01-01_BOR_MED_SØKER', vilkårsvurdering);

        expect(index).toBe(1);
    });

    test('skal velge personen som eier vilkåret en lenke i feiloppsummeringen peker på', () => {
        const index = finnValgtPersonIndex('#vilkår_BOR_MED_SØKER_7', vilkårsvurdering);

        expect(index).toBe(1);
    });

    test('skal velge første person når ankeret ikke tilhører noen person', () => {
        const index = finnValgtPersonIndex('#ukjent', vilkårsvurdering);

        expect(index).toBe(0);
    });
});
