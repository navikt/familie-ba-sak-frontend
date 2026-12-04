import { lagPersonResultat } from '@testutils/testdata/personResultatTestdata';
import { lagGrunnlagPerson } from '@testutils/testdata/personTestdata';
import { PersonType } from '@typer/person';
import { describe, expect, test } from 'vitest';
import { mapFraRestPersonResultatTilPersonResultat } from './utils';

describe('mapFraRestPersonResultatTilPersonResultat', () => {
    const søker = lagGrunnlagPerson({
        personIdent: '12345678903',
        type: PersonType.SØKER,
    });

    test('skal sortere søker først og deretter yngste barn først', () => {
        const eldsteBarn = lagGrunnlagPerson({
            personIdent: '10101010101',
            fødselsdato: '2018-01-01',
            type: PersonType.BARN,
        });

        const yngsteBarn = lagGrunnlagPerson({
            personIdent: '20202020202',
            fødselsdato: '2020-01-01',
            type: PersonType.BARN,
        });

        const personResultater = mapFraRestPersonResultatTilPersonResultat(
            [
                lagPersonResultat({ personIdent: eldsteBarn.personIdent }),
                lagPersonResultat({ personIdent: søker.personIdent }),
                lagPersonResultat({ personIdent: yngsteBarn.personIdent }),
            ],
            [søker, eldsteBarn, yngsteBarn]
        );

        expect(personResultater.map(personResultat => personResultat.personIdent)).toEqual([
            søker.personIdent,
            yngsteBarn.personIdent,
            eldsteBarn.personIdent,
        ]);
    });

    test('skal sortere barn med lik fødselsdato på ident uavhengig av rekkefølgen fra backend', () => {
        const barn1 = lagGrunnlagPerson({
            personIdent: '10101010101',
            fødselsdato: '2020-01-01',
            type: PersonType.BARN,
        });

        const barn2 = lagGrunnlagPerson({
            personIdent: '20202020202',
            fødselsdato: '2020-01-01',
            type: PersonType.BARN,
        });

        const personResultater = mapFraRestPersonResultatTilPersonResultat(
            [
                lagPersonResultat({ personIdent: barn2.personIdent }),
                lagPersonResultat({ personIdent: søker.personIdent }),
                lagPersonResultat({ personIdent: barn1.personIdent }),
            ],
            [søker, barn1, barn2]
        );

        expect(personResultater.map(personResultat => personResultat.personIdent)).toEqual([
            søker.personIdent,
            barn1.personIdent,
            barn2.personIdent,
        ]);
    });
});
