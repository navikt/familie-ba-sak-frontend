import type { ISettPåVent } from '@typer/behandling';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

interface AktivSettPåVentContext {
    aktivSettPåVent: ISettPåVent | null;
}

const AktivSettPåVentContext = createContext<AktivSettPåVentContext | undefined>(undefined);

interface Props extends PropsWithChildren {
    aktivSettPåVent: ISettPåVent | null;
}

export function AktivSettPåVentProvider({ aktivSettPåVent, children }: Props) {
    const value = useMemo(() => ({ aktivSettPåVent }), [aktivSettPåVent]);

    return <AktivSettPåVentContext.Provider value={value}>{children}</AktivSettPåVentContext.Provider>;
}

export function useAktivSettPåVent() {
    const context = useContext(AktivSettPåVentContext);
    if (context === undefined) {
        throw new Error('useAktivSettPåVent må brukes innenfor en AktivSettPåVentProvider');
    }
    return context.aktivSettPåVent;
}
