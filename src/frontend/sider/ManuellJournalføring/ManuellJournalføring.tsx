import { ApiFeil, RessursStatus } from '@api/client/apiClient';
import { Personlinje } from '@komponenter/Personlinje/Personlinje';
import { GlobalAlert } from '@navikt/ds-react';
import { Journalstatus } from '@navikt/familie-typer';
import classNames from 'classnames';
import { DokumentPanel } from './Dokument/DokumentPanel';
import { JournalpostSkjema } from './JournalpostSkjema';
import styles from './ManuellJournalføring.module.css';
import { ManuellJournalføringProvider, useManuellJournalføringContext } from './ManuellJournalføringContext';

function ManuellJournalføringContent() {
    const { dataForManuellJournalføring, erSkjemaInitialisert, minimalFagsak, skjema } =
        useManuellJournalføringContext();

    if (dataForManuellJournalføring.isError) {
        const { error } = dataForManuellJournalføring;

        const manglerTilgang = error instanceof ApiFeil && error.ressursStatus === RessursStatus.IKKE_TILGANG;

        return (
            <GlobalAlert status="error">
                <GlobalAlert.Header>
                    <GlobalAlert.Title>
                        {manglerTilgang
                            ? 'Kan ikke vise journalføringsoppgave. Personer relatert til journalpost har adressebeskyttelse. Krever ekstra tilganger.'
                            : error.message}
                    </GlobalAlert.Title>
                </GlobalAlert.Header>
            </GlobalAlert>
        );
    }

    if (!dataForManuellJournalføring.isSuccess || !erSkjemaInitialisert) {
        return <div />;
    }

    const { journalpost } = dataForManuellJournalføring.data;
    const viserAlert = journalpost.journalstatus !== Journalstatus.MOTTATT;

    return (
        <>
            <Personlinje bruker={skjema.felter.bruker.verdi} fagsak={minimalFagsak} />

            {viserAlert && (
                <>
                    <GlobalAlert status="warning">
                        <GlobalAlert.Header>
                            <GlobalAlert.Title>
                                Journalposten har status {journalpost.journalstatus} og er allerede journalført.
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
        </>
    );
}

export function ManuellJournalføring() {
    return (
        <ManuellJournalføringProvider>
            <ManuellJournalføringContent />
        </ManuellJournalføringProvider>
    );
}
