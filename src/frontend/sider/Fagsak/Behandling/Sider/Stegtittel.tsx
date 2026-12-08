import { useOppsett } from '@hooks/useOppsett';
import { Box, Heading } from '@navikt/ds-react';
import type { ReactNode } from 'react';

/** Luften rundt et steg. Konsept 2 og 3 har mindre luft, som i Figma. */
export function useStegpadding() {
    const { erNyttOppsett } = useOppsett();

    return erNyttOppsett
        ? ({ paddingInline: 'space-20', paddingBlock: 'space-12' } as const)
        : ({ paddingInline: 'space-32', paddingBlock: 'space-24' } as const);
}

/** Tittelen på et steg. Konsept 2 og 3 har 12px under tittelen i stedet for Aksels `spacing`. */
export function Stegtittel({ tittel }: { tittel: ReactNode }) {
    const { erNyttOppsett } = useOppsett();

    const overskrift = (
        <Heading size={'large'} level={'1'} spacing={!erNyttOppsett}>
            {tittel}
        </Heading>
    );

    return erNyttOppsett ? <Box marginBlock={'space-0 space-12'}>{overskrift}</Box> : overskrift;
}
