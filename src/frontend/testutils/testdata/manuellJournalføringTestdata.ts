import { AvsenderMottakerIdType, Journalposttype, Journalstatus } from '@navikt/familie-typer';
import type { IDataForManuellJournalføring } from '@typer/manuell-journalføring';
import { lagDokumentInfo } from './dokumentInfoTestdata';
import { lagFagsak } from './fagsakTestdata';
import { lagOppgave } from './oppgaveTestdata';
import { lagPerson } from './personTestdata';
import { lagSaksbehandler } from './saksbehandlerTestdata';

export function lagDataForManuellJournalføring(
    data: Partial<IDataForManuellJournalføring> = {}
): IDataForManuellJournalføring {
    const person = lagPerson();

    return {
        oppgave: lagOppgave({
            oppgavetype: 'JFR',
            tilordnetRessurs: lagSaksbehandler().navIdent,
            journalpostId: '100',
        }),
        journalpost: {
            journalpostId: '100',
            journalposttype: Journalposttype.I,
            journalstatus: Journalstatus.MOTTATT,
            tittel: 'Søknad om barnetrygd',
            datoMottatt: '2026-10-01',
            relevanteDatoer: [],
            avsenderMottaker: {
                erLikBruker: true,
                id: person.personIdent,
                navn: person.navn,
                land: 'NOR',
                type: AvsenderMottakerIdType.FNR,
            },
            dokumenter: [
                lagDokumentInfo({ dokumentInfoId: '101', tittel: 'Søknad' }),
                lagDokumentInfo({ dokumentInfoId: '102', tittel: 'Vedlegg til søknad' }),
            ],
        },
        person,
        minimalFagsak: lagFagsak({
            fagsakeier: person.personIdent,
            søkerFødselsnummer: person.personIdent,
            behandlinger: [],
        }),
        ...data,
    };
}
