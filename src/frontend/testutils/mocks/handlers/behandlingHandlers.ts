import { byggSuksessRessurs } from '@navikt/familie-typer';
import { BehandlingId } from '@typer/behandling';
import { HttpResponse, http } from 'msw';

import { BehandlingTestdata } from '../../testdata/behandlingTestdata';

export const behandlingHandlers = [
    http.get<{ fagsakId: string }>('/familie-ba-sak/api/behandlinger/fagsak/:fagsakId', () => {
        return HttpResponse.json(byggSuksessRessurs([BehandlingTestdata.lagVisningBehandling()]));
    }),
    http.get<{ behandlingId: string }>('/familie-ba-sak/api/behandlinger/:behandlingId', ({ params }) => {
        const behandlingId = BehandlingId.fra(Number(params.behandlingId));
        return HttpResponse.json(byggSuksessRessurs(BehandlingTestdata.lagBehandling({ behandlingId })));
    }),
    http.get<{ behandlingId: string }>(
        '/familie-ba-sak/api/behandlinger/:behandlingId/personer-med-ugyldig-etterbetalingsperiode',
        () => {
            return HttpResponse.json(byggSuksessRessurs<string[]>([]));
        }
    ),
    http.get<{ behandlingId: string }>('/familie-ba-sak/api/behandlinger/:behandlingId/migreringsdato', () => {
        return HttpResponse.json(byggSuksessRessurs(null));
    }),
    http.get<{ behandlingId: string }>('/familie-ba-sak/api/behandlinger/:behandlingId/utbetalingsperioder', () => {
        return HttpResponse.json(byggSuksessRessurs([]));
    }),
];
