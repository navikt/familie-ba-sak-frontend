import { useBehandling } from '@hooks/useBehandling';
import { useBehandlingIdParam } from '@hooks/useBehandlingIdParam';
import { useBruker } from '@hooks/useBruker';
import { useFagsak } from '@hooks/useFagsak';
import { useOppsett } from '@hooks/useOppsett';
import { BehandlingPåVentAlert } from '@komponenter/Alert/BehandlingPåVentAlert';
import { Personlinje } from '@komponenter/Personlinje/Personlinje';
import { Behandlingshandlinger } from '@komponenter/Saklinje/Behandlingshandlinger';
import { Box, HStack, VStack } from '@navikt/ds-react';
import { type PropsWithChildren, type ReactNode, ViewTransition } from 'react';
import { Outlet, useMatch } from 'react-router';

import Styles from './Behandling.module.css';
import { Høyremeny } from './Høyremeny/Høyremeny';
import { TabContextProvider } from './Høyremeny/TabContextProvider';
import { TotrinnskontrollModalContextProvider } from './Høyremeny/Totrinnskontroll/TotrinnskontrollModalContextProvider';
import { Oppgavemeny } from './Oppgavemeny/Oppgavemeny';
import { Personmeny } from './Personmeny/Personmeny';
import { sider } from './Sider/sider';
import { Stegvelger } from './Stegvelger/Stegvelger';
import { HØYRE_KOLONNE, HØYREMENY_TRANSITION, MIDTRE_KOLONNE } from './transitions';
import { UgyldigSideAdvarsel } from './UgyldigSideAdvarsel';

/**
 * Om behandlingen tegner personlinjen selv (konsept 2 og 3, med en behandling i URL-en). Da gjør ikke Fagsak det.
 * Personlinjen tegnes da av BehandlingNyttOppsett (med behandlingens handlinger), eller av medPersonlinje mens
 * behandlingen lastes eller har feilet (uten handlinger).
 */
export function useSkalBehandlingenTegnePersonlinjen() {
    const { erNyttOppsett } = useOppsett();
    const erPåBehandling = useBehandlingIdParam() !== undefined;
    return erNyttOppsett && erPåBehandling;
}

function PersonlinjeUtenHandlinger() {
    const fagsak = useFagsak();
    const bruker = useBruker();
    const skalBehandlingenTegnePersonlinjen = useSkalBehandlingenTegnePersonlinjen();

    if (!skalBehandlingenTegnePersonlinjen) {
        return null;
    }

    return <Personlinje bruker={bruker} fagsak={fagsak} />;
}

/** Innholdet mens behandlingen lastes eller har feilet, med personlinjen over i konsept 2 og 3. */
export function medPersonlinje(innhold: ReactNode) {
    return (
        <>
            <PersonlinjeUtenHandlinger />
            {innhold}
        </>
    );
}

/**
 * Konsept 2 og 3: personlinjen med behandlingens handlinger og stegene øverst. Venstremenyen viser personer
 * (konsept 2) eller oppgaver (konsept 3), og vises bare på vilkårsvurderingen.
 */
function BehandlingNyttOppsett() {
    const behandling = useBehandling();
    const fagsak = useFagsak();
    const bruker = useBruker();
    const { venstremeny, påVentVarsel } = useOppsett();

    const erPåVilkårsvurdering = useMatch(`/fagsak/:fagsakId/:behandlingId/${sider.VILKÅRSVURDERING.href}`) !== null;

    return (
        <HStack className={Styles.skrollbarStack} wrap={false}>
            {/* Personlinjen, stegene og innholdet glir sammen når høyremenyen skjules (konsept 3) */}
            <ViewTransition name={MIDTRE_KOLONNE} default={HØYREMENY_TRANSITION}>
                <VStack className={Styles.skrollbarStack} flexGrow="1" flexBasis="0%" minWidth="0">
                    <Personlinje bruker={bruker} fagsak={fagsak} handlinger={<Behandlingshandlinger />} />
                    <Stegvelger />
                    <UgyldigSideAdvarsel />
                    {påVentVarsel === 'topp' && behandling.aktivSettPåVent && (
                        <Box padding="space-16" borderWidth="0 0 1 0" borderColor="neutral-subtle">
                            <BehandlingPåVentAlert />
                        </Box>
                    )}
                    <HStack className={Styles.skrollbarStack} wrap={false}>
                        {erPåVilkårsvurdering && behandling.personResultater.length > 0 && (
                            <Box className={Styles.venstreKolonne}>
                                {venstremeny === 'oppgaver' ? <Oppgavemeny /> : <Personmeny />}
                            </Box>
                        )}
                        <Box className={Styles.midtreKolonne}>
                            <Outlet />
                        </Box>
                    </HStack>
                </VStack>
            </ViewTransition>
            {/* Samme høyre kolonne som dagens løsning i BehandlingInnhold */}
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
    );
}

/** Dagens løsning får oppsettet i BehandlingInnhold som children. Konsept 2 og 3 tegner sitt eget. */
export function BehandlingOppsett({ children }: PropsWithChildren) {
    const { erNyttOppsett } = useOppsett();

    if (erNyttOppsett) {
        return <BehandlingNyttOppsett />;
    }

    return <VStack className={Styles.skrollbarStack}>{children}</VStack>;
}
