import { queryKeys } from '@hooks/keys/queryKeys';
import { useErLesevisning } from '@hooks/useErLesevisning';
import { useErNyttOppsett } from '@hooks/useKonsept';
import { useOppdaterRegisteropplysninger } from '@hooks/useOppdaterRegisteropplysninger';
import { ArrowsSquarepathIcon } from '@navikt/aksel-icons';
import { BodyLong, Button, Detail, ErrorMessage, HStack, VStack } from '@navikt/ds-react';
import { useQueryClient } from '@tanstack/react-query';
import { Datoformat, isoStringTilFormatertString } from '@utils/dato';
import { useBehandlingContext } from '../../BehandlingContext';
import { useVilkårsvurderingContext } from './VilkårsvurderingContext';

const FALLBACK_MESSAGE =
    'Kunne ikke oppdatere registeropplysninger. Prøv igjen eller kontakt brukerstøtte hvis problemet vedvarer.';

function formaterTidspunkt(registeropplysningerHentetTidpsunkt: string | undefined) {
    if (!registeropplysningerHentetTidpsunkt) {
        return 'Kunne ikke hente innhentingstidspunkt for registeropplysninger.';
    }
    const formatertTidspunkt = isoStringTilFormatertString({
        isoString: registeropplysningerHentetTidpsunkt,
        tilFormat: Datoformat.DATO_TID_SEKUNDER,
    });
    return `Registeropplysninger hentet ${formatertTidspunkt} fra Folkeregisteret.`;
}

export function OppdaterRegisteropplysninger() {
    const queryClient = useQueryClient();

    const { behandling, settÅpenBehandling } = useBehandlingContext();
    const { vilkårsvurdering } = useVilkårsvurderingContext();

    const erLesevisning = useErLesevisning();
    const erNyttOppsett = useErNyttOppsett();

    const { mutate, isPending, error } = useOppdaterRegisteropplysninger({
        onSuccess: behandling => {
            queryClient.setQueryData(queryKeys.behandling(behandling), behandling);
            settÅpenBehandling(behandling);
        },
    });

    const registeropplysningerHentetTidpsunkt = vilkårsvurdering[0]?.person?.registerhistorikk?.hentetTidspunkt;

    return (
        <VStack gap={'space-8'}>
            <HStack align={'center'} gap={'space-8'} wrap={false}>
                {erNyttOppsett ? (
                    <BodyLong>{formaterTidspunkt(registeropplysningerHentetTidpsunkt)}</BodyLong>
                ) : (
                    <Detail textColor={'subtle'}>{formaterTidspunkt(registeropplysningerHentetTidpsunkt)}</Detail>
                )}
                {!erLesevisning && (
                    <Button
                        aria-label={'Oppdater registeropplysninger'}
                        onClick={() => mutate({ behandlingId: behandling.behandlingId })}
                        loading={isPending}
                        variant={'tertiary'}
                        size={erNyttOppsett ? 'xsmall' : 'small'}
                        icon={<ArrowsSquarepathIcon fontSize={'1.5rem'} focusable={'false'} />}
                    />
                )}
            </HStack>
            {error && <ErrorMessage>{error.message ?? FALLBACK_MESSAGE}</ErrorMessage>}
        </VStack>
    );
}
