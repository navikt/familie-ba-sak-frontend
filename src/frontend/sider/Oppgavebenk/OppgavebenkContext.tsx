import { useSaksbehandler } from '@hooks/useSaksbehandler';
import { useHttp } from '@navikt/familie-http';
import type { Ressurs } from '@navikt/familie-typer';
import { byggFeiletRessurs, byggHenterRessurs, byggTomRessurs, RessursStatus } from '@navikt/familie-typer';
import type { IFinnOppgaveRequest, IHentOppgaveDto, IOppgave } from '@typer/oppgave';
import { SaksbehandlerFilter } from '@typer/oppgave';
import type { AxiosError } from 'axios';
import type { PropsWithChildren } from 'react';
import { createContext, useContext, useState } from 'react';

import type { Filterverdier } from './filterverdier';

export const oppgaveSideLimit = 15;

const maksAntallOppgaver = 150;

interface OppgavebenkContextValue {
    hentOppgaver: (verdier: Filterverdier) => Promise<void>;
    oppgaver: Ressurs<IHentOppgaveDto>;
    oppdaterOppgave: (oppgave: IOppgave) => void;
}

const OppgavebenkContext = createContext<OppgavebenkContextValue | undefined>(undefined);

export const OppgavebenkProvider = (props: PropsWithChildren) => {
    const saksbehandler = useSaksbehandler();
    const { request } = useHttp();

    const [oppgaver, settOppgaver] = useState<Ressurs<IHentOppgaveDto>>(byggTomRessurs<IHentOppgaveDto>());

    const oppdaterOppgave = (oppdatertOppgave: IOppgave) => {
        if (oppgaver.status === RessursStatus.SUKSESS) {
            const nyOppgaveliste = oppgaver.data.oppgaver.map(oppgave => {
                if (oppdatertOppgave.id === oppgave.id) {
                    return oppdatertOppgave;
                } else {
                    return oppgave;
                }
            });
            settOppgaver({
                status: oppgaver.status,
                data: {
                    ...oppgaver.data,
                    oppgaver: nyOppgaveliste,
                },
            });
        }
    };

    const hentOppgaver = (verdier: Filterverdier) => {
        settOppgaver(byggHenterRessurs());

        const erstattAlleMedUndefined = (filter: string) => (filter === 'ALLE' ? undefined : filter);
        let tildeltRessurs: boolean | undefined;
        switch (verdier.saksbehandler) {
            case SaksbehandlerFilter.FORDELTE:
                tildeltRessurs = true;
                break;
            case SaksbehandlerFilter.UFORDELTE:
                tildeltRessurs = false;
                break;
            default:
                tildeltRessurs = undefined;
        }

        const finnOppgaveRequest: IFinnOppgaveRequest = {
            behandlingstema: erstattAlleMedUndefined(verdier.behandlingstema),
            behandlingstype: erstattAlleMedUndefined(verdier.behandlingstype),
            oppgavetype: erstattAlleMedUndefined(verdier.oppgavetype),
            enhet: erstattAlleMedUndefined(verdier.enhet)?.replace('E', ''),
            tilordnetRessurs:
                verdier.saksbehandler === SaksbehandlerFilter.INNLOGGET ? saksbehandler.navIdent : undefined,
            tildeltRessurs,
            opprettetFomTidspunkt: verdier.registrertDato ? `${verdier.registrertDato}T00:00:00.000` : undefined,
            opprettetTomTidspunkt: verdier.registrertDato ? `${verdier.registrertDato}T23:59:59.999` : undefined,
            fristFomDato: verdier.frist || undefined,
            fristTomDato: verdier.frist || undefined,
            limit: maksAntallOppgaver,
            offset: 0,
        };

        return request<IFinnOppgaveRequest, IHentOppgaveDto>({
            data: finnOppgaveRequest,
            method: 'POST',
            url: `/familie-ba-sak/api/oppgave/hent-oppgaver`,
        })
            .then((oppgaverRes: Ressurs<IHentOppgaveDto>) => {
                settOppgaver(oppgaverRes);
            })
            .catch((_error: AxiosError) => {
                settOppgaver(byggFeiletRessurs('Ukjent ved innhenting av oppgaver'));
            });
    };

    return (
        <OppgavebenkContext.Provider
            value={{
                hentOppgaver,
                oppgaver,
                oppdaterOppgave,
            }}
        >
            {props.children}
        </OppgavebenkContext.Provider>
    );
};

export const useOppgavebenkContext = () => {
    const context = useContext(OppgavebenkContext);
    if (context === undefined) {
        throw new Error('useOppgavebenkContext må brukes innenfor en OppgavebenkProvider');
    }
    return context;
};
