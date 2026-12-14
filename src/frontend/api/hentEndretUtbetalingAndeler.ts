import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { IRestEndretUtbetalingAndel } from '@typer/utbetalingAndel';

export async function hentEndretUtbetalingAndeler(behandlingId: BehandlingId): Promise<IRestEndretUtbetalingAndel[]> {
    return apiClient.get<void, IRestEndretUtbetalingAndel[]>({
        url: `/familie-ba-sak/api/endretutbetalingandel/behandling/${behandlingId}`,
    });
}
