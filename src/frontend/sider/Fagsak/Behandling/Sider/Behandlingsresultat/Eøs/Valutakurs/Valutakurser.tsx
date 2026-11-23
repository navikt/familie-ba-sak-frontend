import { queryKeys } from '@hooks/keys/queryKeys';
import { useEndreVurderingsstrategiForValutakurser } from '@hooks/useEndreVurderingsstrategiForValutakurser';
import { useErLesevisning } from '@hooks/useErLesevisning';
import { useSaksbehandler } from '@hooks/useSaksbehandler';
import {
    BodyLong,
    Box,
    Button,
    Dialog,
    Heading,
    HStack,
    LocalAlert,
    Spacer,
    Switch,
    Table,
    VStack,
} from '@navikt/ds-react';
import { useQueryClient } from '@tanstack/react-query';
import { Behandlingstype, type IBehandling, VurderingsstrategiForValutakurser } from '@typer/behandling';
import { EøsPeriodeStatus, type IRestValutakurs, Vurderingsform } from '@typer/eøsPerioder';
import { useState } from 'react';
import { useBehandlingContext } from '../../../../BehandlingContext';
import Styles from './Valutakurser.module.css';
import ValutakursTabellRad from './ValutakursTabellRad';

interface IProps {
    valutakurser: IRestValutakurs[];
    erValutakurserGyldige: () => boolean;
    åpenBehandling: IBehandling;
    visFeilmeldinger: boolean;
}

const Valutakurser = ({ valutakurser, erValutakurserGyldige, åpenBehandling, visFeilmeldinger }: IProps) => {
    const queryClient = useQueryClient();

    const { settÅpenBehandling } = useBehandlingContext();
    const { mutateAsync: endreVurderingsstrategi } = useEndreVurderingsstrategiForValutakurser();
    const [erGjenopprettAutomatiskeValutakurserModalÅpen, settErGjenopprettAutomatiskeValutakurserModalÅpen] =
        useState(false);

    const saksbehandler = useSaksbehandler();
    const erLesevisning = useErLesevisning();

    const kanOverstyreAutomatiskeValutakurser =
        åpenBehandling.type == Behandlingstype.TEKNISK_ENDRING && saksbehandler.harSuperbrukertilgang;

    const hentNesteVurderingsstrategi = (
        vurderingsstrategiForValutakurser: VurderingsstrategiForValutakurser | null
    ): VurderingsstrategiForValutakurser => {
        switch (vurderingsstrategiForValutakurser) {
            case VurderingsstrategiForValutakurser.AUTOMATISK:
                return VurderingsstrategiForValutakurser.MANUELL;
            case VurderingsstrategiForValutakurser.MANUELL:
                return VurderingsstrategiForValutakurser.AUTOMATISK;
            case null:
                return VurderingsstrategiForValutakurser.MANUELL;
        }
    };

    const endreVurderingsstrategiForValutakurser = () => {
        const nesteVurderingsstrategi = hentNesteVurderingsstrategi(åpenBehandling.vurderingsstrategiForValutakurser);

        endreVurderingsstrategi({
            behandlingId: åpenBehandling.behandlingId,
            vurderingsstrategi: nesteVurderingsstrategi,
        }).then(oppdatertBehandling => {
            queryClient.setQueryData(queryKeys.behandling(oppdatertBehandling), oppdatertBehandling);
            settÅpenBehandling(oppdatertBehandling);
        });
    };

    const finnesValutaperioderSomKanSkjules = valutakurser.length > 1;
    const [visAlleValutaperioder, setVisAlleValutaperioder] = useState(false);
    const erValutakursSomErVurdertAutomatisk = valutakurser.some(
        restValutakurs => restValutakurs.vurderingsform === Vurderingsform.AUTOMATISK
    );

    const erManuellVurderingsstrategiForValutakurser =
        åpenBehandling.vurderingsstrategiForValutakurser === VurderingsstrategiForValutakurser.MANUELL;

    return (
        <Box marginBlock={'space-80 space-0'}>
            <HStack gap="space-12" wrap={false}>
                <Heading spacing size="medium" level="3">
                    Valuta
                </Heading>
                <Spacer />
                <VStack gap="space-8">
                    {finnesValutaperioderSomKanSkjules && (
                        <Switch
                            size="small"
                            position="left"
                            id={'vis-alle-valuta-perioder'}
                            checked={visAlleValutaperioder}
                            onChange={() => {
                                setVisAlleValutaperioder(forrigeVisAlleValutaperioder => !forrigeVisAlleValutaperioder);
                            }}
                        >
                            Vis alle valutaperioder
                        </Switch>
                    )}
                    {!erLesevisning &&
                        kanOverstyreAutomatiskeValutakurser &&
                        (erManuellVurderingsstrategiForValutakurser || erValutakursSomErVurdertAutomatisk) && (
                            <Button
                                size="xsmall"
                                variant={erManuellVurderingsstrategiForValutakurser ? 'danger' : 'primary'}
                                onClick={() =>
                                    erManuellVurderingsstrategiForValutakurser
                                        ? settErGjenopprettAutomatiskeValutakurserModalÅpen(true)
                                        : endreVurderingsstrategiForValutakurser()
                                }
                                id={'endre-vurderingsstrategi-for-valutakurser'}
                            >
                                {erManuellVurderingsstrategiForValutakurser
                                    ? 'Gjenopprett automatiske valutakurser'
                                    : 'Overstyr automatiske valutakurser'}
                            </Button>
                        )}
                </VStack>
            </HStack>
            {!erValutakurserGyldige() && (
                <Box marginBlock={'space-16 space-0'}>
                    <LocalAlert status="warning">
                        <LocalAlert.Header>
                            <LocalAlert.Title>
                                For perioder som skal differanseberegnes, må valutakursdato registeres
                            </LocalAlert.Title>
                        </LocalAlert.Header>
                    </LocalAlert>
                </Box>
            )}
            <Table className={Styles.table}>
                <Table.Header>
                    <Table.Row className={Styles.headerRow}>
                        <Table.HeaderCell scope="col">Barn</Table.HeaderCell>
                        <Table.HeaderCell scope="col">Periode</Table.HeaderCell>
                        <Table.HeaderCell scope="col">Valutakursdato</Table.HeaderCell>
                        <Table.HeaderCell scope="col">Valuta</Table.HeaderCell>
                        <Table.HeaderCell></Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    {valutakurser
                        .filter(
                            (valutakurs, index) =>
                                index === 0 || valutakurs.status !== EøsPeriodeStatus.OK || visAlleValutaperioder
                        )
                        .map(valutakurs => (
                            <ValutakursTabellRad
                                key={`${valutakurs.barnIdenter.map(barn => `${barn}-`)}-${
                                    valutakurs.fom
                                }-${valutakurs.tom}`}
                                valutakurs={valutakurs}
                                åpenBehandling={åpenBehandling}
                                visFeilmeldinger={visFeilmeldinger}
                            />
                        ))}
                </Table.Body>
            </Table>

            {erGjenopprettAutomatiskeValutakurserModalÅpen && (
                <Dialog
                    open={erGjenopprettAutomatiskeValutakurserModalÅpen}
                    onOpenChange={() => settErGjenopprettAutomatiskeValutakurserModalÅpen(false)}
                >
                    <Dialog.Popup closeOnOutsideClick={false}>
                        <Dialog.Header>
                            <Dialog.Title>Gjenopprett automatiske valutakurser</Dialog.Title>
                        </Dialog.Header>
                        <Dialog.Body>
                            <BodyLong>
                                Er du sikker på at du vil gjenopprette de automatiske valutakursene? Alle manuelle
                                endringer du har gjort i valutakursene denne behandlingen vil bli slettet.
                            </BodyLong>
                        </Dialog.Body>
                        <Dialog.Footer>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => settErGjenopprettAutomatiskeValutakurserModalÅpen(false)}
                            >
                                Avbryt
                            </Button>
                            <Button
                                type="button"
                                onClick={() => {
                                    endreVurderingsstrategiForValutakurser();
                                    settErGjenopprettAutomatiskeValutakurserModalÅpen(false);
                                }}
                            >
                                Gjenopprett automatiske valutakurser
                            </Button>
                        </Dialog.Footer>
                    </Dialog.Popup>
                </Dialog>
            )}
        </Box>
    );
};

export default Valutakurser;
