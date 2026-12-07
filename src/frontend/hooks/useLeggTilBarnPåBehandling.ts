import { type LeggTilBarnPåBehandlingPayload, leggTilBarnPåBehandling } from '@api/leggTilBarnPåBehandling';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface LeggTilBarnPåBehandlingParameters extends LeggTilBarnPåBehandlingPayload {
    behandlingId: BehandlingId;
}

type Options = Omit<UseMutationOptions<IBehandling, DefaultError, LeggTilBarnPåBehandlingParameters>, 'mutationFn'>;

export function useLeggTilBarnPåBehandling(options?: Options) {
    return useMutation<IBehandling, Error, LeggTilBarnPåBehandlingParameters>({
        mutationFn: (parameters: LeggTilBarnPåBehandlingParameters) => {
            const { behandlingId, ...payload } = parameters;
            return leggTilBarnPåBehandling(payload, behandlingId);
        },
        ...options,
    });
}
