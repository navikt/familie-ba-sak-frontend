import { queryKeys } from '@hooks/keys/queryKeys';
import { QueryClient, type QueryKey } from '@tanstack/react-query';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { ANNEN_FAGSAK_ID, FAGSAK_ID, lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { BehandlingId } from '@typer/behandling';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { queryClient as appQueryClient, registrerQueryClientLyttere } from './queryClient';

const behandlingId = BehandlingId.fra(1);
const annenBehandlingId = BehandlingId.fra(2);

describe('queryClient', () => {
    describe('registrerQueryClientLyttere', () => {
        let queryClient: QueryClient;

        function erInvalidert(queryKey: QueryKey) {
            return queryClient.getQueryState(queryKey)?.isInvalidated ?? false;
        }

        beforeEach(() => {
            queryClient = new QueryClient();
            queryClient.setQueryData(queryKeys.fagsak(FAGSAK_ID), lagFagsak({ id: FAGSAK_ID }));
            queryClient.setQueryData(queryKeys.fagsak(ANNEN_FAGSAK_ID), lagFagsak({ id: ANNEN_FAGSAK_ID }));
            queryClient.setQueryData(queryKeys.historikkinnslag(behandlingId), []);
            queryClient.setQueryData(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandlingId), []);
            queryClient.setQueryData(queryKeys.historikkinnslag(annenBehandlingId), []);
            registrerQueryClientLyttere(queryClient);
        });

        test('skal ikke invalidere noe ved første innlasting av behandlingen', async () => {
            await queryClient.query({
                queryKey: queryKeys.behandling(behandlingId),
                queryFn: () => Promise.resolve(lagBehandling({ behandlingId })),
            });

            expect(erInvalidert(queryKeys.fagsak(FAGSAK_ID))).toBe(false);
            expect(erInvalidert(queryKeys.historikkinnslag(behandlingId))).toBe(false);
            expect(erInvalidert(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandlingId))).toBe(false);
        });

        test('skal invalidere avhengige queries når behandlingen oppdateres med setQueryData', () => {
            queryClient.setQueryData(queryKeys.behandling(behandlingId), lagBehandling({ behandlingId }));
            queryClient.setQueryData(queryKeys.behandling(behandlingId), lagBehandling({ behandlingId }));

            expect(erInvalidert(queryKeys.fagsak(FAGSAK_ID))).toBe(true);
            expect(erInvalidert(queryKeys.historikkinnslag(behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.behandling(behandlingId))).toBe(false);
        });

        test('skal invalidere ved mutasjonssvar etter at behandlingen er fjernet fra cachen', async () => {
            await queryClient.query({
                queryKey: queryKeys.behandling(behandlingId),
                queryFn: () => Promise.resolve(lagBehandling({ behandlingId })),
            });
            queryClient.removeQueries({ queryKey: queryKeys.behandling(behandlingId), exact: true });

            queryClient.setQueryData(queryKeys.behandling(behandlingId), lagBehandling({ behandlingId }));

            expect(queryClient.getQueryState(queryKeys.behandling(behandlingId))?.dataUpdateCount).toBe(1);
            expect(erInvalidert(queryKeys.fagsak(FAGSAK_ID))).toBe(true);
            expect(erInvalidert(queryKeys.historikkinnslag(behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandlingId))).toBe(true);
        });

        test('skal invalidere avhengige queries når behandlingen hentes på nytt', async () => {
            const queryFn = vi.fn().mockResolvedValue(lagBehandling({ behandlingId }));
            await queryClient.query({ queryKey: queryKeys.behandling(behandlingId), queryFn });
            expect(erInvalidert(queryKeys.fagsak(FAGSAK_ID))).toBe(false);

            await queryClient.query({ queryKey: queryKeys.behandling(behandlingId), queryFn, staleTime: 0 });

            expect(queryFn).toHaveBeenCalledTimes(2);
            expect(erInvalidert(queryKeys.fagsak(FAGSAK_ID))).toBe(true);
            expect(erInvalidert(queryKeys.historikkinnslag(behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.behandling(behandlingId))).toBe(false);
        });

        test('skal ikke invalidere queries for andre fagsaker eller behandlinger', () => {
            queryClient.setQueryData(queryKeys.behandling(behandlingId), lagBehandling({ behandlingId }));
            queryClient.setQueryData(queryKeys.behandling(behandlingId), lagBehandling({ behandlingId }));

            expect(erInvalidert(queryKeys.fagsak(ANNEN_FAGSAK_ID))).toBe(false);
            expect(erInvalidert(queryKeys.historikkinnslag(annenBehandlingId))).toBe(false);
        });

        test('skal ikke reagere på oppdateringer av underliggende behandlingsnøkler', () => {
            queryClient.setQueryData(queryKeys.historikkinnslag(behandlingId), []);
            queryClient.setQueryData(queryKeys.historikkinnslag(behandlingId), []);

            expect(erInvalidert(queryKeys.fagsak(FAGSAK_ID))).toBe(false);
            expect(erInvalidert(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandlingId))).toBe(false);
        });
    });

    describe('queryClient oppsett', () => {
        afterEach(() => {
            appQueryClient.clear();
        });

        test('skal ha registrert lytterne', () => {
            appQueryClient.setQueryData(queryKeys.historikkinnslag(behandlingId), []);
            appQueryClient.setQueryData(queryKeys.behandling(behandlingId), lagBehandling({ behandlingId }));
            appQueryClient.setQueryData(queryKeys.behandling(behandlingId), lagBehandling({ behandlingId }));

            expect(appQueryClient.getQueryState(queryKeys.historikkinnslag(behandlingId))?.isInvalidated).toBe(true);
        });
    });
});
