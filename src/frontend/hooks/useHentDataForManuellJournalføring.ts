import { hentDataForManuellJournalføring } from '@api/hentDataForManuellJournalføring';
import { queryKeys } from '@hooks/keys/queryKeys';
import { MetaKey } from '@hooks/meta/metaKey';
import { useQuery } from '@tanstack/react-query';

export function useHentDataForManuellJournalføring(oppgaveId: string | undefined) {
    return useQuery({
        queryKey: queryKeys.dataForManuellJournalføring(oppgaveId),
        queryFn: () => {
            if (oppgaveId === undefined) {
                throw new Error('Kan ikke hente journalføringsdata uten oppgaveId');
            }
            return hentDataForManuellJournalføring(oppgaveId);
        },
        enabled: oppgaveId !== undefined,
        meta: { [MetaKey.VIS_SYSTEMET_LASTER]: true },
    });
}
