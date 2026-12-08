import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { IRestEndretUtbetalingAndel } from '@typer/utbetalingAndel';

export async function slettEndretUtbetalingAndel(
    behandlingId: BehandlingId,
    endretUtbetalingAndel: IRestEndretUtbetalingAndel
) {
    return apiClient.delete<void, IBehandling>({
        url: `/familie-ba-sak/api/endretutbetalingandel/${behandlingId}/${endretUtbetalingAndel.id}`,
    });
}
