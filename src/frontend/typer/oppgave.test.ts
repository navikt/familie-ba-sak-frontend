import { lagOppgave } from '@testutils/testdata/oppgaveTestdata';
import {
    hentBehandlingstemanavn,
    hentBehandlingstypenavn,
    hentEnhetsnavn,
    hentFolkeregisterident,
    hentOppgavetypenavn,
    hentPrioritetsnavn,
    IdentGruppe,
} from '@typer/oppgave';
import { describe, expect, test } from 'vitest';

describe('oppgave', () => {
    describe('hentBehandlingstypenavn', () => {
        test('skal returnere navn for kjent behandlingstype', () => {
            // Arrange
            const oppgave = lagOppgave({ behandlingstype: 'ae0120' });

            // Act
            const navn = hentBehandlingstypenavn(oppgave);

            // Assert
            expect(navn).toBe('EØS');
        });

        test('skal returnere behandlingstypen hvis den er ukjent', () => {
            // Arrange
            const oppgave = lagOppgave({ behandlingstype: 'ukjent' });

            // Act
            const navn = hentBehandlingstypenavn(oppgave);

            // Assert
            expect(navn).toBe('ukjent');
        });

        test('skal returnere "Ikke satt" hvis behandlingstype mangler', () => {
            // Arrange
            const oppgave = lagOppgave({ behandlingstype: '' });

            // Act
            const navn = hentBehandlingstypenavn(oppgave);

            // Assert
            expect(navn).toBe('Ikke satt');
        });
    });

    describe('hentOppgavetypenavn', () => {
        test('skal returnere navn for kjent oppgavetype', () => {
            // Arrange
            const oppgave = lagOppgave({ oppgavetype: 'JFR' });

            // Act
            const navn = hentOppgavetypenavn(oppgave);

            // Assert
            expect(navn).toBe('Journalføring');
        });

        test('skal returnere oppgavetypen hvis den er ukjent', () => {
            // Arrange
            const oppgave = lagOppgave({ oppgavetype: 'ukjent' });

            // Act
            const navn = hentOppgavetypenavn(oppgave);

            // Assert
            expect(navn).toBe('ukjent');
        });

        test('skal returnere "Ukjent" hvis oppgavetype mangler', () => {
            // Arrange
            const oppgave = lagOppgave({ oppgavetype: '' });

            // Act
            const navn = hentOppgavetypenavn(oppgave);

            // Assert
            expect(navn).toBe('Ukjent');
        });
    });

    describe('hentBehandlingstemanavn', () => {
        test('skal returnere navn for kjent behandlingstema', () => {
            // Arrange
            const oppgave = lagOppgave({ behandlingstema: 'ab0180' });

            // Act
            const navn = hentBehandlingstemanavn(oppgave);

            // Assert
            expect(navn).toBe('Ordinær');
        });

        test('skal returnere behandlingstemaet hvis det er ukjent', () => {
            // Arrange
            const oppgave = lagOppgave({ behandlingstema: 'ukjent' });

            // Act
            const navn = hentBehandlingstemanavn(oppgave);

            // Assert
            expect(navn).toBe('ukjent');
        });

        test('skal returnere "Ikke satt" hvis behandlingstema mangler', () => {
            // Arrange
            const oppgave = lagOppgave({ behandlingstema: '' });

            // Act
            const navn = hentBehandlingstemanavn(oppgave);

            // Assert
            expect(navn).toBe('Ikke satt');
        });
    });

    describe('hentPrioritetsnavn', () => {
        test('skal returnere navn for kjent prioritet', () => {
            // Arrange
            const oppgave = lagOppgave({ prioritet: 'HOY' });

            // Act
            const navn = hentPrioritetsnavn(oppgave);

            // Assert
            expect(navn).toBe('Høy');
        });

        test('skal returnere prioriteten hvis den er ukjent', () => {
            // Arrange
            const oppgave = lagOppgave({ prioritet: 'ukjent' });

            // Act
            const navn = hentPrioritetsnavn(oppgave);

            // Assert
            expect(navn).toBe('ukjent');
        });

        test('skal returnere "Ukjent" hvis prioritet mangler', () => {
            // Arrange
            const oppgave = lagOppgave({ prioritet: '' });

            // Act
            const navn = hentPrioritetsnavn(oppgave);

            // Assert
            expect(navn).toBe('Ukjent');
        });
    });

    describe('hentEnhetsnavn', () => {
        test('skal returnere navn for kjent enhet', () => {
            // Arrange
            const oppgave = lagOppgave({ tildeltEnhetsnr: '4820' });

            // Act
            const navn = hentEnhetsnavn(oppgave);

            // Assert
            expect(navn).toBe('4820 Vadsø');
        });

        test('skal returnere enhetsnummeret hvis enheten er ukjent', () => {
            // Arrange
            const oppgave = lagOppgave({ tildeltEnhetsnr: '1234' });

            // Act
            const navn = hentEnhetsnavn(oppgave);

            // Assert
            expect(navn).toBe('1234');
        });

        test('skal returnere "Ukjent" hvis enhet mangler', () => {
            // Arrange
            const oppgave = lagOppgave({ tildeltEnhetsnr: '' });

            // Act
            const navn = hentEnhetsnavn(oppgave);

            // Assert
            expect(navn).toBe('Ukjent');
        });
    });

    describe('hentFolkeregisterident', () => {
        test('skal returnere folkeregisterident blant flere identer', () => {
            // Arrange
            const oppgave = lagOppgave({
                identer: [
                    { ident: '1234567891011', gruppe: IdentGruppe.AKTOERID },
                    { ident: '12345678910', gruppe: IdentGruppe.FOLKEREGISTERIDENT },
                ],
            });

            // Act
            const ident = hentFolkeregisterident(oppgave);

            // Assert
            expect(ident).toBe('12345678910');
        });

        test('skal returnere undefined hvis oppgaven ikke har folkeregisterident', () => {
            // Arrange
            const oppgave = lagOppgave({ identer: [{ ident: '1234567891011', gruppe: IdentGruppe.AKTOERID }] });

            // Act
            const ident = hentFolkeregisterident(oppgave);

            // Assert
            expect(ident).toBeUndefined();
        });

        test('skal returnere undefined hvis oppgaven mangler identer', () => {
            // Arrange
            const oppgave = lagOppgave({ identer: undefined });

            // Act
            const ident = hentFolkeregisterident(oppgave);

            // Assert
            expect(ident).toBeUndefined();
        });
    });
});
