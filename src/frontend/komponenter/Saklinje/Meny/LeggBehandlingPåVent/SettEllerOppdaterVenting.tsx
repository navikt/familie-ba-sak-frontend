import { useBehandling } from '@hooks/useBehandling';
import { ActionMenu } from '@navikt/ds-react';
import { useAktivSettPåVent } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';
import { BehandlingStatus } from '@typer/behandling';

interface Props {
    åpneModal: () => void;
}

export function SettEllerOppdaterVenting({ åpneModal }: Props) {
    const behandling = useBehandling();
    const aktivSettPåVent = useAktivSettPåVent();

    if (behandling.status !== BehandlingStatus.UTREDES) {
        return null;
    }

    const erBehandlingAlleredePåVent = !!aktivSettPåVent;

    return (
        <ActionMenu.Item onSelect={åpneModal}>
            {erBehandlingAlleredePåVent ? 'Endre ventende behandling' : 'Sett behandling på vent'}
        </ActionMenu.Item>
    );
}
