import { useBehandling } from '@hooks/useBehandling';
import { mapFraRestPersonResultatTilPersonResultat } from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/utils';
import { useMemo } from 'react';

/** Vilkårsvurderingen for personmenyen, som ligger utenfor VilkårsvurderingProvider inne i steget. */
export function useVilkårsvurderingFraBehandling() {
    const behandling = useBehandling();
    return useMemo(
        () => mapFraRestPersonResultatTilPersonResultat(behandling.personResultater, behandling.personer),
        [behandling]
    );
}
