import { mutationKeys } from '@hooks/keys/mutationKeys';
import { useMutationState } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

export function useSlettSammensattKontrollsakError(behandlingId: BehandlingId) {
    const states = useMutationState({
        filters: {
            mutationKey: mutationKeys.slettSammensattKontrollsak(behandlingId),
        },
        select: mutation => mutation.state,
    });
    const currentState = states.at(-1);
    return currentState?.error ?? undefined;
}
