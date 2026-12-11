import { type MutationKey, QueryClient } from '@tanstack/react-query';
import { ANNEN_BEHANDLING_ID, BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { ANNEN_FAGSAK_ID, FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { describe, expect, test } from 'vitest';

import { mutationKeys } from './mutationKeys';

const id = 1;
const annenId = 2;

const nøkler: Record<keyof typeof mutationKeys, MutationKey[]> = {
    // Frittstående
    hentFagsakPåPerson: [mutationKeys.hentFagsakPåPerson()],
    hentFagsakerPåPerson: [mutationKeys.hentFagsakerPåPerson()],
    slettBrevmottaker: [mutationKeys.slettBrevmottaker()],
    slettVilkårResultat: [mutationKeys.slettVilkårResultat()],
    opprettForhåndsvisbarTilbakekrevingVarselbrevPdf: [mutationKeys.opprettForhåndsvisbarTilbakekrevingVarselbrevPdf()],

    // Fagsak
    forhåndsvisBrevPåFagsak: [
        mutationKeys.forhåndsvisBrevPåFagsak(FAGSAK_ID),
        mutationKeys.forhåndsvisBrevPåFagsak(ANNEN_FAGSAK_ID),
    ],
    sendInformasjonsbrev: [
        mutationKeys.sendInformasjonsbrev(FAGSAK_ID),
        mutationKeys.sendInformasjonsbrev(ANNEN_FAGSAK_ID),
    ],

    // Behandling
    opprettSammensattKontrollsak: [
        mutationKeys.opprettSammensattKontrollsak(BEHANDLING_ID),
        mutationKeys.opprettSammensattKontrollsak(ANNEN_BEHANDLING_ID),
    ],
    slettSammensattKontrollsak: [
        mutationKeys.slettSammensattKontrollsak(BEHANDLING_ID),
        mutationKeys.slettSammensattKontrollsak(ANNEN_BEHANDLING_ID),
    ],

    // Vedtaksperiode
    oppdaterVedtaksperiodeMedBegrunnelser: [
        mutationKeys.oppdaterVedtaksperiodeMedBegrunnelser(id),
        mutationKeys.oppdaterVedtaksperiodeMedBegrunnelser(annenId),
    ],
    oppdaterVedtaksperiodeMedFritekster: [
        mutationKeys.oppdaterVedtaksperiodeMedFritekster(id),
        mutationKeys.oppdaterVedtaksperiodeMedFritekster(annenId),
    ],

    // Endret utbetaling
    oppdaterEndretUtbetalingAndel: [
        mutationKeys.oppdaterEndretUtbetalingAndel(id),
        mutationKeys.oppdaterEndretUtbetalingAndel(annenId),
    ],
    slettEndretUtbetalingAndel: [
        mutationKeys.slettEndretUtbetalingAndel(id),
        mutationKeys.slettEndretUtbetalingAndel(annenId),
    ],

    // Refusjon EØS
    slettRefusjonEøs: [mutationKeys.slettRefusjonEøs(id), mutationKeys.slettRefusjonEøs(annenId)],

    // Feilutbetalt valuta
    slettFeilutbetaltValuta: [mutationKeys.slettFeilutbetaltValuta(id), mutationKeys.slettFeilutbetaltValuta(annenId)],
};

describe('mutationKeys', () => {
    test.each(Object.entries(nøkler))('skal kun finne egne mutasjoner for %s', (_, nøklerForOperasjon) => {
        // Arrange
        const queryClient = new QueryClient({
            defaultOptions: {
                queries: {
                    gcTime: Number.POSITIVE_INFINITY,
                },
                mutations: {
                    gcTime: Number.POSITIVE_INFINITY,
                },
            },
        });

        const mutasjoner = new Map(
            Object.values(nøkler)
                .flat()
                .map(mutationKey => [mutationKey, queryClient.getMutationCache().build(queryClient, { mutationKey })])
        );

        // Act & Assert
        for (const mutationKey of nøklerForOperasjon) {
            expect(queryClient.getMutationCache().findAll({ mutationKey })).toEqual([mutasjoner.get(mutationKey)]);
        }
    });
});
