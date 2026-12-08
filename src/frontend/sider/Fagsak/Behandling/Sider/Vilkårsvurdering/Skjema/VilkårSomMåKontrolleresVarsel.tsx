import { useBehandling } from '@hooks/useBehandling';
import { BodyShort, List, LocalAlert } from '@navikt/ds-react';
import { BehandlingSteg } from '@typer/behandling';

import { utledVilkårSomMåKontrolleresPerPerson } from '../utils';
import { useVilkårsvurderingContext } from '../VilkårsvurderingContext';

export function VilkårSomMåKontrolleresVarsel() {
    const behandling = useBehandling();
    const { vilkårsvurdering } = useVilkårsvurderingContext();

    const vilkårSomMåKontrolleresPerPerson = Object.entries(
        utledVilkårSomMåKontrolleresPerPerson(behandling, vilkårsvurdering)
    );

    const skalViseVarselboksForVilkårSomMåKontrolleres =
        vilkårSomMåKontrolleresPerPerson.length > 0 &&
        (behandling.steg === BehandlingSteg.VILKÅRSVURDERING || behandling.steg === BehandlingSteg.BESLUTTE_VEDTAK);

    if (!skalViseVarselboksForVilkårSomMåKontrolleres) {
        return null;
    }

    return (
        <LocalAlert status="warning">
            <LocalAlert.Header>
                <LocalAlert.Title>
                    {behandling.steg === BehandlingSteg.BESLUTTE_VEDTAK
                        ? 'Automatisk utfylte vilkår som saksbehandler 1 ikke har gjort endringer på:'
                        : 'Vær oppmerksom:'}
                </LocalAlert.Title>
            </LocalAlert.Header>
            <LocalAlert.Content>
                <List as="ul">
                    {vilkårSomMåKontrolleresPerPerson.map(([navn, avvik]) => (
                        <List.Item key={navn}>
                            {navn}
                            <List as="ul" size="small">
                                {avvik.map(avvik => (
                                    <List.Item key={avvik}>
                                        <BodyShort size="small">{avvik}</BodyShort>
                                    </List.Item>
                                ))}
                            </List>
                        </List.Item>
                    ))}
                </List>
            </LocalAlert.Content>
        </LocalAlert>
    );
}
