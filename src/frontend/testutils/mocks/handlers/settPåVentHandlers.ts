import { byggSuksessRessurs } from '@navikt/familie-typer';
import { HttpResponse, http } from 'msw';

export const settPåVentHandlers = [
    http.get<{ behandlingId: string }>(encodeURI('/familie-ba-sak/api/sett-på-vent/behandling/:behandlingId'), () => {
        return HttpResponse.json(byggSuksessRessurs(null));
    }),
];
