import { hentJournalposterForBruker } from '@api/hentJournalposterForBruker';
import { queryKeys } from '@hooks/keys/queryKeys';
import { useQuery } from '@tanstack/react-query';

export function useHentJournalposterForBruker(ident: string) {
    return useQuery({
        queryKey: queryKeys.journalposter(ident),
        queryFn: () => hentJournalposterForBruker(ident),
    });
}
