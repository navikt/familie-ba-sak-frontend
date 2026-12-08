import { useBehandling } from '@hooks/useBehandling';
import { useHentHistorikkinnslag } from '@hooks/useHentHistorikkinnslag';
import { useOppsett } from '@hooks/useOppsett';
import { Skjermstørrelse, useSkjermstørrelse } from '@hooks/useSkjermstørrelse';
import { Box, Button, Tabs, VStack } from '@navikt/ds-react';
import { Activity, addTransitionType, startTransition, ViewTransition } from 'react';
import { HØYREMENY_KNAPP, HØYREMENY_KNAPP_TRANSITION, HØYREMENY_TOGGLE } from '../transitions';
import { Behandlingskort } from './Behandlingskort/Behandlingskort';
import { BehandlingskortNyttOppsett } from './Behandlingskort/BehandlingskortNyttOppsett';
import { Brev } from './Brev/Brev';
import { Dokumenter } from './Dokumenter/Dokumenter';
import { Historikk } from './Historikk/Historikk';
import Styles from './Høyremeny.module.css';
import { HøyremenyKnappikon } from './HøyremenyKnappikon';
import NyttOppsettStyles from './HøyremenyNyttOppsett.module.css';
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
    const { erNyttOppsett, kanSkjuleHøyremeny } = useOppsett();
    // Fanene har 18px tekst i Figma (1920px). Under 1600px får de ikke plass med den størrelsen.
    const skalBrukeSmåFaner = useSkjermstørrelse() < Skjermstørrelse['3XL'];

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
                {kanSkjuleHøyremeny && (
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
                )}
                <Activity mode={!kanSkjuleHøyremeny || erÅpen ? 'visible' : 'hidden'}>
                    {/* Konsept 2 og 3: 488px som i Figma (1920px), men minst 320px */}
                    <VStack
                        width={erNyttOppsett ? 'clamp(20rem, 25.42vw, 30.5rem)' : 'clamp(20rem, 20vw, 25rem)'}
                        padding={erNyttOppsett ? 'space-20' : undefined}
                        className={erNyttOppsett ? NyttOppsettStyles.høyremeny : undefined}
                    >
                        {erNyttOppsett ? <BehandlingskortNyttOppsett /> : <Behandlingskort />}
                        <Tabs
                            value={tab}
                            onChange={tab => settTab(tab as Tab)}
                            iconPosition={'top'}
                            size={erNyttOppsett && skalBrukeSmåFaner ? 'small' : undefined}
                        >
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
                            {erNyttOppsett && (
                                <Tabs.Panel value={Tab.Dokumenter}>
                                    <Dokumenter />
                                </Tabs.Panel>
                            )}
                        </Tabs>
                    </VStack>
                </Activity>
            </Box>
        </>
    );
}
