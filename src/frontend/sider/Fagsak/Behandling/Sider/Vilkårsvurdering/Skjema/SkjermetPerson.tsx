import { ShieldLockFillIcon } from '@navikt/aksel-icons';
import { Heading, HStack } from '@navikt/ds-react';

/** Personen er skjermet for saksbehandleren, så bare navnet vises. */
export function SkjermetPerson({ navn }: { navn: string }) {
    return (
        <HStack gap="space-24" wrap={false} align="center">
            <ShieldLockFillIcon fontSize="2.5rem" color="var(--ax-warning-500)" style={{ margin: '-0.25rem' }} />{' '}
            <Heading level="2" size="medium">
                {navn}
            </Heading>
        </HStack>
    );
}
