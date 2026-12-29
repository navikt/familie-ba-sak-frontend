import { lagOppgave } from '@testutils/testdata/oppgaveTestdata';
import { IdentGruppe } from '@typer/oppgave';
import { LocalStorage, LocalStorageKeyFactory } from '@utils/localStorage';
import { afterEach, describe, expect, test } from 'vitest';

import {
    erSorteringsnøkkel,
    harSorteringIURL,
    hentSortering,
    hentSorteringFraURL,
    lagreSorteringILocalStorage,
    type Oppgavesortering,
    Sorteringsnøkkel,
    STANDARDSORTERING,
    settSorteringISøkeparametere,
    sorterOppgaver,
} from './sortering';

describe('sorterOppgaver', () => {
    test('skal sortere stigende', () => {
        // Arrange
        const oppgaver = [
            lagOppgave({ id: '1', opprettetTidspunkt: '2026-10-03T08:00:00.000' }),
            lagOppgave({ id: '2', opprettetTidspunkt: '2026-10-01T08:00:00.000' }),
            lagOppgave({ id: '3', opprettetTidspunkt: '2026-10-02T08:00:00.000' }),
        ];
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.REGISTRERT_DATO, direction: 'ascending' };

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
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.REGISTRERT_DATO, direction: 'descending' };

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['1', '3', '2']);
    });

    test('skal ikke endre rekkefølgen på listen som sendes inn', () => {
        // Arrange
        const oppgaver = [lagOppgave({ id: '1', beskrivelse: 'B' }), lagOppgave({ id: '2', beskrivelse: 'A' })];
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.BESKRIVELSE, direction: 'ascending' };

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
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.BRUKER, direction: 'ascending' };

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['3', '1', '2']);
    });

    test('skal sortere på navn til oppgavetype', () => {
        // Arrange
        const oppgaver = [lagOppgave({ id: '1', oppgavetype: 'FREM' }), lagOppgave({ id: '2', oppgavetype: 'RETUR' })];
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.OPPGAVETYPE, direction: 'ascending' };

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
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.BEHANDLINGSTEMA, direction: 'ascending' };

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
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.BEHANDLINGSTYPE, direction: 'ascending' };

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
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.ENHET, direction: 'ascending' };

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
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.FRIST, direction: 'ascending' };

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
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.BESKRIVELSE, direction: 'ascending' };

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
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.PRIORITET, direction: 'ascending' };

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
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.SAKSBEHANDLER, direction: 'ascending' };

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
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.SAKSBEHANDLER, direction: 'descending' };

        // Act
        const sorterteOppgaver = sorterOppgaver(oppgaver, sortering);

        // Assert
        expect(sorterteOppgaver.map(oppgave => oppgave.id)).toEqual(['3', '2', '1']);
    });
});

describe('settSorteringISøkeparametere', () => {
    test('skal legge sortering som ikke er standard i URL-en', () => {
        // Arrange
        const searchParams = new URLSearchParams('enhet=E4812');
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.FRIST, direction: 'descending' };

        // Act
        settSorteringISøkeparametere(searchParams, sortering);

        // Assert
        expect(searchParams.toString()).toBe('enhet=E4812&sortering=frist&retning=synkende');
        expect(hentSorteringFraURL(searchParams)).toEqual(sortering);
    });

    test('skal fjerne standardsorteringen fra URL-en', () => {
        // Arrange
        const searchParams = new URLSearchParams('enhet=E4812&sortering=frist&retning=synkende');

        // Act
        settSorteringISøkeparametere(searchParams, STANDARDSORTERING);

        // Assert
        expect(searchParams.toString()).toBe('enhet=E4812');
    });
});

describe('erSorteringsnøkkel', () => {
    test.each(Object.values(Sorteringsnøkkel))('skal godta sorteringsnøkkelen "%s"', sorteringsnøkkel => {
        // Act
        const erGyldig = erSorteringsnøkkel(sorteringsnøkkel);

        // Assert
        expect(erGyldig).toBe(true);
    });

    test.each(['opprettetTidspunkt', 'FRIST', '', null, undefined, 1])('skal avvise "%s"', verdi => {
        // Act
        const erGyldig = erSorteringsnøkkel(verdi);

        // Assert
        expect(erGyldig).toBe(false);
    });
});

describe('hentSorteringFraURL', () => {
    test('skal hente sorteringen fra URL-en', () => {
        // Arrange
        const searchParams = new URLSearchParams('sortering=enhet&retning=stigende');

        // Act
        const sortering = hentSorteringFraURL(searchParams);

        // Assert
        expect(sortering).toEqual({ orderBy: Sorteringsnøkkel.ENHET, direction: 'ascending' });
    });

    test.each([
        '',
        'sortering=frist',
        'retning=synkende',
        'sortering=ukjent&retning=synkende',
        'sortering=frist&retning=descending',
        'sortering=frist&retning=ukjent',
    ])('skal ikke gi sortering når søkeparameterne er mangelfulle eller ugyldige: "%s"', søkeparametere => {
        // Arrange
        const searchParams = new URLSearchParams(søkeparametere);

        // Act
        const sortering = hentSorteringFraURL(searchParams);

        // Assert
        expect(sortering).toBeUndefined();
    });
});

describe('harSorteringIURL', () => {
    test('skal gi true når URL-en har gyldig sortering', () => {
        // Arrange
        const searchParams = new URLSearchParams('sortering=frist&retning=synkende');

        // Act
        const harSortering = harSorteringIURL(searchParams);

        // Assert
        expect(harSortering).toBe(true);
    });

    test.each(['sortering=ukjent&retning=synkende', 'sortering=frist', 'retning=synkende'])(
        'skal gi true når URL-en har sortering, også ugyldig: "%s"',
        søkeparametere => {
            // Arrange
            const searchParams = new URLSearchParams(søkeparametere);

            // Act
            const harSortering = harSorteringIURL(searchParams);

            // Assert
            expect(harSortering).toBe(true);
        }
    );

    test('skal gi false når URL-en bare har filterverdier', () => {
        // Arrange
        const searchParams = new URLSearchParams('enhet=E4812');

        // Act
        const harSortering = harSorteringIURL(searchParams);

        // Assert
        expect(harSortering).toBe(false);
    });
});

describe('lagreSorteringILocalStorage', () => {
    afterEach(() => {
        LocalStorage.remove(LocalStorageKeyFactory.oppgavesortering());
    });

    test('skal lagre sorteringen med norsk retning', () => {
        // Arrange
        const sortering: Oppgavesortering = { orderBy: Sorteringsnøkkel.FRIST, direction: 'descending' };

        // Act
        lagreSorteringILocalStorage(sortering);

        // Assert
        expect(LocalStorage.get(LocalStorageKeyFactory.oppgavesortering())).toBe(
            JSON.stringify({ sortering: 'frist', retning: 'synkende' })
        );
    });
});

describe('hentSortering', () => {
    afterEach(() => {
        LocalStorage.remove(LocalStorageKeyFactory.oppgavesortering());
    });

    test('skal bruke sorteringen i URL-en foran sorteringen i localStorage', () => {
        // Arrange
        lagreSorteringILocalStorage({ orderBy: Sorteringsnøkkel.ENHET, direction: 'ascending' });
        const searchParams = new URLSearchParams('enhet=E4812&sortering=frist&retning=synkende');

        // Act
        const sortering = hentSortering(searchParams);

        // Assert
        expect(sortering).toEqual({ orderBy: Sorteringsnøkkel.FRIST, direction: 'descending' });
    });

    test.each(['enhet=E4812', 'sortering=ukjent&retning=synkende'])(
        'skal bruke standardsorteringen når URL-en har tilstand, men ikke gyldig sortering: "%s"',
        søkeparametere => {
            // Arrange
            lagreSorteringILocalStorage({ orderBy: Sorteringsnøkkel.ENHET, direction: 'ascending' });
            const searchParams = new URLSearchParams(søkeparametere);

            // Act
            const sortering = hentSortering(searchParams);

            // Assert
            expect(sortering).toEqual(STANDARDSORTERING);
        }
    );

    test('skal bruke sorteringen i localStorage når URL-en verken har filterverdier eller sortering', () => {
        // Arrange
        lagreSorteringILocalStorage({ orderBy: Sorteringsnøkkel.ENHET, direction: 'descending' });
        const searchParams = new URLSearchParams('side=2');

        // Act
        const sortering = hentSortering(searchParams);

        // Assert
        expect(sortering).toEqual({ orderBy: Sorteringsnøkkel.ENHET, direction: 'descending' });
    });

    test('skal bruke standardsorteringen når verken URL-en eller localStorage har sortering', () => {
        // Arrange
        const searchParams = new URLSearchParams();

        // Act
        const sortering = hentSortering(searchParams);

        // Assert
        expect(sortering).toEqual(STANDARDSORTERING);
    });

    test.each([
        'ikke json',
        'null',
        '"frist"',
        JSON.stringify({ sortering: 'ukjent', retning: 'synkende' }),
        JSON.stringify({ sortering: 'frist', retning: 'descending' }),
        JSON.stringify({ orderBy: 'frist', direction: 'descending' }),
    ])('skal bruke standardsorteringen når sorteringen i localStorage er ugyldig: %s', lagretVerdi => {
        // Arrange
        LocalStorage.set(LocalStorageKeyFactory.oppgavesortering(), lagretVerdi);
        const searchParams = new URLSearchParams();

        // Act
        const sortering = hentSortering(searchParams);

        // Assert
        expect(sortering).toEqual(STANDARDSORTERING);
    });
});
