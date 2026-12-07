import { angreKorrigertVedtak } from '@api/angreKorrigertVedtak';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';
import type { IRestKorrigertVedtak } from '@typer/vedtak';

type Options = Omit<UseMutationOptions<IRestKorrigertVedtak | null, DefaultError, BehandlingId>, 'mutationFn'>;

export function useAngreKorrigertVedtak(options?: Options) {
    return useMutation<IRestKorrigertVedtak | null, Error, BehandlingId>({
        mutationFn: (behandlingId: BehandlingId): Promise<IRestKorrigertVedtak | null> =>
            angreKorrigertVedtak(behandlingId),
        ...options,
    });
}
