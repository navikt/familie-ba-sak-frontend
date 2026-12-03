import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandling } from '@hooks/useBehandling';
import { useSettPåVent } from '@hooks/useSettPåVent';
import { BodyShort, Button, DatePicker, Dialog, Fieldset, Select, useDatepicker, VStack } from '@navikt/ds-react';
import { useAktivSettPåVent } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';
import { dagerFristForAvventerSamtykkeUlovfestetMotregning } from '@sider/Fagsak/Behandling/Sider/Simulering/UlovfestetMotregning/konstanter';
import { useQueryClient } from '@tanstack/react-query';
import { SettPåVentÅrsak, settPåVentÅrsaker } from '@typer/behandling';
import { dagensDato, dateTilIsoDatoString } from '@utils/dato';
import { addDays } from 'date-fns';

interface Props {
    lukkModal: () => void;
}

export function SettBehandlingPåVentModalMotregning({ lukkModal }: Props) {
    const queryClient = useQueryClient();
    const behandling = useBehandling();
    const aktivSettPåVent = useAktivSettPåVent();

    const årsak = SettPåVentÅrsak.AVVENTER_SAMTYKKE_ULOVFESTET_MOTREGNING;
    const frist = addDays(dagensDato, dagerFristForAvventerSamtykkeUlovfestetMotregning);

    const erBehandlingAlleredePåVent = !!aktivSettPåVent;

    const {
        mutate: settPåVent,
        isPending: setterPåVent,
        error,
    } = useSettPåVent({
        onSuccess: async oppdatertBehandling => {
            await queryClient.invalidateQueries({ queryKey: queryKeys.aktivSettPåVent(behandling.behandlingId) });
            queryClient.setQueryData(queryKeys.behandling(oppdatertBehandling), oppdatertBehandling);
            // Backend oppretter motregningen når behandlingen settes på vent med denne årsaken.
            queryClient.invalidateQueries({
                queryKey: queryKeys.tilbakekrevingsvedtakMotregning(behandling.behandlingId),
            });
            lukkModal();
        },
    });

    const { datepickerProps, inputProps } = useDatepicker({ defaultSelected: frist });

    return (
        <Dialog open onOpenChange={lukkModal} size={'small'}>
            <Dialog.Popup width={'37rem'} closeOnOutsideClick={false}>
                <Dialog.Header>
                    <Dialog.Title>
                        {erBehandlingAlleredePåVent ? 'Endre ventende behandling' : 'Sett behandling på vent'}
                    </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <Fieldset
                        error={error?.message}
                        errorPropagation={false}
                        legend="Sett behandling på vent"
                        hideLegend
                    >
                        <VStack gap={'space-32'}>
                            {erBehandlingAlleredePåVent && <BodyShort>Behandlingen er satt på vent.</BodyShort>}

                            <BodyShort>
                                Behandlingen settes på vent i {dagerFristForAvventerSamtykkeUlovfestetMotregning} dager
                                mens vi venter på svar fra bruker.
                            </BodyShort>

                            <DatePicker dropdownCaption {...datepickerProps}>
                                <DatePicker.Input {...inputProps} label={'Frist'} readOnly={true} />
                            </DatePicker>
                            <Select label={'Årsak'} readOnly={true}>
                                <option value={årsak.valueOf()} key={årsak.valueOf()}>
                                    {settPåVentÅrsaker[årsak]}
                                </option>
                            </Select>
                        </VStack>
                    </Fieldset>
                </Dialog.Body>
                <Dialog.Footer>
                    <Button variant={'tertiary'} size="medium" onClick={lukkModal}>
                        Avbryt
                    </Button>
                    <Button
                        variant={'primary'}
                        size={'medium'}
                        onClick={() =>
                            settPåVent({
                                behandlingId: behandling.behandlingId,
                                erBehandlingAlleredePåVent,
                                frist: dateTilIsoDatoString(frist),
                                årsak,
                            })
                        }
                        loading={setterPåVent}
                        disabled={setterPåVent}
                    >
                        {erBehandlingAlleredePåVent ? 'Oppdater' : 'Bekreft'}
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
}
