import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { UtenlandskPeriodeBeløpIntervall } from '@typer/eøsPerioder';

export interface OppdaterUtenlandskPeriodeBeløpPayload {
    id: number;
    fom: string;
    tom?: string;
    barnIdenter: string[];
    beløp: string;
    valutakode?: string;
    intervall?: UtenlandskPeriodeBeløpIntervall;
    utbetalingsland?: string;
}

export async function oppdaterUtenlandskPeriodeBeløp(
    payload: OppdaterUtenlandskPeriodeBeløpPayload,
    behandlingId: BehandlingId
) {
    return apiClient.put<OppdaterUtenlandskPeriodeBeløpPayload, IBehandling>({
        data: payload,
        url: `/familie-ba-sak/api/differanseberegning/utenlandskperiodebeløp/${behandlingId}`,
    });
}

export async function slettUtenlandskPeriodeBeløp(behandlingId: BehandlingId, utenlandskPeriodeBeløpId: number) {
    return apiClient.delete<void, IBehandling>({
        url: `/familie-ba-sak/api/differanseberegning/utenlandskperiodebeløp/${behandlingId}/${utenlandskPeriodeBeløpId}`,
    });
}
