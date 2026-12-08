import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { IsoDatoString } from '@utils/dato';

export interface RegistrertSøknadstidspunkt {
    personIdent: string;
    søknadstidspunkt: IsoDatoString;
}

export async function hentRegistrerteSøknadstidspunkter(behandlingId: BehandlingId) {
    return apiClient.get<void, RegistrertSøknadstidspunkt[]>({
        url: `/familie-ba-sak/api/registrert-soknadstidspunkt-paa-person/behandling/${behandlingId}`,
    });
}
