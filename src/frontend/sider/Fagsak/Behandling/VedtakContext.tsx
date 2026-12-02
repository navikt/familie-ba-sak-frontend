import type { IVedtakForBehandling } from '@typer/vedtak';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

interface VedtakContext {
    vedtak: IVedtakForBehandling | null;
}

const VedtakContext = createContext<VedtakContext | undefined>(undefined);

interface Props extends PropsWithChildren {
    vedtak: IVedtakForBehandling | null;
}

export function VedtakProvider({ vedtak, children }: Props) {
    const value = useMemo(() => ({ vedtak }), [vedtak]);

    return <VedtakContext.Provider value={value}>{children}</VedtakContext.Provider>;
}

export function useVedtak() {
    const context = useContext(VedtakContext);
    if (context === undefined) {
        throw new Error('useVedtak må brukes innenfor en VedtakProvider');
    }
    return context.vedtak;
}
