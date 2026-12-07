import { leggTilSmåbarnstillegg, type Småbarnstilleggkorrigering } from '@api/leggTilSmåbarnstillegg';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface Parameters extends Småbarnstilleggkorrigering {
    behandlingId: BehandlingId;
}

type Options = Omit<UseMutationOptions<IBehandling, DefaultError, Parameters>, 'mutationFn'>;

export function useLeggTilSmåbarnstillegg(options?: Options) {
    return useMutation({
        mutationFn: (parameters: Parameters) => {
            const { behandlingId, ...payload } = parameters;
            return leggTilSmåbarnstillegg(payload, behandlingId);
        },
        ...options,
    });
}
