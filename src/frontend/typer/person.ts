import type { kjønnType } from '@navikt/familie-typer';
import type { Målform } from '@typer/søknad';
import type { Avvisningskode } from '@typer/tilgang';
import { isoStringTilDate } from '@utils/dato';
import { compareDesc } from 'date-fns';

export enum PersonType {
    SØKER = 'SØKER',
    ANNENPART = 'ANNENPART',
    BARN = 'BARN',
}

export const personTypeMap: Record<PersonType, string> = {
    SØKER: 'Søker',
    ANNENPART: 'Annen part',
    BARN: 'Barn',
};

export enum ForelderBarnRelasjonRolle {
    BARN = 'BARN',
    FAR = 'FAR',
    MEDMOR = 'MEDMOR',
    MOR = 'MOR',
    EKTE = 'EKTE',
}

export enum PersonTypeVisningsRangering {
    SØKER = 1,
    ANNENPART = 2,
    BARN = 3,
}

// Interface
export interface IGrunnlagPerson {
    fødselsdato: string;
    kjønn: kjønnType;
    navn: string;
    personIdent: string;
    registerhistorikk?: IRestRegisterhistorikk;
    type: PersonType;
    målform: Målform;
    dødsfallDato?: string;
    erManueltLagtTilISøknad?: boolean;
    harFalskIdentitet: boolean;
    skjermesForBruker?: boolean;
    erNyttBarn?: boolean;
}

export interface IPersonInfo {
    kommunenummer: string;
    adressebeskyttelseGradering: Adressebeskyttelsegradering;
    harTilgang?: boolean;
    avvisningskode?: Avvisningskode;
    forelderBarnRelasjon: IForelderBarnRelasjon[];
    forelderBarnRelasjonMaskert: IForelderBarnRelasjonMaskert[];
    fødselsdato: string;
    kjønn: kjønnType;
    navn: string;
    personIdent: string;
    type: PersonType;
    dødsfallDato?: string;
    bostedsadresse?: IBostedsadresse;
    erEgenAnsatt: boolean;
    harFalskIdentitet: boolean;
}

export interface IForelderBarnRelasjon {
    adressebeskyttelseGradering: Adressebeskyttelsegradering;
    fødselsdato: string;
    navn: string;
    personIdent: string;
    relasjonRolle: ForelderBarnRelasjonRolle;
}

export interface IForelderBarnRelasjonMaskert {
    adressebeskyttelseGradering: Adressebeskyttelsegradering;
    relasjonRolle: ForelderBarnRelasjonRolle;
}

export interface IBostedsadresse {
    adresse?: string;
    postnummer: string;
}

export interface IRestTilgang {
    saksbehandlerHarTilgang: boolean;
    adressebeskyttelsegradering: Adressebeskyttelsegradering;
}

export interface IRestRegisterhistorikk {
    hentetTidspunkt: string;
    sivilstand: IRestRegisteropplysning[];
    oppholdstillatelse: IRestRegisteropplysning[];
    statsborgerskap: IRestRegisteropplysning[];
    bostedsadresse: IRestRegisteropplysning[];
    oppholdsadresse: IRestRegisteropplysning[];
    dødsboadresse: IRestRegisteropplysning[];
    deltBosted: IRestRegisteropplysning[];
    historiskeIdenter: IRestRegisteropplysning[];
    arbeidsforhold: IRestRegisteropplysning[];
}

export interface IRestRegisteropplysning {
    fom?: string;
    tom?: string;
    verdi: string;
}

export enum Adressebeskyttelsegradering {
    STRENGT_FORTROLIG = 'STRENGT_FORTROLIG',
    STRENGT_FORTROLIG_UTLAND = 'STRENGT_FORTROLIG_UTLAND',
    FORTROLIG = 'FORTROLIG',
    UGRADERT = 'UGRADERT',
}

export const adressebeskyttelsestyper: Record<Adressebeskyttelsegradering, string> = {
    STRENGT_FORTROLIG: 'strengt fortrolig',
    STRENGT_FORTROLIG_UTLAND: 'strengt fortrolig utland',
    FORTROLIG: 'fortrolig',
    UGRADERT: 'ugradert',
};

export function sorterPersoner(personA: IGrunnlagPerson, personB: IGrunnlagPerson) {
    const datoA = isoStringTilDate(personA.fødselsdato);
    const datoB = isoStringTilDate(personB.fødselsdato);

    return compareDesc(datoA, datoB) || personA.personIdent.localeCompare(personB.personIdent);
}
