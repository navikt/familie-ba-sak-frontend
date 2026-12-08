import { useOppsett } from '@hooks/useOppsett';
import { useScrollOnMount } from '@hooks/useScrollOnMount';
import { BehandlingPåVentAlert } from '@komponenter/Alert/BehandlingPåVentAlert';
import { MidlertidigEnhetAlert } from '@komponenter/Alert/MidlertidigEnhetAlert';
import { Box, type BoxProps, VStack } from '@navikt/ds-react';
import type { PropsWithChildren } from 'react';

import { Stegtittel, useStegpadding } from './Stegtittel';

interface Props extends PropsWithChildren {
    tittel: string;
    maxWidth?: BoxProps['maxWidth'];
}

export function Steg({ tittel, maxWidth, children }: Props) {
    const ref = useScrollOnMount<HTMLDivElement>();
    const { påVentVarsel } = useOppsett();
    const stegpadding = useStegpadding();

    return (
        <Box ref={ref} marginBlock={'space-0 space-128'} maxWidth={maxWidth}>
            <VStack {...stegpadding} gap={'space-16'}>
                {påVentVarsel === 'steg' && <BehandlingPåVentAlert />}
                <MidlertidigEnhetAlert />
                <Box position={'relative'} marginBlock={'space-8'}>
                    <Stegtittel tittel={tittel} />
                    {children}
                </Box>
            </VStack>
        </Box>
    );
}
