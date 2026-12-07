import { taBehandlingAvVent } from '@api/taBehandlingAvVent';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';

type Options = Omit<UseMutationOptions<IBehandling, DefaultError, BehandlingId>, 'mutationFn'>;

export function useTaBehandlingAvVent(options?: Options) {
    return useMutation({
        mutationFn: (behandlingId: BehandlingId) => taBehandlingAvVent(behandlingId),
        ...options,
    });
}
