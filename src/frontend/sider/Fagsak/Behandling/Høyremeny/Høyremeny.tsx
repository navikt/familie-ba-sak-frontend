import { useBehandling } from '@hooks/useBehandling';
import { useHentHistorikkinnslag } from '@hooks/useHentHistorikkinnslag';
import { Box, Button, Tabs, VStack } from '@navikt/ds-react';
import { Activity, addTransitionType, startTransition, ViewTransition } from 'react';
import { HØYREMENY_KNAPP, HØYREMENY_KNAPP_TRANSITION, HØYREMENY_TOGGLE } from '../transitions';
import { Behandlingskort } from './Behandlingskort/Behandlingskort';
import { Brev } from './Brev/Brev';
import { Historikk } from './Historikk/Historikk';
import Styles from './Høyremeny.module.css';
import { HøyremenyKnappikon } from './HøyremenyKnappikon';
import { Tab, useTabContext } from './TabContextProvider';
import { Tabvelger } from './Tabvelger';
import { Totrinnskontroll } from './Totrinnskontroll/Totrinnskontroll';
import { TotrinnskontrollModal } from './Totrinnskontroll/TotrinnskontrollModal';
import { useTotrinnskontrollModalContext } from './Totrinnskontroll/TotrinnskontrollModalContextProvider';
import { useHøyremeny } from './useHøyremeny';

export function Høyremeny() {
    const behandling = useBehandling();

    const { erModalÅpen } = useTotrinnskontrollModalContext();
    const { tab, settTab } = useTabContext();

    const [erÅpen, settErÅpen] = useHøyremeny();

    const {
        data: historikkinnslag,
        isPending: hentHistorikkinnslagIsPending,
        error: hentHistorikkinnslagError,
    } = useHentHistorikkinnslag(behandling.behandlingId, {
        refetchOnWindowFocus: false, // TODO: Skru på når behandlingstilstanden er håndtert av react-query
        refetchOnReconnect: false, // TODO: Skru på når behandlingstilstanden er håndtert av react-query
    });

    return (
        <>
            {erModalÅpen && <TotrinnskontrollModal />}
            <Box>
                <ViewTransition name={HØYREMENY_KNAPP} default={HØYREMENY_KNAPP_TRANSITION}>
                    <Button
                        title={erÅpen ? 'Skjul høyremeny' : 'Vis høyremeny'}
                        aria-label={erÅpen ? 'Skjul høyremeny' : 'Vis høyremeny'}
                        className={Styles.knapp}
                        variant={'secondary'}
                        size={'small'}
                        icon={<HøyremenyKnappikon erHøyremenyÅpen={erÅpen} />}
                        onMouseDown={e => e.preventDefault()}
                        onClick={() =>
                            startTransition(() => {
                                addTransitionType(HØYREMENY_TOGGLE);
                                settErÅpen(prev => !prev);
                            })
                        }
                    />
                </ViewTransition>
                <Activity mode={erÅpen ? 'visible' : 'hidden'}>
                    <VStack width={'clamp(20rem, 20vw, 25rem)'}>
                        <Behandlingskort />
                        <Tabs value={tab} onChange={tab => settTab(tab as Tab)} iconPosition={'top'}>
                            <Tabvelger />
                            <Tabs.Panel value={Tab.Totrinnskontroll}>
                                <Totrinnskontroll />
                            </Tabs.Panel>
                            <Tabs.Panel value={Tab.Historikk}>
                                <Historikk
                                    historikkinnslag={historikkinnslag}
                                    laster={hentHistorikkinnslagIsPending}
                                    feil={hentHistorikkinnslagError}
                                />
                            </Tabs.Panel>
                            <Tabs.Panel value={Tab.Meldinger}>
                                <Brev />
                            </Tabs.Panel>
                        </Tabs>
                    </VStack>
                </Activity>
            </Box>
        </>
    );
}
