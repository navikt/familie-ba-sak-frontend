import { useFagsakId } from '@hooks/useFagsakId';
import { HouseIcon } from '@navikt/aksel-icons';
import { Button, HStack } from '@navikt/ds-react';
import { Link as ReactRouterLink } from 'react-router';
import Styles from './Behandlingshandlinger.module.css';
import { BehandlingsmenyMedTilgang } from './Meny/BehandlingsmenyMedTilgang';

/** Konsept 2 og 3: behandlingens handlinger, som vises til høyre i personlinjen. */
export function Behandlingshandlinger() {
    const fagsakId = useFagsakId();

    return (
        <HStack gap={'space-20'} align={'center'} wrap={false}>
            <Button
                as={ReactRouterLink}
                size={'small'}
                variant={'tertiary'}
                icon={<HouseIcon aria-hidden />}
                to={`/fagsak/${fagsakId}/saksoversikt`}
                className={Styles.saksoversikt}
            >
                Saksoversikt
            </Button>
            <BehandlingsmenyMedTilgang />
        </HStack>
    );
}
