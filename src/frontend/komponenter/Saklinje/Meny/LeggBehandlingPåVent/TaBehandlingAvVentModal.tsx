import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandling } from '@hooks/useBehandling';
import { useTaBehandlingAvVent } from '@hooks/useTaBehandlingAvVent';
import { BodyShort, Box, Button, Dialog, LocalAlert } from '@navikt/ds-react';
import { useAktivSettPåVent } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';
import { useQueryClient } from '@tanstack/react-query';
import { settPåVentÅrsaker } from '@typer/behandling';
import { Datoformat, isoStringTilFormatertString } from '@utils/dato';

interface Props {
    lukkModal: () => void;
}

export function TaBehandlingAvVentModal({ lukkModal }: Props) {
    const queryClient = useQueryClient();
    const behandling = useBehandling();
    const aktivSettPåVent = useAktivSettPåVent();

    const {
        mutate: taBehandlingAvVent,
        isPending,
        error,
    } = useTaBehandlingAvVent({
        onSuccess: async behandling => {
            await queryClient.invalidateQueries({ queryKey: queryKeys.aktivSettPåVent(behandling.behandlingId) });
            queryClient.setQueryData(queryKeys.behandling(behandling), behandling);
            lukkModal();
        },
    });

    return (
        <Dialog open onOpenChange={lukkModal} size={'small'}>
            <Dialog.Popup width={'35rem'} closeOnOutsideClick={false}>
                <Dialog.Header>
                    <Dialog.Title>Fortsett behandling</Dialog.Title>
                </Dialog.Header>

                <Dialog.Body>
                    <BodyShort>
                        Behandlingen er satt på vent.
                        {aktivSettPåVent && ` Årsak: ${settPåVentÅrsaker[aktivSettPåVent?.årsak]}. `}
                    </BodyShort>
                    <BodyShort>
                        {`Frist: ${isoStringTilFormatertString({
                            isoString: aktivSettPåVent?.frist,
                            tilFormat: Datoformat.DATO,
                        })}. `}
                        Gå via meny for å endre årsak og frist på ventende behandling.
                    </BodyShort>
                    <Box marginBlock={'space-16 space-0'}>
                        <BodyShort>Ønsker du å fortsette behandlingen?</BodyShort>
                    </Box>

                    {error && (
                        <Box paddingBlock={'space-0 space-16'}>
                            <LocalAlert status="error">
                                <LocalAlert.Header>
                                    <LocalAlert.Title>{error.message}</LocalAlert.Title>
                                </LocalAlert.Header>
                            </LocalAlert>
                        </Box>
                    )}
                </Dialog.Body>
                <Dialog.Footer>
                    <Button variant="tertiary" onClick={lukkModal}>
                        Nei
                    </Button>
                    <Button
                        type={'submit'}
                        variant="primary"
                        size="small"
                        onClick={() => taBehandlingAvVent(behandling.behandlingId)}
                        loading={isPending}
                    >
                        Ja, fortsett
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
}
