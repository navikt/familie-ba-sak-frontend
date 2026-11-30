import type { ITotrinnskontroll } from '@typer/totrinnskontroll';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

interface TotrinnskontrollContext {
    totrinnskontroll: ITotrinnskontroll | null;
}

const TotrinnskontrollContext = createContext<TotrinnskontrollContext | undefined>(undefined);

interface Props extends PropsWithChildren {
    totrinnskontroll: ITotrinnskontroll | null;
}

export function TotrinnskontrollProvider({ totrinnskontroll, children }: Props) {
    const value = useMemo(() => ({ totrinnskontroll }), [totrinnskontroll]);

    return <TotrinnskontrollContext.Provider value={value}>{children}</TotrinnskontrollContext.Provider>;
}

export function useTotrinnskontroll() {
    const context = useContext(TotrinnskontrollContext);
    if (context === undefined) {
        throw new Error('useTotrinnskontroll må brukes innenfor en TotrinnskontrollProvider');
    }
    return context.totrinnskontroll;
}
