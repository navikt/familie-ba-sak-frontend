import { slettKompetanse } from '@api/kompetanse';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface SlettKompetanseParameters {
    behandlingId: BehandlingId;
    kompetanseId: number;
}

type Options = Omit<UseMutationOptions<IBehandling, DefaultError, SlettKompetanseParameters>, 'mutationFn'>;

export function useSlettKompetanse(options?: Options) {
    return useMutation({
        mutationFn: ({ behandlingId, kompetanseId }: SlettKompetanseParameters) =>
            slettKompetanse(behandlingId, kompetanseId),
        ...options,
    });
}
