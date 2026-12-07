import { slettValutakurs } from '@api/valutakurs';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface SlettValutakursParameters {
    behandlingId: BehandlingId;
    valutakursId: number;
}

type Options = Omit<UseMutationOptions<IBehandling, DefaultError, SlettValutakursParameters>, 'mutationFn'>;

export function useSlettValutakurs(options?: Options) {
    return useMutation({
        mutationFn: ({ behandlingId, valutakursId }: SlettValutakursParameters) =>
            slettValutakurs(behandlingId, valutakursId),
        ...options,
    });
}
