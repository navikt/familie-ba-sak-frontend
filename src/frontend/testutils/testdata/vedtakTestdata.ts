import type { IVedtakForBehandling } from '@typer/vedtak';

export function lagVedtak(vedtak?: Partial<IVedtakForBehandling>): IVedtakForBehandling {
    return {
        id: 1,
        aktiv: true,
        vedtaksdato: '',
        ...vedtak,
    };
}

export * as VedtakTestdata from './vedtakTestdata';
