import { RessursStatus } from '@api/client/apiClient';
import { queryKeys } from '@hooks/keys/queryKeys';
import { byggSuksessRessurs } from '@navikt/familie-typer';
import type { QueryClient } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { server } from '@testutils/mocks/node';
import { lagDataForManuellJournalføring } from '@testutils/testdata/manuellJournalføringTestdata';
import { lagOppgave } from '@testutils/testdata/oppgaveTestdata';
import { lagTestQueryClient, TestProviders } from '@testutils/testrender';
import type { IDataForManuellJournalføring } from '@typer/manuell-journalføring';
import { HttpResponse, http } from 'msw';
import type { PropsWithChildren } from 'react';
import { describe, expect, test } from 'vitest';
import { useHentDataForManuellJournalføring } from './useHentDataForManuellJournalføring';

interface RenderOptions {
    oppgaveId: string | undefined;
    queryClient?: QueryClient;
}

function renderUseHentDataForManuellJournalføring({ oppgaveId, queryClient = lagTestQueryClient() }: RenderOptions) {
    const wrapper = ({ children }: PropsWithChildren) => (
        <TestProviders queryClient={queryClient}>{children}</TestProviders>
    );

    return renderHook(({ oppgaveId }) => useHentDataForManuellJournalføring(oppgaveId), {
        initialProps: { oppgaveId },
        wrapper,
    });
}

function mockHentDataForManuellJournalføring(dataForManuellJournalføring: IDataForManuellJournalføring) {
    server.use(
        http.get(`/familie-ba-sak/api/oppgave/${dataForManuellJournalføring.oppgave.id}`, () =>
            HttpResponse.json(byggSuksessRessurs(dataForManuellJournalføring))
        )
    );
}

const dataForManuellJournalføring = lagDataForManuellJournalføring();
const oppgaveId = dataForManuellJournalføring.oppgave.id;

describe('useHentDataForManuellJournalføring', () => {
    test('skal hente journalføringsdata når oppgave-ID finnes', async () => {
        const queryClient = lagTestQueryClient();
        const queryKey = queryKeys.dataForManuellJournalføring(oppgaveId);

        mockHentDataForManuellJournalføring(dataForManuellJournalføring);

        const { result } = renderUseHentDataForManuellJournalføring({ oppgaveId, queryClient });

        await waitFor(() => expect(result.current.isSuccess).toBe(true));

        expect(result.current.data).toEqual(dataForManuellJournalføring);
        expect(queryClient.getQueryData(queryKey)).toEqual(dataForManuellJournalføring);
    });

    test('skal ikke hente journalføringsdata uten oppgave-ID', () => {
        const { result } = renderUseHentDataForManuellJournalføring({ oppgaveId: undefined });

        expect(result.current.isPending).toBe(true);
        expect(result.current.fetchStatus).toBe('idle');
    });

    test('skal sette feiltilstand når oppslaget feiler', async () => {
        server.use(
            http.get(`/familie-ba-sak/api/oppgave/${oppgaveId}`, () =>
                HttpResponse.json({
                    status: RessursStatus.FEILET,
                    melding: 'Intern feilmelding',
                    frontendFeilmelding: 'Kunne ikke hente oppgaven',
                })
            )
        );

        const { result } = renderUseHentDataForManuellJournalføring({ oppgaveId });

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Kunne ikke hente oppgaven');
    });

    test('skal hente nye data når oppgave-ID endres', async () => {
        const queryClient = lagTestQueryClient();
        const nesteOppgave = lagOppgave({ id: '2' });
        const nesteData = lagDataForManuellJournalføring({ oppgave: nesteOppgave });

        mockHentDataForManuellJournalføring(dataForManuellJournalføring);
        mockHentDataForManuellJournalføring(nesteData);

        const { result, rerender } = renderUseHentDataForManuellJournalføring({ oppgaveId, queryClient });

        await waitFor(() => expect(result.current.data).toEqual(dataForManuellJournalføring));

        rerender({ oppgaveId: nesteOppgave.id });

        await waitFor(() => expect(result.current.data).toEqual(nesteData));

        expect(queryClient.getQueryData(queryKeys.dataForManuellJournalføring(oppgaveId))).toEqual(
            dataForManuellJournalføring
        );
        expect(queryClient.getQueryData(queryKeys.dataForManuellJournalføring(nesteOppgave.id))).toEqual(nesteData);
    });
});
