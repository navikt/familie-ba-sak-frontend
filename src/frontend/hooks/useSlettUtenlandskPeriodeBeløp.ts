import { slettUtenlandskPeriodeBeløp } from '@api/utenlandskPeriodeBeløp';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface SlettUtenlandskPeriodeBeløpParameters {
    behandlingId: BehandlingId;
    utenlandskPeriodeBeløpId: number;
}

type Options = Omit<UseMutationOptions<IBehandling, DefaultError, SlettUtenlandskPeriodeBeløpParameters>, 'mutationFn'>;

export function useSlettUtenlandskPeriodeBeløp(options?: Options) {
    return useMutation({
        mutationFn: ({ behandlingId, utenlandskPeriodeBeløpId }: SlettUtenlandskPeriodeBeløpParameters) =>
            slettUtenlandskPeriodeBeløp(behandlingId, utenlandskPeriodeBeløpId),
        ...options,
    });
}
