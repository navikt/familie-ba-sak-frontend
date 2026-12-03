import { useToastContext } from '@context/ToastContext';
import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandlingId } from '@hooks/useBehandlingId';
import { useOpprettBrevmottaker } from '@hooks/useOpprettBrevmottaker';
import { AlertType, ToastTyper } from '@komponenter/Toast/typer';
import { useQueryClient } from '@tanstack/react-query';
import type { Brevmottaker } from '@typer/brevmottaker';
import { useBrevmottakerForm } from '../Felles/Form/useBrevmottakerForm';

interface Props {
    onSubmitSuccess: () => void;
}

export function useBrevmottakerFormBehandling({ onSubmitSuccess }: Props) {
    const queryClient = useQueryClient();
    const behandlingId = useBehandlingId();

    const { settToast } = useToastContext();

    const { mutateAsync: opprettBrevmottaker } = useOpprettBrevmottaker();

    async function lagreBrevmottaker(brevmottaker: Brevmottaker) {
        const brevmottakere = await opprettBrevmottaker({ behandlingId, ...brevmottaker });
        await queryClient.cancelQueries({ queryKey: queryKeys.brevmottakere(behandlingId) });
        queryClient.setQueryData(queryKeys.brevmottakere(behandlingId), brevmottakere);
        queryClient.invalidateQueries({ queryKey: queryKeys.historikkinnslag(behandlingId) });
        settToast(ToastTyper.BREVMOTTAKER_LAGRET, { alertType: AlertType.SUCCESS, tekst: 'Brevmottaker ble lagret' });
    }

    return useBrevmottakerForm({ lagreBrevmottaker, onSubmitSuccess });
}
