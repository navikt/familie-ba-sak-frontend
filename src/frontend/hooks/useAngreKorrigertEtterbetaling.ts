import { angreKorrigertEtterbetaling } from '@api/angreKorrigertEtterbetaling';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';
import type { IRestKorrigertEtterbetaling } from '@typer/vedtak';

type Options = Omit<UseMutationOptions<IRestKorrigertEtterbetaling | null, DefaultError, BehandlingId>, 'mutationFn'>;

export function useAngreKorrigertEtterbetaling(options?: Options) {
    return useMutation<IRestKorrigertEtterbetaling | null, Error, BehandlingId>({
        mutationFn: (behandlingId: BehandlingId): Promise<IRestKorrigertEtterbetaling | null> =>
            angreKorrigertEtterbetaling(behandlingId),
        ...options,
    });
}
