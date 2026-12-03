import type { ITotrinnskontroll } from '@typer/totrinnskontroll';

export function lagTotrinnskontroll(totrinnskontroll?: Partial<ITotrinnskontroll>): ITotrinnskontroll {
    return {
        saksbehandler: 'Saksbehandler Saksbehandlersen',
        saksbehandlerId: 'Z123456',
        beslutter: undefined,
        godkjent: false,
        opprettetTidspunkt: '2025-01-01T13:00:00.000',
        ...totrinnskontroll,
    };
}

export * as TotrinnskontrollTestdata from './totrinnskontrollTestdata';
