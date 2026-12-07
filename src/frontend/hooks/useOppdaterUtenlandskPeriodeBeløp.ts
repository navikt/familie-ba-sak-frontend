import {
    type OppdaterUtenlandskPeriodeBeløpPayload,
    oppdaterUtenlandskPeriodeBeløp,
} from '@api/utenlandskPeriodeBeløp';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface OppdaterUtenlandskPeriodeBeløpParameters extends OppdaterUtenlandskPeriodeBeløpPayload {
    behandlingId: BehandlingId;
}

type Options = Omit<
    UseMutationOptions<IBehandling, DefaultError, OppdaterUtenlandskPeriodeBeløpParameters>,
    'mutationFn'
>;

export function useOppdaterUtenlandskPeriodeBeløp(options?: Options) {
    return useMutation({
        mutationFn: ({ behandlingId, ...payload }: OppdaterUtenlandskPeriodeBeløpParameters) =>
            oppdaterUtenlandskPeriodeBeløp(payload, behandlingId),
        ...options,
    });
}
