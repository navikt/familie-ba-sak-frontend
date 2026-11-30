import { useSaksbehandler } from '@hooks/useSaksbehandler';
import { useSkalObfuskereData } from '@hooks/useSkalObfuskereData';
import { HenleggBehandlingModal } from '@komponenter/Saklinje/Meny/HenleggBehandling/HenleggBehandlingModal';
import { HenleggBehandlingVeivalgModal } from '@komponenter/Saklinje/Meny/HenleggBehandling/HenleggBehandlingVeivalgModal';
import { GlobalAlert, HStack, Loader } from '@navikt/ds-react';
import { useHttp } from '@navikt/familie-http';
import {
    byggFeiletRessurs,
    byggSuksessRessurs,
    byggTomRessurs,
    type Ressurs,
    RessursStatus,
} from '@navikt/familie-typer';
import { KontrollsiderProvider } from '@sider/Fagsak/Behandling/KontrollsiderContext';
import { BehandlerRolle, type IBehandling } from '@typer/behandling';
import { obfuskerBehandling } from '@utils/obfuskerData';
import type { AxiosError } from 'axios';
import { useEffect, useState } from 'react';

import { BehandlingProvider } from './BehandlingContext';
import { BehandlingOppsett, PersonlinjeUtenBehandling } from './BehandlingOppsett';
import { BrevmottakereBehandlingProvider } from './BrevmottakereBehandlingContext';

interface Props {
    behandlingId: number;
}

export function BehandlingMedUseHttp({ behandlingId }: Props) {
    const { request } = useHttp();

    const skalObfuskereData = useSkalObfuskereData();
    const saksbehandler = useSaksbehandler();

    const [behandlingRessurs, settBehandlingRessurs] = useState<Ressurs<IBehandling>>(byggTomRessurs());

    useEffect(() => {
        settBehandlingRessurs(byggTomRessurs());

        const requestBasertPåBehandlerRolle = () => {
            if (saksbehandler.rolle === BehandlerRolle.BESLUTTER) {
                return request<void, IBehandling>({
                    method: 'PUT',
                    url: `/familie-ba-sak/api/behandlinger/${behandlingId}/oppdatert-valutakurs`,
                    påvirkerSystemLaster: true,
                });
            } else {
                return request<void, IBehandling>({
                    method: 'GET',
                    url: `/familie-ba-sak/api/behandlinger/${behandlingId}`,
                    påvirkerSystemLaster: true,
                });
            }
        };

        requestBasertPåBehandlerRolle()
            .then(response => {
                if (skalObfuskereData && response.status === RessursStatus.SUKSESS) {
                    obfuskerBehandling(response.data);
                }
                settBehandlingRessurs(response);
            })
            .catch((_error: AxiosError) => {
                settBehandlingRessurs(byggFeiletRessurs('Ukjent ved innhenting av behandling'));
            });
    }, [behandlingId]);

    if (behandlingRessurs.status === RessursStatus.IKKE_HENTET) {
        return <PersonlinjeUtenBehandling />;
    }

    if (behandlingRessurs.status === RessursStatus.HENTER) {
        return (
            <>
                <PersonlinjeUtenBehandling />
                <HStack gap={'space-16'} margin={'space-16'}>
                    <Loader size={'small'} />
                    Laster behandling...
                </HStack>
            </>
        );
    }

    if (behandlingRessurs.status === RessursStatus.IKKE_TILGANG) {
        return (
            <>
                <PersonlinjeUtenBehandling />
                <GlobalAlert status={'warning'}>
                    <GlobalAlert.Header>
                        <GlobalAlert.Title>Du har ikke tilgang til å se denne behandlingen.</GlobalAlert.Title>
                    </GlobalAlert.Header>
                </GlobalAlert>
            </>
        );
    }

    if (
        behandlingRessurs.status === RessursStatus.FEILET ||
        behandlingRessurs.status === RessursStatus.FUNKSJONELL_FEIL
    ) {
        return (
            <>
                <PersonlinjeUtenBehandling />
                <GlobalAlert status={'error'}>
                    <GlobalAlert.Header>
                        <GlobalAlert.Title>{behandlingRessurs.frontendFeilmelding}</GlobalAlert.Title>
                    </GlobalAlert.Header>
                </GlobalAlert>
            </>
        );
    }

    const behandling = behandlingRessurs.data;

    return (
        <BehandlingProvider
            key={behandling.behandlingId}
            behandling={behandling}
            settBehandling={behandling => {
                if (skalObfuskereData) {
                    obfuskerBehandling(behandling);
                }
                settBehandlingRessurs(byggSuksessRessurs(behandling));
            }}
        >
            <BrevmottakereBehandlingProvider brevmottakere={behandling.brevmottakere}>
                <KontrollsiderProvider>
                    <HenleggBehandlingModal />
                    <HenleggBehandlingVeivalgModal />
                    <BehandlingOppsett />
                </KontrollsiderProvider>
            </BrevmottakereBehandlingProvider>
        </BehandlingProvider>
    );
}
