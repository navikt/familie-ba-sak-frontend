import { byggSuksessRessurs } from '@navikt/familie-typer';
import { lagFagsakDeltager } from '@testutils/testdata/fagsakDeltagerTestdata';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { HttpResponse, http } from 'msw';
import { lagVisningBehandling } from '../../testdata/behandlingTestdata';
import { hentFagsakIdFraParams } from '../parametere';

export const fagsakHandlers = [
    http.get<{ fagsakId: string }>('/familie-ba-sak/api/fagsaker/minimal/:fagsakId', ({ params }) => {
        const fagsak = lagFagsak({ id: hentFagsakIdFraParams(params) });
        return HttpResponse.json(byggSuksessRessurs(fagsak));
    }),
    http.get('/familie-ba-sak/api/fagsaker/:fagsakId/gjeldende-utbetalingsperioder', () => {
        return HttpResponse.json(byggSuksessRessurs([]));
    }),
    http.post<never, { personIdent: string }>(
        '/familie-ba-sak/api/fagsaker/hent-fagsaker-paa-person',
        async ({ request }) => {
            const payload = await request.json();
            const fagsak = lagFagsak({
                søkerFødselsnummer: payload.personIdent,
                behandlinger: [lagVisningBehandling()],
            });
            return HttpResponse.json(byggSuksessRessurs([fagsak]));
        }
    ),
    http.post<never, { personIdent: string }>('/familie-ba-sak/api/fagsaker/sok', async ({ request }) => {
        const payload = await request.json();
        const fagsakDeltager = lagFagsakDeltager({ ident: payload.personIdent });
        return HttpResponse.json(byggSuksessRessurs([fagsakDeltager]));
    }),
];
