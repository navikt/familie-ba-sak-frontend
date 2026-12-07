import { kopierVilkårFraSøkerTilBarna } from '@api/kopierVilkårFraSøkerTilBarna';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface Parameters {
    behandlingId: BehandlingId;
}

type Options = Omit<UseMutationOptions<IBehandling, DefaultError, Parameters>, 'mutationFn'>;

export function useKopierVilkårFraSøkerTilBarna(options?: Options) {
    return useMutation<IBehandling, Error, Parameters>({
        mutationFn: ({ behandlingId }: Parameters): Promise<IBehandling> => kopierVilkårFraSøkerTilBarna(behandlingId),
        ...options,
    });
}
