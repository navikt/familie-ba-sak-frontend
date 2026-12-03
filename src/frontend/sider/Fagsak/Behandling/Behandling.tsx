import { useBehandlingIdParam } from '@hooks/useBehandlingIdParam';
import { useFagsak } from '@hooks/useFagsak';
import { NotFound } from '@komponenter/Error/NotFound';
import { Navigate } from 'react-router';

import { BehandlingInnhold } from './BehandlingInnhold';

export function Behandling() {
    const fagsak = useFagsak();
    const behandlingIdParam = useBehandlingIdParam();

    if (!behandlingIdParam) {
        return <NotFound />;
    }

    if (!fagsak.behandlinger.some(it => it.behandlingId === behandlingIdParam)) {
        return <Navigate to={`/fagsak/${fagsak.id}`} replace={true} />;
    }

    return <BehandlingInnhold behandlingId={behandlingIdParam} />;
}
