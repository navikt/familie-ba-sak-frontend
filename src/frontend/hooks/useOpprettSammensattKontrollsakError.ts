import { mutationKeys } from '@hooks/keys/mutationKeys';
import { useMutationState } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

export function useOpprettSammensattKontrollsakError(behandlingId: BehandlingId) {
    const states = useMutationState({
        filters: {
            mutationKey: mutationKeys.opprettSammensattKontrollsak(behandlingId),
        },
        select: mutation => mutation.state,
    });
    const currentState = states.at(-1);
    return currentState?.error ?? undefined;
}
