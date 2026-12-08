import { BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagPersonResultat } from '@testutils/testdata/personResultatTestdata';
import { lagGrunnlagPerson } from '@testutils/testdata/personTestdata';
import { lagVilkårResultat } from '@testutils/testdata/vilkårResultatTestdata';
import { BehandlingSteg } from '@typer/behandling';
import { PersonType } from '@typer/person';
import { Resultat, VilkårType } from '@typer/vilkår';
import { describe, expect, test } from 'vitest';

import { lagOppgavegrupper } from './oppgavegrupper';

const søker = lagGrunnlagPerson({ personIdent: '12345678903', type: PersonType.SØKER });
const barn = lagGrunnlagPerson({ personIdent: '20202020202', fødselsdato: '2020-01-01', type: PersonType.BARN });

/** Barnet har tre preutfylte perioder for «Bor fast hos søker»; bare den første skal kontrolleres. */
function lagBehandlingMedPreutfylteVilkår(steg: BehandlingSteg) {
    const preutfylt = { resultat: Resultat.OPPFYLT, vilkårType: VilkårType.BOR_MED_SØKER };
    return lagBehandling({
        steg,
        personer: [søker, barn],
        personResultater: [
            lagPersonResultat({ personIdent: søker.personIdent }),
            lagPersonResultat({
                personIdent: barn.personIdent,
                vilkårResultater: [
                    lagVilkårResultat({
                        ...preutfylt,
                        id: 1,
                        erOpprinneligPreutfyltIBehandling: BEHANDLING_ID,
                        begrunnelseForManuellKontroll: 'Avklar barnets bosted',
                    }),
                    lagVilkårResultat({
                        ...preutfylt,
                        id: 2,
                        erOpprinneligPreutfyltIBehandling: BEHANDLING_ID + 1,
                        begrunnelseForManuellKontroll: 'Fra en annen behandling',
                    }),
                    lagVilkårResultat({ ...preutfylt, id: 3, erOpprinneligPreutfyltIBehandling: BEHANDLING_ID }),
                ],
            }),
        ],
    });
}

function finnTitlerForBorMedSøker(steg: BehandlingSteg) {
    const [, barnegruppe] = lagOppgavegrupper(lagBehandlingMedPreutfylteVilkår(steg));
    return barnegruppe.menypunkter
        .filter(menypunkt => menypunkt.anker.endsWith(VilkårType.BOR_MED_SØKER))
        .map(menypunkt => menypunkt.tittel);
}

describe('lagOppgavegrupper', () => {
    test('skal gi en oppgave for perioder preutfylt i behandlingen med begrunnelse for manuell kontroll', () => {
        const titler = finnTitlerForBorMedSøker(BehandlingSteg.VILKÅRSVURDERING);

        expect(titler).toEqual(['Bor fast hos søker', 'Avklar barnets bosted']);
    });

    test('skal ikke vise kontrolloppgaver når behandlingen har gått videre fra vilkårsvurderingen', () => {
        const titler = finnTitlerForBorMedSøker(BehandlingSteg.BEHANDLINGSRESULTAT);

        expect(titler).toEqual(['Bor fast hos søker']);
    });

    test('skal vise en skjermet person uten vilkår', () => {
        const skjermetBarn = { ...barn, skjermesForBruker: true };

        const [, barnegruppe] = lagOppgavegrupper(
            lagBehandling({
                personer: [søker, skjermetBarn],
                personResultater: [
                    lagPersonResultat({ personIdent: søker.personIdent }),
                    lagPersonResultat({ personIdent: skjermetBarn.personIdent }),
                ],
            })
        );

        expect(barnegruppe).toMatchObject({ etikett: 'Barn 1', erSkjermet: true, menypunkter: [] });
    });
});
