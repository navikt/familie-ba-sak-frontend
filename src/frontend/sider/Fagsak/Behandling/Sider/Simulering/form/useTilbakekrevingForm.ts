import { queryKeys } from '@hooks/keys/queryKeys';
import { useConfirmBrowserRefresh } from '@hooks/useConfirmBrowserRefresh';
import { useFagsakId } from '@hooks/useFagsakId';
import { useOnFormSubmitSuccessful } from '@hooks/useOnFormSubmitSuccessful';
import { useOppdaterTilbakekreving } from '@hooks/useOppdaterTilbakekreving';
import { useBehandlingContext } from '@sider/Fagsak/Behandling/BehandlingContext';
import { useSimuleringContext } from '@sider/Fagsak/Behandling/Sider/Simulering/SimuleringContext';
import { useVedtakBehandling } from '@sider/Fagsak/Behandling/VedtakBehandlingContext';
import { useQueryClient } from '@tanstack/react-query';
import type { Tilbakekrevingsvalg } from '@typer/simulering';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';

import { utledTilbakekreving } from './utledTilbakekreving';

export const MAKS_LENGDE_TEKST = 1500;

export enum TilbakekrevingFormField {
    TILBAKEKREVINGSVALG = 'tilbakekrevingsvalg',
    FRITEKST_VARSEL = 'fritekstVarsel',
    BEGRUNNELSE = 'begrunnelse',
}

export interface TilbakekrevingFormValues {
    [TilbakekrevingFormField.TILBAKEKREVINGSVALG]: Tilbakekrevingsvalg | '';
    [TilbakekrevingFormField.FRITEKST_VARSEL]: string;
    [TilbakekrevingFormField.BEGRUNNELSE]: string;
}

export function useTilbakekrevingForm() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const fagsakId = useFagsakId();

    const { behandling, settÅpenBehandling } = useBehandlingContext();
    const { erFeilutbetaling, tilbakekreving } = useSimuleringContext();
    const vedtak = useVedtakBehandling();

    const { mutateAsync: oppdaterTilbakekreving } = useOppdaterTilbakekreving();

    const form = useForm<TilbakekrevingFormValues>({
        values: {
            [TilbakekrevingFormField.TILBAKEKREVINGSVALG]: tilbakekreving?.valg ?? '',
            [TilbakekrevingFormField.FRITEKST_VARSEL]: tilbakekreving?.varsel ?? '',
            [TilbakekrevingFormField.BEGRUNNELSE]: tilbakekreving?.begrunnelse ?? '',
        },
        resetOptions: {
            keepErrors: true,
            keepDirtyValues: true,
            keepIsSubmitted: true,
            keepTouched: true,
            keepSubmitCount: true,
        },
    });

    const {
        control,
        setError,
        reset,
        formState: { isDirty },
    } = form;

    useConfirmBrowserRefresh({ enabled: isDirty });

    useOnFormSubmitSuccessful(control, () => reset());

    async function onSubmit(values: TilbakekrevingFormValues): Promise<void> {
        try {
            const oppdatertBehandling = await oppdaterTilbakekreving({
                behandlingId: behandling.behandlingId,
                tilbakekreving: utledTilbakekreving(values, vedtak, erFeilutbetaling),
            });

            queryClient.setQueryData(queryKeys.behandling(oppdatertBehandling), oppdatertBehandling);
            settÅpenBehandling(oppdatertBehandling);

            navigate(`/fagsak/${fagsakId}/${behandling.behandlingId}/vedtak`);
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'En ukjent feil oppstod.';
            setError('root', { message });
        }
    }

    return { form, onSubmit };
}
