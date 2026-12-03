import { lagOppgave } from '@testutils/testdata/oppgaveTestdata';
import { IdentGruppe } from '@typer/oppgave';
import { hentSortState, Sorteringsrekkefølge } from '@utils/tabell';
import { describe, expect, test } from 'vitest';

import { Sorteringsnøkkel, sorterOppgaver } from './sortering';

describe('sorterOppgaver', () => {
    test('skal sortere stigende', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', opprettetTidspunkt: '2026-10-03T08:00:00.000' }),
            lagOppgave({ id: '2', opprettetTidspunkt: '2026-10-01T08:00:00.000' }),
            lagOppgave({ id: '3', opprettetTidspunkt: '2026-10-02T08:00:00.000' }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.OPPRETTET_TIDSPUNKT);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['2', '3', '1']);
    });

    test('skal sortere synkende', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', opprettetTidspunkt: '2026-10-03T08:00:00.000' }),
            lagOppgave({ id: '2', opprettetTidspunkt: '2026-10-01T08:00:00.000' }),
            lagOppgave({ id: '3', opprettetTidspunkt: '2026-10-02T08:00:00.000' }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.SYNKENDE, Sorteringsnøkkel.OPPRETTET_TIDSPUNKT);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['1', '3', '2']);
    });

    test('skal returnere oppgavene i opprinnelig rekkefølge uten sortering', () => {
        // Arrange
        const oppgaver = [lagOppgave({ id: '2' }), lagOppgave({ id: '1' })];

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, undefined);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['2', '1']);
    });

    test('skal ikke endre rekkefølgen på listen som sendes inn', () => {
        // Arrange
        const oppgaver = [lagOppgave({ id: '1', beskrivelse: 'B' }), lagOppgave({ id: '2', beskrivelse: 'A' })];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.BESKRIVELSE);

        // Act
        sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(oppgaver.map(oppgave => oppgave.id)).toEqual(['1', '2']);
    });

    test('skal sortere på folkeregisterident', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', identer: [{ ident: '30000000000', gruppe: IdentGruppe.FOLKEREGISTERIDENT }] }),
            lagOppgave({ id: '2', identer: undefined }),
            lagOppgave({ id: '3', identer: [{ ident: '10000000000', gruppe: IdentGruppe.FOLKEREGISTERIDENT }] }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.IDENT);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['3', '1', '2']);
    });

    test('skal sortere på navn til oppgavetype', () => {
        // Arrange
        const oppgaver = [lagOppgave({ id: '1', oppgavetype: 'FREM' }), lagOppgave({ id: '2', oppgavetype: 'RETUR' })];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.OPPGAVETYPE);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['2', '1']);
    });

    test('skal sortere på navn til behandlingstema', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', behandlingstema: 'ab0096' }),
            lagOppgave({ id: '2', behandlingstema: 'ab0180' }),
            lagOppgave({ id: '3', behandlingstema: 'ab0058' }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.BEHANDLINGSTEMA);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['3', '2', '1']);
    });

    test('skal sortere på navn til behandlingstype', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', behandlingstype: 'ae0118' }),
            lagOppgave({ id: '2', behandlingstype: 'ae0161' }),
            lagOppgave({ id: '3', behandlingstype: 'ae0120' }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.BEHANDLINGSTYPE);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['3', '1', '2']);
    });

    test('skal sortere på navn til enhet', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', tildeltEnhetsnr: '4833' }),
            lagOppgave({ id: '2', tildeltEnhetsnr: '1234' }),
            lagOppgave({ id: '3', tildeltEnhetsnr: '2103' }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.TILDELT_ENHETSNR);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['2', '3', '1']);
    });

    test('skal sortere på frist for ferdigstillelse', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', fristFerdigstillelse: '2026-11-01' }),
            lagOppgave({ id: '2', fristFerdigstillelse: '' }),
            lagOppgave({ id: '3', fristFerdigstillelse: '2026-10-15' }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.FRIST_FERDIGSTILLELSE);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['3', '1', '2']);
    });

    test('skal sortere på beskrivelse', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', beskrivelse: 'Øvrig' }),
            lagOppgave({ id: '2', beskrivelse: 'Behandle sak' }),
            lagOppgave({ id: '3', beskrivelse: 'Annen sak' }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.BESKRIVELSE);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['3', '2', '1']);
    });

    test('skal sortere på prioritet etter rangering', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', prioritet: 'NORM' }),
            lagOppgave({ id: '2', prioritet: 'KRITISK' }),
            lagOppgave({ id: '3', prioritet: 'LAV' }),
            lagOppgave({ id: '4', prioritet: 'HOY' }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.PRIORITET);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['3', '1', '4', '2']);
    });

    test('skal sortere på tilordnet ressurs', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', tilordnetRessurs: 'Z200000' }),
            lagOppgave({ id: '2', tilordnetRessurs: undefined }),
            lagOppgave({ id: '3', tilordnetRessurs: 'A100000' }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.STIGENDE, Sorteringsnøkkel.TILORDNET_RESSURS);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['3', '1', '2']);
    });

    test('skal sortere oppgaver uten verdi sist også ved synkende sortering', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', tilordnetRessurs: undefined }),
            lagOppgave({ id: '2', tilordnetRessurs: 'A100000' }),
            lagOppgave({ id: '3', tilordnetRessurs: 'Z200000' }),
        ];
        const sortering = hentSortState(Sorteringsrekkefølge.SYNKENDE, Sorteringsnøkkel.TILORDNET_RESSURS);

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['3', '2', '1']);
    });
});
