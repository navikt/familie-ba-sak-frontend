import { NotFound } from '@komponenter/Error/NotFound';
import { ManuellJournalføringProvider } from '@sider/ManuellJournalføring/ManuellJournalføringContext';
import { ManuellJournalføringInnhold } from '@sider/ManuellJournalføring/ManuellJournalføringInnhold';
import { useParams } from 'react-router';

export function ManuellJournalføring() {
    const { oppgaveId } = useParams<{ oppgaveId: string }>();

    if (!oppgaveId) {
        return <NotFound />;
    }
    return (
        <ManuellJournalføringProvider oppgaveId={oppgaveId}>
            <ManuellJournalføringInnhold />
        </ManuellJournalføringProvider>
    );
}
