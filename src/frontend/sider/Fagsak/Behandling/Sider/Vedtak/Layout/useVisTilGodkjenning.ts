import { useBehandling } from '@hooks/useBehandling';
import { useErLesevisning } from '@hooks/useErLesevisning';
import { BehandlingStatus } from '@typer/behandling';

export function useVisTilGodkjenning() {
    const behandling = useBehandling();
    const erLesevisning = useErLesevisning();

    return !erLesevisning && behandling.status === BehandlingStatus.UTREDES;
}
