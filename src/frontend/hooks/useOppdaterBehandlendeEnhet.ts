import { oppdaterBehandlendeEnhet } from '@api/oppdaterBehandlendeEnhet';
import { useMutation } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';

interface Parameters {
    enhetId: string;
    begrunnelse: string;
}

export function useOppdaterBehandlendeEnhet(behandlingId: BehandlingId) {
    return useMutation({
        mutationFn: (payload: Parameters) => oppdaterBehandlendeEnhet(behandlingId, payload),
    });
}
