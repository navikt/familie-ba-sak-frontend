import {
    finnVilkårSomMåKontrolleres,
    skalKontrollereRelasjonTilSøker,
} from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/kontrollpunkter';
import { mapFraRestPersonResultatTilPersonResultat } from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/utils';
import { lagPersonHash, lagVilkårHash } from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/vilkårsanker';
import {
    finnVilkårForPerson,
    utledVilkårstatus,
    Vilkårstatus,
    vilkårstatusVisningsnavn,
} from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/vilkårstatus';
import { BehandlingSteg, type IBehandling } from '@typer/behandling';
import { PersonType, personTypeMap } from '@typer/person';
import type { IPersonResultat } from '@typer/vilkår';
import { formaterPersontypeOgAlder } from '@utils/formatter';

export interface Menypunkt {
    nøkkel: string;
    tittel: string;
    undertittel: string;
    anker: string;
    erOppgave: boolean;
}

interface Gruppe {
    nøkkel: string;
    etikett: string;
    erSkjermet: boolean;
    menypunkter: Menypunkt[];
}

function lagGruppe(
    personResultat: IPersonResultat,
    index: number,
    barnenummer: number,
    behandling: IBehandling
): Gruppe {
    const { person } = personResultat;
    const personHash = lagPersonHash(index, person.fødselsdato);
    const erSøker = person.type === PersonType.SØKER;
    const etikett = erSøker ? personTypeMap[person.type] : `${personTypeMap[person.type]} ${barnenummer}`;
    const personbeskrivelse = formaterPersontypeOgAlder(person);
    const erPåVilkårsvurdering = behandling.steg === BehandlingSteg.VILKÅRSVURDERING;

    if (person.skjermesForBruker) {
        return { nøkkel: personHash, etikett, erSkjermet: true, menypunkter: [] };
    }

    const menypunkter: Menypunkt[] = [];

    if (skalKontrollereRelasjonTilSøker(person, behandling)) {
        menypunkter.push({
            nøkkel: `${personHash}_relasjon`,
            tittel: 'Har ikke relasjon til søker i PDL',
            undertittel: personbeskrivelse,
            anker: personHash,
            erOppgave: true,
        });
    }

    finnVilkårForPerson(personResultat).forEach(({ vilkårFraConfig, vilkårResultater }) => {
        const status = utledVilkårstatus(vilkårResultater);
        const anker = lagVilkårHash(personHash, vilkårFraConfig.key);
        const undertittel = `${personbeskrivelse} • ${vilkårstatusVisningsnavn[status]}`;

        menypunkter.push({
            nøkkel: anker,
            tittel: vilkårFraConfig.tittel,
            undertittel,
            anker,
            erOppgave: status === Vilkårstatus.IKKE_VURDERT,
        });

        // Det automatiske løpet ber saksbehandler kontrollere enkelte preutfylte vilkår, f.eks. «Avklar barnets bosted»
        if (erPåVilkårsvurdering) {
            finnVilkårSomMåKontrolleres(vilkårResultater, behandling.behandlingId).forEach(vr => {
                menypunkter.push({
                    nøkkel: `${anker}_${vr.id}`,
                    tittel: vr.begrunnelseForManuellKontroll,
                    undertittel,
                    anker,
                    erOppgave: true,
                });
            });
        }
    });

    return { nøkkel: personHash, etikett, erSkjermet: false, menypunkter };
}

/** Én gruppe per person, med vilkårene og det saksbehandler skal kontrollere. Barna nummereres i rekkefølge. */
export function lagOppgavegrupper(behandling: IBehandling): Gruppe[] {
    const vilkårsvurdering = mapFraRestPersonResultatTilPersonResultat(
        behandling.personResultater,
        behandling.personer
    );
    let barnenummer = 0;
    return vilkårsvurdering.map((personResultat, index) => {
        if (personResultat.person.type === PersonType.BARN) {
            barnenummer += 1;
        }
        return lagGruppe(personResultat, index, barnenummer, behandling);
    });
}
