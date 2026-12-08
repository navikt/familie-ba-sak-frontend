import { useOppsett } from '@hooks/useOppsett';
import { Box, HStack } from '@navikt/ds-react';
import type { PropsWithChildren, ReactNode } from 'react';

interface Props {
    /** Vises til høyre i linjen i konsept 2 og 3, f.eks. lenke til saksoversikten og behandlingsmenyen */
    handlinger?: ReactNode;
}

/** Rammen rundt personlinjen. I konsept 2 og 3 står handlingene til høyre for opplysningene om personen. */
export function Personlinjeramme({ handlinger, children }: PropsWithChildren<Props>) {
    const { erNyttOppsett } = useOppsett();

    if (!erNyttOppsett) {
        return (
            <Box borderWidth={'0 0 1 0'} borderColor={'neutral'} paddingInline={'space-16'} paddingBlock={'space-8'}>
                {children}
            </Box>
        );
    }

    return (
        <Box
            borderWidth={'0 0 1 0'}
            borderColor={'neutral-subtle'}
            paddingInline={'space-16'}
            paddingBlock={'space-8'}
            // Linjen er 48px høy medregnet kantlinjen
            style={{ paddingBlockEnd: '0.4375rem' }}
        >
            <HStack align={'center'} justify={'space-between'} gap={'space-12 space-16'}>
                {children}
                {handlinger}
            </HStack>
        </Box>
    );
}
