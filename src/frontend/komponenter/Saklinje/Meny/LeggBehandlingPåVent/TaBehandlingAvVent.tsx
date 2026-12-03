import { ActionMenu } from '@navikt/ds-react';
import { useAktivSettPåVent } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';

interface Props {
    åpneModal: () => void;
}

export function TaBehandlingAvVent({ åpneModal }: Props) {
    const aktivSettPåVent = useAktivSettPåVent();

    if (aktivSettPåVent === undefined || aktivSettPåVent === null) {
        return null;
    }

    return <ActionMenu.Item onSelect={åpneModal}>Fortsett behandling</ActionMenu.Item>;
}
