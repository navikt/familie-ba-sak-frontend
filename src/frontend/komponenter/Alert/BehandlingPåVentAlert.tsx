import { InformationSquareIcon } from '@navikt/aksel-icons';
import { InfoCard } from '@navikt/ds-react';
import { useAktivSettPåVent } from '@sider/Fagsak/Behandling/AktivSettPåVentContext';
import { SettPåVentÅrsak, settPåVentÅrsaker } from '@typer/behandling';
import { Datoformat, isoStringTilFormatertString } from '@utils/dato';

export function BehandlingPåVentAlert() {
    const aktivSettPåVent = useAktivSettPåVent();

    if (!aktivSettPåVent) {
        return null;
    }

    const årsak = settPåVentÅrsaker[aktivSettPåVent.årsak] ?? SettPåVentÅrsak.AVVENTER_DOKUMENTASJON;

    const dato = isoStringTilFormatertString({
        isoString: aktivSettPåVent.frist,
        tilFormat: Datoformat.DATO,
    });

    return (
        <InfoCard data-color="info">
            <InfoCard.Header icon={<InformationSquareIcon aria-hidden />}>
                <InfoCard.Title>Behandlingen er satt på vent.</InfoCard.Title>
            </InfoCard.Header>
            <InfoCard.Content>
                Årsak: {årsak}. Frist: {dato}. Fortsett behandling via menyen.
            </InfoCard.Content>
        </InfoCard>
    );
}
