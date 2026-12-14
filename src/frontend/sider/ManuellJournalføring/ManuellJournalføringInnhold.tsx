import { Personlinje } from '@komponenter/Personlinje/Personlinje';
import { GlobalAlert } from '@navikt/ds-react';
import { Journalstatus, RessursStatus } from '@navikt/familie-typer';
import classNames from 'classnames';

import { DokumentPanel } from './Dokument/DokumentPanel';
import { JournalpostSkjema } from './JournalpostSkjema';
import styles from './ManuellJournalføring.module.css';
import { ManuellJournalføringProvider, useManuellJournalføringContext } from './ManuellJournalføringContext';

interface Props {
    oppgaveId: string;
}

export function ManuellJournalføringInnhold({ oppgaveId }: Props) {
    const { dataForManuellJournalføring, minimalFagsak, skjema } = useManuellJournalføringContext();

    if (dataForManuellJournalføring.status === RessursStatus.IKKE_TILGANG) {
        return (
            <GlobalAlert status="error">
                <GlobalAlert.Header>
                    <GlobalAlert.Title>
                        Kan ikke vise journalføringsoppgave. Personer relatert til journalpost har adressebeskyttelse.
                        Krever ekstra tilganger.
                    </GlobalAlert.Title>
                </GlobalAlert.Header>
            </GlobalAlert>
        );
    }

    if (
        dataForManuellJournalføring.status === RessursStatus.FEILET ||
        dataForManuellJournalføring.status === RessursStatus.FUNKSJONELL_FEIL
    ) {
        return (
            <GlobalAlert status="error">
                <GlobalAlert.Header>
                    <GlobalAlert.Title>{dataForManuellJournalføring.frontendFeilmelding}</GlobalAlert.Title>
                </GlobalAlert.Header>
            </GlobalAlert>
        );
    }

    if (
        dataForManuellJournalføring.status === RessursStatus.HENTER ||
        dataForManuellJournalføring.status === RessursStatus.IKKE_HENTET
    ) {
        return <div />;
    }

    const viserAlert = dataForManuellJournalføring.data.journalpost.journalstatus !== Journalstatus.MOTTATT;

    return (
        <ManuellJournalføringProvider oppgaveId={oppgaveId}>
            <Personlinje bruker={skjema.felter.bruker.verdi} fagsak={minimalFagsak} />

            {viserAlert && (
                <>
                    <GlobalAlert status="warning">
                        <GlobalAlert.Header>
                            <GlobalAlert.Title>
                                Journalposten har status {dataForManuellJournalføring.data.journalpost.journalstatus} og
                                er allerede journalført.
                            </GlobalAlert.Title>
                        </GlobalAlert.Header>
                    </GlobalAlert>
                    <br />
                </>
            )}

            <div className={classNames(styles.toKolonner, { [styles.withAlert]: viserAlert })}>
                <JournalpostSkjema />
                <DokumentPanel />
            </div>
        </ManuellJournalføringProvider>
    );
}
