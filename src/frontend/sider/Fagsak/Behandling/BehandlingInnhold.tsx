import { ApiFeil, RessursStatus } from '@api/client/apiClient';
import { useHentBehandling } from '@hooks/useHentBehandling';
import { useHentBrevmottakere } from '@hooks/useHentBrevmottakere';
import { useHentTotrinnskontroll } from '@hooks/useHentTotrinnskontroll';
import { useHentVedtak } from '@hooks/useHentVedtak';
import { Behandlingslinje } from '@komponenter/Saklinje/Behandlingslinje';
import { HenleggBehandlingModal } from '@komponenter/Saklinje/Meny/HenleggBehandling/HenleggBehandlingModal';
import { HenleggBehandlingVeivalgModal } from '@komponenter/Saklinje/Meny/HenleggBehandling/HenleggBehandlingVeivalgModal';
import { Box, GlobalAlert, HStack, Loader } from '@navikt/ds-react';
import { KontrollsiderProvider } from '@sider/Fagsak/Behandling/KontrollsiderContext';
import type { BehandlingId } from '@typer/behandling';
import { ViewTransition } from 'react';
import { Outlet } from 'react-router';

import Styles from './Behandling.module.css';
import { BehandlingProvider } from './BehandlingContext';
import { BehandlingOppsett, medPersonlinje } from './BehandlingOppsett';
import { BrevmottakereBehandlingProvider } from './BrevmottakereBehandlingContext';
import { Høyremeny } from './Høyremeny/Høyremeny';
import { TabContextProvider } from './Høyremeny/TabContextProvider';
import { TotrinnskontrollModalContextProvider } from './Høyremeny/Totrinnskontroll/TotrinnskontrollModalContextProvider';
import { TotrinnskontrollProvider } from './TotrinnskontrollContext';
import {
    HØYRE_KOLONNE,
    HØYREMENY_TRANSITION,
    MENY_TRANSITION,
    MIDTRE_KOLONNE,
    VENSTRE_KOLONNE,
    VENSTREMENY_TRANSITION,
} from './transitions';
import { UgyldigSideAdvarsel } from './UgyldigSideAdvarsel';
import { VedtakProvider } from './VedtakContext';
import { Venstremeny } from './Venstremeny/Venstremeny';

interface Props {
    behandlingId: BehandlingId;
}

export function BehandlingInnhold({ behandlingId }: Props) {
    const {
        data: behandling,
        isPending: behandlingIsPending,
        error: behandlingError,
    } = useHentBehandling(behandlingId);

    const {
        data: brevmottakere,
        isPending: brevmottakereIsPending,
        error: brevmottakereError,
    } = useHentBrevmottakere(behandlingId);

    const {
        data: totrinnskontroll,
        isPending: totrinnskontrollIsPending,
        error: totrinnskontrollError,
    } = useHentTotrinnskontroll(behandlingId);

    const { data: vedtak, isPending: vedtakIsPending, error: vedtakError } = useHentVedtak(behandlingId);

    if (behandlingIsPending || brevmottakereIsPending || totrinnskontrollIsPending || vedtakIsPending) {
        return medPersonlinje(
            <HStack gap={'space-16'} margin={'space-16'}>
                <Loader size={'small'} />
                Laster behandling...
            </HStack>
        );
    }

    if (behandlingError || brevmottakereError || totrinnskontrollError || vedtakError) {
        const error = behandlingError ?? brevmottakereError ?? totrinnskontrollError ?? vedtakError;

        if (error instanceof ApiFeil && error.ressursStatus === RessursStatus.IKKE_TILGANG) {
            return medPersonlinje(
                <Box margin={'space-8'}>
                    <GlobalAlert status={'warning'}>
                        <GlobalAlert.Header>
                            <GlobalAlert.Title>Du har ikke tilgang til å se denne behandlingen.</GlobalAlert.Title>
                        </GlobalAlert.Header>
                    </GlobalAlert>
                </Box>
            );
        }

        return medPersonlinje(
            <Box margin={'space-8'}>
                <GlobalAlert status={'error'}>
                    <GlobalAlert.Header>
                        <GlobalAlert.Title>Feil oppstod ved innlasting av behandling</GlobalAlert.Title>
                    </GlobalAlert.Header>
                    <GlobalAlert.Content>{error?.message}</GlobalAlert.Content>
                </GlobalAlert>
            </Box>
        );
    }

    return (
        <BehandlingProvider key={behandling.behandlingId} behandling={behandling}>
            <BrevmottakereBehandlingProvider brevmottakere={brevmottakere}>
                <TotrinnskontrollProvider totrinnskontroll={totrinnskontroll}>
                    <VedtakProvider vedtak={vedtak}>
                        <KontrollsiderProvider>
                            <HenleggBehandlingModal />
                            <HenleggBehandlingVeivalgModal />
                            <BehandlingOppsett>
                                <Behandlingslinje />
                                <UgyldigSideAdvarsel />
                                <HStack className={Styles.skrollbarStack}>
                                    <ViewTransition name={VENSTRE_KOLONNE} default={VENSTREMENY_TRANSITION}>
                                        <Box className={Styles.venstreKolonne}>
                                            <Venstremeny />
                                        </Box>
                                    </ViewTransition>
                                    <ViewTransition name={MIDTRE_KOLONNE} default={MENY_TRANSITION}>
                                        <Box className={Styles.midtreKolonne}>
                                            <Outlet />
                                        </Box>
                                    </ViewTransition>
                                    <ViewTransition name={HØYRE_KOLONNE} default={HØYREMENY_TRANSITION}>
                                        <Box className={Styles.høyreKolonne}>
                                            <TotrinnskontrollModalContextProvider>
                                                <TabContextProvider>
                                                    <Høyremeny />
                                                </TabContextProvider>
                                            </TotrinnskontrollModalContextProvider>
                                        </Box>
                                    </ViewTransition>
                                </HStack>
                            </BehandlingOppsett>
                        </KontrollsiderProvider>
                    </VedtakProvider>
                </TotrinnskontrollProvider>
            </BrevmottakereBehandlingProvider>
        </BehandlingProvider>
    );
}
