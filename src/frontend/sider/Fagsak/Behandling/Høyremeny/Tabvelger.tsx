import { useOppsett } from '@hooks/useOppsett';
import { ClockDashedIcon, FileTextIcon, NotePencilIcon, PersonCheckmarkIcon } from '@navikt/aksel-icons';
import { Tabs } from '@navikt/ds-react';
import classNames from 'classnames';
import { useBehandling } from '../../../../hooks/useBehandling';
import { useErLesevisning } from '../../../../hooks/useErLesevisning';
import { Behandlingstype } from '../../../../typer/behandling';
import nyttOppsettStyles from './HøyremenyNyttOppsett.module.css';
import IkonHistorikk from './Ikoner/IkonHistorikk';
import IkonMeldinger from './Ikoner/IkonMeldinger';
import IkonTotrinnskontroll from './Ikoner/IkonTotrinnskontroll';
import { Tab } from './TabContextProvider';
import styles from './Tabvelger.module.css';
import { useSkalViseTotrinnskontroll } from './useSkalViseTotrinnskontroll';

const dagensIkoner = {
    totrinnskontroll: <IkonTotrinnskontroll />,
    historikk: <IkonHistorikk />,
    meldinger: <IkonMeldinger />,
};

const nyeIkoner = {
    totrinnskontroll: <PersonCheckmarkIcon aria-hidden />,
    historikk: <ClockDashedIcon aria-hidden />,
    meldinger: <NotePencilIcon aria-hidden />,
};

export function Tabvelger() {
    const behandling = useBehandling();
    const erLesevisning = useErLesevisning();
    const skalViseTotrinnskontroll = useSkalViseTotrinnskontroll();
    const { erNyttOppsett } = useOppsett();
    const ikoner = erNyttOppsett ? nyeIkoner : dagensIkoner;

    const erMigreringFraInfotrygd = behandling.type === Behandlingstype.MIGRERING_FRA_INFOTRYGD;

    return (
        <Tabs.List className={classNames(styles.tabsListe, { [nyttOppsettStyles.faneliste]: erNyttOppsett })}>
            {skalViseTotrinnskontroll && (
                <Tabs.Tab value={Tab.Totrinnskontroll} label={Tab.Totrinnskontroll} icon={ikoner.totrinnskontroll} />
            )}
            <Tabs.Tab value={Tab.Historikk} label={Tab.Historikk} icon={ikoner.historikk} />
            {!erLesevisning && !erMigreringFraInfotrygd && (
                <Tabs.Tab value={Tab.Meldinger} label={'Send brev'} icon={ikoner.meldinger} />
            )}
            {erNyttOppsett && (
                <Tabs.Tab value={Tab.Dokumenter} label={Tab.Dokumenter} icon={<FileTextIcon aria-hidden />} />
            )}
        </Tabs.List>
    );
}
