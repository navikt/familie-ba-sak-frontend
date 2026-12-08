import { useSaksbehandler } from '@hooks/useSaksbehandler';
import { BrevmottakerDialogProvider } from '@komponenter/Brevmottaker/Felles/BrevmottakerDialogContext';
import { useFagsakContext } from '@sider/Fagsak/FagsakContext';
import { FagsakStatus } from '@typer/fagsak';

import { Behandlingsmeny } from './Behandlingsmeny';

/** Behandlingsmenyen vises bare for saksbehandlere med skrivetilgang, og ikke når fagsaken er låst. */
export function BehandlingsmenyMedTilgang() {
    const { fagsak } = useFagsakContext();
    const saksbehandler = useSaksbehandler();

    if (!saksbehandler.harSkrivetilgang || fagsak.status === FagsakStatus.LÅST) {
        return null;
    }

    return (
        <BrevmottakerDialogProvider>
            <Behandlingsmeny />
        </BrevmottakerDialogProvider>
    );
}
