export enum Filter {
    REGISTRERT_DATO = 'registrertDato',
    OPPGAVETYPE = 'oppgavetype',
    BEHANDLINGSTEMA = 'behandlingstema',
    BEHANDLINGSTYPE = 'behandlingstype',
    FRIST = 'frist',
    ENHET = 'enhet',
    SAKSBEHANDLER = 'saksbehandler',
}

export const DATOFILTRE = [Filter.REGISTRERT_DATO, Filter.FRIST];
