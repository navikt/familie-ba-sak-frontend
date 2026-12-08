import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandlingId } from '@hooks/useBehandlingId';
import { useOpprettVilkårResultat } from '@hooks/useOpprettVilkårResultat';
import { useQueryClient } from '@tanstack/react-query';
import { VilkårType } from '@typer/vilkår';

export function useLeggTilUtvidetVilkår() {
    const queryClient = useQueryClient();
    const behandlingId = useBehandlingId();

    const { mutate, isPending, error } = useOpprettVilkårResultat({
        onSuccess: oppdatertBehandling => {
            queryClient.setQueryData(queryKeys.behandling(oppdatertBehandling), oppdatertBehandling);
        },
    });

    const leggTilUtvidetVilkår = (personIdent: string) =>
        mutate({ behandlingId, personIdent, vilkårType: VilkårType.UTVIDET_BARNETRYGD });

    return { leggTilUtvidetVilkår, isPending, error };
}
