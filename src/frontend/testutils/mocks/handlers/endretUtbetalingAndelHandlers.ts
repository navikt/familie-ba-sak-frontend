import { byggSuksessRessurs } from '@navikt/familie-typer';
import type { IRestEndretUtbetalingAndel } from '@typer/utbetalingAndel';
import { HttpResponse, http } from 'msw';

export const endretUtbetalingAndelHandlers = [
    http.get<{ behandlingId: string }>('/familie-ba-sak/api/endretutbetalingandel/behandling/:behandlingId', () => {
        return HttpResponse.json(byggSuksessRessurs<IRestEndretUtbetalingAndel[]>([]));
    }),
];
