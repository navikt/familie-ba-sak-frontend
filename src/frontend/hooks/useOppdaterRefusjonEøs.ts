import { type OppdaterRefusjonEøsPayload, oppdaterRefusjonEøs } from '@api/oppdaterRefusjonEøs';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';
import type { IRestRefusjonEøs } from '@typer/refusjon-eøs';

interface Parameters {
    behandlingId: BehandlingId;
    refusjonEøsId: number;
    payload: OppdaterRefusjonEøsPayload;
}

type Options = Omit<UseMutationOptions<IRestRefusjonEøs[], DefaultError, Parameters>, 'mutationFn'>;

export function useOppdaterRefusjonEøs(options: Options = {}) {
    return useMutation({
        mutationFn: (parameters: Parameters) => {
            const { behandlingId, refusjonEøsId, payload } = parameters;
            return oppdaterRefusjonEøs(behandlingId, refusjonEøsId, payload);
        },
        ...options,
    });
}
