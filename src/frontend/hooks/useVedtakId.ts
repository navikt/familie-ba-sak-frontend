import { useVedtak } from '@sider/Fagsak/Behandling/VedtakContext';

export function useVedtakId() {
    const vedtak = useVedtak();
    return vedtak?.id;
}
