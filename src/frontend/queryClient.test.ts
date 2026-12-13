import { queryKeys } from '@hooks/keys/queryKeys';
import { QueryClient, type QueryKey } from '@tanstack/react-query';
import { ANNEN_BEHANDLING_ID, BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { ANNEN_FAGSAK_ID, FAGSAK_ID, lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { queryClient as appQueryClient, registrerQueryClientLyttere } from './queryClient';

const fagsak = lagFagsak({ id: FAGSAK_ID });
const annenFagsak = lagFagsak({ id: ANNEN_FAGSAK_ID });
const behandling = lagBehandling({ behandlingId: BEHANDLING_ID, fagsakId: fagsak.id });
const annenBehandling = lagBehandling({ behandlingId: ANNEN_BEHANDLING_ID, fagsakId: annenFagsak.id });

describe('queryClient', () => {
    describe('registrerQueryClientLyttere', () => {
        let queryClient: QueryClient;

        function erInvalidert(queryKey: QueryKey) {
            return queryClient.getQueryState(queryKey)?.isInvalidated ?? false;
        }

        beforeEach(() => {
            queryClient = new QueryClient({
                defaultOptions: {
                    queries: {
                        gcTime: Number.POSITIVE_INFINITY,
                    },
                    mutations: {
                        gcTime: Number.POSITIVE_INFINITY,
                    },
                },
            });
            queryClient.setQueryData(queryKeys.fagsak(fagsak.id), fagsak);
            queryClient.setQueryData(queryKeys.fagsak(annenFagsak.id), annenFagsak);
            queryClient.setQueryData(queryKeys.historikkinnslag(behandling.behandlingId), []);
            queryClient.setQueryData(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandling.behandlingId), []);
            queryClient.setQueryData(queryKeys.utbetalingsperioder(behandling.behandlingId), []);
            queryClient.setQueryData(queryKeys.historikkinnslag(annenBehandling.behandlingId), []);
            registrerQueryClientLyttere(queryClient);
        });

        test('skal ikke invalidere noe ved første innlasting av behandlingen', async () => {
            await queryClient.query({
                queryKey: queryKeys.behandling(behandling.behandlingId),
                queryFn: () => Promise.resolve(behandling),
            });

            expect(erInvalidert(queryKeys.fagsak(fagsak.id))).toBe(false);
            expect(erInvalidert(queryKeys.historikkinnslag(behandling.behandlingId))).toBe(false);
            expect(erInvalidert(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandling.behandlingId))).toBe(
                false
            );
            expect(erInvalidert(queryKeys.utbetalingsperioder(behandling.behandlingId))).toBe(false);
        });

        test('skal invalidere avhengige queries når behandlingen oppdateres med setQueryData', () => {
            queryClient.setQueryData(queryKeys.behandling(behandling.behandlingId), behandling);
            queryClient.setQueryData(queryKeys.behandling(behandling.behandlingId), behandling);

            expect(erInvalidert(queryKeys.fagsak(fagsak.id))).toBe(true);
            expect(erInvalidert(queryKeys.historikkinnslag(behandling.behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandling.behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.utbetalingsperioder(behandling.behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.behandling(behandling.behandlingId))).toBe(false);
        });

        test('skal invalidere ved mutasjonssvar etter at behandlingen er fjernet fra cachen', async () => {
            await queryClient.query({
                queryKey: queryKeys.behandling(behandling.behandlingId),
                queryFn: () => Promise.resolve(behandling),
            });
            queryClient.removeQueries({ queryKey: queryKeys.behandling(behandling.behandlingId), exact: true });

            queryClient.setQueryData(queryKeys.behandling(behandling.behandlingId), behandling);

            expect(queryClient.getQueryState(queryKeys.behandling(behandling.behandlingId))?.dataUpdateCount).toBe(1);
            expect(erInvalidert(queryKeys.fagsak(fagsak.id))).toBe(true);
            expect(erInvalidert(queryKeys.historikkinnslag(behandling.behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandling.behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.utbetalingsperioder(behandling.behandlingId))).toBe(true);
        });

        test('skal invalidere avhengige queries når behandlingen hentes på nytt', async () => {
            const queryFn = vi.fn().mockResolvedValue(behandling);
            await queryClient.query({ queryKey: queryKeys.behandling(behandling.behandlingId), queryFn });
            expect(erInvalidert(queryKeys.fagsak(fagsak.id))).toBe(false);

            await queryClient.query({ queryKey: queryKeys.behandling(behandling.behandlingId), queryFn, staleTime: 0 });

            expect(queryFn).toHaveBeenCalledTimes(2);
            expect(erInvalidert(queryKeys.fagsak(fagsak.id))).toBe(true);
            expect(erInvalidert(queryKeys.historikkinnslag(behandling.behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandling.behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.utbetalingsperioder(behandling.behandlingId))).toBe(true);
            expect(erInvalidert(queryKeys.behandling(behandling.behandlingId))).toBe(false);
        });

        test('skal ikke invalidere queries for andre fagsaker eller behandlinger', () => {
            queryClient.setQueryData(queryKeys.behandling(behandling.behandlingId), behandling);
            queryClient.setQueryData(queryKeys.behandling(behandling.behandlingId), behandling);

            expect(erInvalidert(queryKeys.fagsak(annenFagsak.id))).toBe(false);
            expect(erInvalidert(queryKeys.historikkinnslag(annenBehandling.behandlingId))).toBe(false);
        });

        test('skal ikke reagere på oppdateringer av underliggende behandlingsnøkler', () => {
            queryClient.setQueryData(queryKeys.historikkinnslag(behandling.behandlingId), []);
            queryClient.setQueryData(queryKeys.historikkinnslag(behandling.behandlingId), []);

            expect(erInvalidert(queryKeys.fagsak(fagsak.id))).toBe(false);
            expect(erInvalidert(queryKeys.personerMedUgyldigEtterbetalingsperiode(behandling.behandlingId))).toBe(
                false
            );
            expect(erInvalidert(queryKeys.utbetalingsperioder(behandling.behandlingId))).toBe(false);
        });
    });

    describe('queryClient oppsett', () => {
        afterEach(() => {
            appQueryClient.clear();
        });

        test('skal ha registrert lytterne', () => {
            appQueryClient.setQueryData(queryKeys.historikkinnslag(behandling.behandlingId), []);
            appQueryClient.setQueryData(queryKeys.behandling(behandling.behandlingId), behandling);
            appQueryClient.setQueryData(queryKeys.behandling(behandling.behandlingId), behandling);

            expect(
                appQueryClient.getQueryState(queryKeys.historikkinnslag(behandling.behandlingId))?.isInvalidated
            ).toBe(true);
        });
    });
});
