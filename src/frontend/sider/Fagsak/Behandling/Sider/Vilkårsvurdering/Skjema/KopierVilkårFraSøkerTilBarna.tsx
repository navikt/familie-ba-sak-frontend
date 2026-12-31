import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandling } from '@hooks/useBehandling';
import { useFeatureToggles } from '@hooks/useFeatureToggles';
import { useKopierVilkårFraSøkerTilBarna } from '@hooks/useKopierVilkårFraSøkerTilBarna';
import { FilesIcon } from '@navikt/aksel-icons';
import { Button, LocalAlert, VStack } from '@navikt/ds-react';
import { useEkspanderbareVilkårResultatRader } from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/EkspanderbareVilkårResultatRaderContext';
import { useEkspanderbareVilkårsvurderingPaneler } from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/EkspanderbareVilkårsvurderingPanelerContext';
import { useQueryClient } from '@tanstack/react-query';
import { FeatureToggle } from '@typer/featureToggles';
import { PersonType } from '@typer/person';
import { Resultat, VilkårType } from '@typer/vilkår';
import { useState } from 'react';

const VILKÅRTYPER_SOM_SKAL_ÅPNES = [VilkårType.BOR_MED_SØKER, VilkårType.BOSATT_I_RIKET];

export function KopierVilkårFraSøkerTilBarna() {
    const queryClient = useQueryClient();
    const toggles = useFeatureToggles();
    const behandling = useBehandling();

    const { ekspanderPanel, kollapsPanel } = useEkspanderbareVilkårsvurderingPaneler();
    const { ekspanderRad, kollapsRad } = useEkspanderbareVilkårResultatRader();

    const [feilmelding, settFeilmelding] = useState<string | undefined>(undefined);

    const {
        mutate: kopierVilkårFraSøkerTilBarna,
        isPending: kopierVilkårFraSøkerTilBarnaIsPending,
        error: kopierVilkårFraSøkerTilBarnaError,
    } = useKopierVilkårFraSøkerTilBarna({
        onSuccess: behandling => {
            queryClient.setQueryData(queryKeys.behandling(behandling), behandling);
            queryClient.invalidateQueries({ queryKey: queryKeys.manglendeMerkinger(behandling.behandlingId) });

            const barnasIdenter = behandling.personer
                .filter(it => it.type === PersonType.BARN)
                .map(it => it.personIdent);

            behandling.personResultater
                .filter(it => barnasIdenter.includes(it.personIdent))
                .forEach(it => {
                    const ukompletteKopierteVilkårResultat = it.vilkårResultater
                        .filter(it => VILKÅRTYPER_SOM_SKAL_ÅPNES.includes(it.vilkårType))
                        .filter(it => it.utdypendeVilkårsvurderinger.length === 0)
                        .map(it => it.id);

                    if (ukompletteKopierteVilkårResultat.length > 0) {
                        ekspanderPanel(it.personIdent);
                        for (const vilkårResultatId of ukompletteKopierteVilkårResultat) {
                            ekspanderRad(vilkårResultatId);
                        }
                    } else {
                        kollapsPanel(it.personIdent);
                    }

                    const andreVilkårResultat = it.vilkårResultater
                        .filter(it => !VILKÅRTYPER_SOM_SKAL_ÅPNES.includes(it.vilkårType))
                        .map(it => it.id);

                    for (const vilkårResultatId of andreVilkårResultat) {
                        kollapsRad(vilkårResultatId);
                    }
                });
        },
    });

    function kopierVilkårFraSøkerTilBarnaHvisSøkersVilkårErVurdert() {
        const søker = behandling.personer.find(it => it.type === PersonType.SØKER);

        if (!søker) {
            throw Error('Fant ikke forventet søker på behandlingen.');
        }

        const søkerHarIkkeVurdertVilkår = behandling.personResultater
            .filter(it => it.personIdent === søker.personIdent)
            .flatMap(it => it.vilkårResultater)
            .some(it => it.resultat === Resultat.IKKE_VURDERT);

        if (søkerHarIkkeVurdertVilkår) {
            settFeilmelding('Du må vurdere alle søkers vilkår før de kan kopieres til barna.');
        } else {
            settFeilmelding(undefined);
            kopierVilkårFraSøkerTilBarna({ behandlingId: behandling.behandlingId });
        }
    }

    if (!toggles[FeatureToggle.kanGenerereBarnasVilkar]) {
        return null;
    }

    return (
        <VStack gap={'space-20'} marginBlock={'space-56 space-0'} width={'fit-content'}>
            {feilmelding && (
                <LocalAlert status={'warning'} size={'small'}>
                    <LocalAlert.Header>
                        <LocalAlert.Title>{feilmelding}</LocalAlert.Title>
                        <LocalAlert.CloseButton onClick={() => settFeilmelding(undefined)} />
                    </LocalAlert.Header>
                </LocalAlert>
            )}
            {kopierVilkårFraSøkerTilBarnaError && (
                <LocalAlert status={'error'} size={'small'}>
                    <LocalAlert.Header>
                        <LocalAlert.Title>{kopierVilkårFraSøkerTilBarnaError.message}</LocalAlert.Title>
                    </LocalAlert.Header>
                </LocalAlert>
            )}
            <div>
                <Button
                    variant={'secondary'}
                    icon={<FilesIcon title="a11y-title" fontSize="1.5rem" />}
                    onClick={kopierVilkårFraSøkerTilBarnaHvisSøkersVilkårErVurdert}
                    loading={kopierVilkårFraSøkerTilBarnaIsPending}
                >
                    Kopier vilkår fra søker til barna
                </Button>
            </div>
        </VStack>
    );
}
