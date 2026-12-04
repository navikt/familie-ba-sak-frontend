import { lagGrunnlagPerson } from '@testutils/testdata/personTestdata';
import { sorterPersoner } from '@typer/person';
import { describe, expect, test } from 'vitest';

describe('person', () => {
    describe('sorterPersoner', () => {
        test('skal sortere yngste person først', () => {
            const eldst = lagGrunnlagPerson({ personIdent: '10101010101', fødselsdato: '2018-01-01' });
            const yngst = lagGrunnlagPerson({ personIdent: '20202020202', fødselsdato: '2020-01-01' });

            expect([eldst, yngst].sort(sorterPersoner)).toEqual([yngst, eldst]);
            expect([yngst, eldst].sort(sorterPersoner)).toEqual([yngst, eldst]);
        });

        test('skal sortere på ident når fødselsdato er lik', () => {
            const person1 = lagGrunnlagPerson({ personIdent: '10101010101', fødselsdato: '2020-01-01' });
            const person2 = lagGrunnlagPerson({ personIdent: '20202020202', fødselsdato: '2020-01-01' });

            expect([person2, person1].sort(sorterPersoner)).toEqual([person1, person2]);
            expect([person1, person2].sort(sorterPersoner)).toEqual([person1, person2]);
        });

        test('skal returnere 0 for samme person', () => {
            const person = lagGrunnlagPerson({ personIdent: '10101010101', fødselsdato: '2020-01-01' });

            expect(sorterPersoner(person, person)).toBe(0);
        });

        test('skal kaste feil ved ugyldig fødselsdato', () => {
            const gyldig = lagGrunnlagPerson({ personIdent: '10101010101', fødselsdato: '2020-01-01' });
            const ugyldig = lagGrunnlagPerson({ personIdent: '20202020202', fødselsdato: 'ugyldig' });

            expect(() => sorterPersoner(gyldig, ugyldig)).toThrow("Dato 'ugyldig' er ugyldig");
        });
    });
});
