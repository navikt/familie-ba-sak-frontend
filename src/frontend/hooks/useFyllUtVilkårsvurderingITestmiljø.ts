import { fyllUtVilkårsvurderingITestmiljø } from '@api/fyllUtVilkårsvurderingITestmiljø';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

interface Parameters {
    behandlingId: BehandlingId;
}

type Options = Omit<UseMutationOptions<string, DefaultError, Parameters>, 'mutationFn'>;

export function useFyllUtVilkårsvurderingITestmiljø(options?: Options) {
    return useMutation({
        mutationFn: ({ behandlingId }: Parameters) => fyllUtVilkårsvurderingITestmiljø(behandlingId),
        ...options,
    });
}
