import type { ApiFeil } from '@api/client/apiClient';
import { iverksettVedtak } from '@api/iverksettVedtak';
import { type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { TotrinnskontrollBeslutning } from '@typer/totrinnskontroll';

interface Parameters {
    behandlingId: BehandlingId;
    beslutning: TotrinnskontrollBeslutning;
    begrunnelse: string;
    kontrollerteSider: string[];
}

type Options = Omit<UseMutationOptions<IBehandling, ApiFeil, Parameters>, 'mutationFn'>;

export function useIverksettVedtak(options?: Options) {
    return useMutation<IBehandling, ApiFeil, Parameters>({
        mutationFn: (parameters: Parameters): Promise<IBehandling> => {
            const { behandlingId, ...payload } = parameters;
            return iverksettVedtak({ behandlingId }, payload);
        },
        ...options,
    });
}
