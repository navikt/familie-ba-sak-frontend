import { type ISettPåVent, SettPåVentÅrsak } from '@typer/behandling';

export function lagSettPåVent(settPåVent?: Partial<ISettPåVent>): ISettPåVent {
    return {
        frist: '2025-10-10',
        årsak: SettPåVentÅrsak.AVVENTER_DOKUMENTASJON,
        ...settPåVent,
    };
}

export * as SettPåVentTestdata from './settPåVentTestdata';
