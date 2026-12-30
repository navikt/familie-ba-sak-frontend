import { byggSuksessRessurs } from '@navikt/familie-typer';
import { HttpResponse, http } from 'msw';

import { lagBehandling, lagVisningBehandling } from '../../testdata/behandlingTestdata';
import { lagManglendeMerkinger } from '../../testdata/manglendeMerkingerTestdata';
import { hentBehandlingIdFraParams } from '../parametere';

export const behandlingHandlers = [
    http.get<{ fagsakId: string }>('/familie-ba-sak/api/behandlinger/fagsak/:fagsakId', () => {
        const visningBehandling = lagVisningBehandling();
        return HttpResponse.json(byggSuksessRessurs([visningBehandling]));
    }),
    http.get<{ behandlingId: string }>('/familie-ba-sak/api/behandlinger/:behandlingId', ({ params }) => {
        const behandlingId = hentBehandlingIdFraParams(params);
        const behandling = lagBehandling({ behandlingId });
        return HttpResponse.json(byggSuksessRessurs(behandling));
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
    http.get<{ behandlingId: string }>(
        '/familie-ba-sak/api/vilkaarsvurdering/:behandlingId/manglende-merkinger',
        () => {
            return HttpResponse.json(byggSuksessRessurs(lagManglendeMerkinger()));
        }
    ),
];
