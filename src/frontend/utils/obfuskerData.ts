import type { Ressurs } from '@navikt/familie-typer';
import { RessursStatus } from '@navikt/familie-typer/dist/ressurs';

import { FagsakDeltagerRolle, type IFagsakDeltager } from '../typer/fagsakdeltager';
import { type IGrunnlagPerson, PersonType } from '../typer/person';
import type { ISamhandlerInfo } from '../typer/samhandler';
import type { Utbetalingsperiode } from '../typer/vedtaksperiode';

export const obfuskerSamhandler = (ressurs: Ressurs<ISamhandlerInfo>) => {
    if (ressurs.status === RessursStatus.SUKSESS) {
        ressurs.data.navn = 'Institusjonen';
        ressurs.data.tssEksternId = '12345678910';
        ressurs.data.orgNummer = '123456789';
        ressurs.data.adresser?.forEach(adresse => {
            if (adresse.adresseType === 'Arbeidsadresse') {
                adresse.adresselinjer = ['Institusjonsveien 1'];
            } else {
                adresse.adresselinjer = ['Postboks 1'];
            }
            adresse.postNr = '0001';
            adresse.postSted = 'Oslo';
        });
    }
};

function obfuskertNavnForRolle(rolle: FagsakDeltagerRolle): string {
    switch (rolle) {
        case FagsakDeltagerRolle.Barn:
            return 'Barn';
        case FagsakDeltagerRolle.Forelder:
            return 'Forelder';
        default:
            return 'Ukjent rolle';
    }
}

export function obfuskerFagsakDeltager(fagsakDeltager: IFagsakDeltager): IFagsakDeltager {
    return { ...fagsakDeltager, navn: obfuskertNavnForRolle(fagsakDeltager.rolle) };
}

const sammenlignFødselsdato = <T extends { fødselsdato?: string; person?: IGrunnlagPerson }>(a: T, b: T) => {
    if (a.person && b.person) return b.person.fødselsdato.localeCompare(a.person.fødselsdato);
    if (a.fødselsdato && b.fødselsdato) return b.fødselsdato.localeCompare(a.fødselsdato);
    return 0;
};

export const obfuskerUtbetalingsperioder = (utbetalingsperioder: Utbetalingsperiode[]): Utbetalingsperiode[] =>
    utbetalingsperioder.map(utbetalingsperiode => {
        let indeks = 1;
        return {
            ...utbetalingsperiode,
            utbetalingsperiodeDetaljer: utbetalingsperiode.utbetalingsperiodeDetaljer
                .toSorted(sammenlignFødselsdato)
                .map(detalj => ({
                    ...detalj,
                    person: {
                        ...detalj.person,
                        navn:
                            detalj.person.type === PersonType.SØKER ? 'Søker Søkersen' : `[${indeks++}] Barn Barnesen`,
                    },
                })),
        };
    });
