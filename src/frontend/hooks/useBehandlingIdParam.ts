import { BehandlingId } from '@typer/behandling';
import { useParams } from 'react-router';

/**
 * Bruk {@link useBehandlingId} framfor denne, hvis du befinner deg inne i BehandlingContext.
 */
export function useBehandlingIdParam(): BehandlingId | undefined {
    const { behandlingId } = useParams();
    if (behandlingId === undefined || !/^[1-9]\d*$/.test(behandlingId)) {
        return undefined;
    }
    const id = Number(behandlingId);
    return BehandlingId.erGyldig(id) ? BehandlingId.fra(id) : undefined;
}
