import { useBehandlingId } from '@hooks/useBehandlingId';
import { useValiderBehandlingsresultat } from '@hooks/useValiderBehandlingsresultat';

import { Box, LocalAlert } from '@navikt/ds-react';

export function MigreringInfoboks() {
    const behandlingId = useBehandlingId();

    const { error } = useValiderBehandlingsresultat(behandlingId);

    const feilmelding = error?.message;

    if (feilmelding === undefined) {
        return null;
    }

    return (
        <Box marginBlock={'space-16'}>
            <LocalAlert status={'error'}>
                <LocalAlert.Header>
                    <LocalAlert.Title>{feilmelding}</LocalAlert.Title>
                </LocalAlert.Header>
            </LocalAlert>
        </Box>
    );
}
