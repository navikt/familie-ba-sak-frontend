import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { ManglendeMerkinger } from '@typer/ManglendeFinnmarkSvalbardMerking';

export async function hentManglendeMerkinger(behandlingId: BehandlingId): Promise<ManglendeMerkinger> {
    return apiClient.get<void, ManglendeMerkinger>({
        url: `/familie-ba-sak/api/vilkaarsvurdering/${behandlingId}/manglende-merkinger`,
    });
}
