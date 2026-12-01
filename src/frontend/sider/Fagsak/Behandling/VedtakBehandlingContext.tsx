import type { IVedtakForBehandling } from '@typer/vedtak';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

interface VedtakBehandlingContext {
    vedtak: IVedtakForBehandling | undefined;
}

const VedtakBehandlingContext = createContext<VedtakBehandlingContext | undefined>(undefined);

interface Props extends PropsWithChildren {
    vedtak: IVedtakForBehandling | undefined;
}

export function VedtakBehandlingProvider({ vedtak, children }: Props) {
    const value = useMemo(() => ({ vedtak }), [vedtak]);

    return <VedtakBehandlingContext.Provider value={value}>{children}</VedtakBehandlingContext.Provider>;
}

export function useVedtakBehandling() {
    const context = useContext(VedtakBehandlingContext);
    if (context === undefined) {
        throw new Error('useVedtakBehandling må brukes innenfor en VedtakBehandlingProvider');
    }
    return context.vedtak;
}
