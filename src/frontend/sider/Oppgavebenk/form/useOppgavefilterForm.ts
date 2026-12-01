import { useOnMount } from '@hooks/useOnMount';
import { EnhetFilter } from '@typer/oppgave';
import { useForm } from 'react-hook-form';

import { Filter } from '../filter';
import type { Filterverdier } from '../filterverdier';
import { useOppgavebenkContext } from '../OppgavebenkContext';
import { usePaginationContext } from '../PaginationContext';
import { useInitielleFilterverdier } from '../useInitielleFilterverdier';
import { useSyncVedNavigering } from './useSyncVedNavigering';

export enum Mode {
    RESET_PAGE_PARAM = 'RESET_PAGE_PARAM',
    KEEP_PAGE_PARAM = 'KEEP_PAGE_PARAM',
}

export function useOppgavefilterForm() {
    const { hentOppgaver } = useOppgavebenkContext();
    const { page, setPage } = usePaginationContext();

    const defaultValues = useInitielleFilterverdier();

    const form = useForm<Filterverdier>({ defaultValues });

    useSyncVedNavigering(form);

    const { setError } = form;

    async function onSubmit(values: Filterverdier, mode: Mode) {
        try {
            if (mode === Mode.RESET_PAGE_PARAM && page !== 1) {
                setPage(1, { replace: false });
            }
            await hentOppgaver(values);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Ukjent feil ved henting av oppgaver.';
            setError('root', { message });
        }
    }

    useOnMount(() => {
        if (defaultValues[Filter.ENHET] !== EnhetFilter.VELG) {
            void onSubmit(defaultValues, Mode.KEEP_PAGE_PARAM);
        }
    });

    return { form, onSubmit };
}
