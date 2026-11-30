import { useBehandling } from '@hooks/useBehandling';
import { useSaksbehandler } from '@hooks/useSaksbehandler';
import { useTotrinnskontroll } from '@sider/Fagsak/Behandling/TotrinnskontrollContext';
import { BehandlerRolle, BehandlingStatus } from '@typer/behandling';

export function useSkalViseTotrinnskontroll() {
    const saksbehandler = useSaksbehandler();
    const behandling = useBehandling();
    const totrinnskontroll = useTotrinnskontroll();

    const erBeslutter = BehandlerRolle.BESLUTTER === saksbehandler.rolle;
    const erEgetVedtak = totrinnskontroll?.saksbehandlerId === saksbehandler.navIdent;
    const erPåFatterVedtak = behandling.status === BehandlingStatus.FATTER_VEDTAK;

    return (erBeslutter || erEgetVedtak) && erPåFatterVedtak;
}
