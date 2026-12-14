import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandling } from '@hooks/useBehandling';
import { useQueryClient } from '@tanstack/react-query';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { useOnFormSubmitSuccessful } from '../../../../../../hooks/useOnFormSubmitSuccessful';
import { useOppdaterEndretUtbetalingAndel } from '../../../../../../hooks/useOppdaterEndretUtbetalingAndel';
import type { IBehandling } from '../../../../../../typer/behandling';
import type { OptionType } from '../../../../../../typer/common';
import type { IEndretUtbetalingAndelÅrsak, IRestEndretUtbetalingAndel } from '../../../../../../typer/utbetalingAndel';
import {
    dateTilIsoDatoStringEllerUndefined,
    dateTilIsoMånedStringEllerUndefined,
    isoStringTilDateEllerUndefined,
} from '../../../../../../utils/dato';
import { lagPersonLabel } from '../../../../../../utils/formatter';
import { prosentTilUtbetaling, type Utbetaling, utbetalingTilProsent } from '../Utbetaling';

export interface StandardFeltProps {
    erLesevisning?: boolean;
}

export enum EndretUtbetalingAndelFeltnavn {
    PERSONER = 'personer',
    FOM = 'fom',
    TOM = 'tom',
    UTBETALING = 'utbetaling',
    ÅRSAK = 'årsak',
    SØKNADSTIDSPUNKT = 'søknadstidspunkt',
    AVTALETIDSPUNKT_DELT_BOSTED = 'avtaletidspunktDeltBosted',
    BEGRUNNELSE = 'begrunnelse',
}

export interface EndretUtbetalingAndelFormValues {
    [EndretUtbetalingAndelFeltnavn.PERSONER]: OptionType[];
    [EndretUtbetalingAndelFeltnavn.FOM]: Date | null;
    [EndretUtbetalingAndelFeltnavn.TOM]: Date | null;
    [EndretUtbetalingAndelFeltnavn.UTBETALING]: Utbetaling | null;
    [EndretUtbetalingAndelFeltnavn.ÅRSAK]: IEndretUtbetalingAndelÅrsak | null;
    [EndretUtbetalingAndelFeltnavn.SØKNADSTIDSPUNKT]: Date | null;
    [EndretUtbetalingAndelFeltnavn.AVTALETIDSPUNKT_DELT_BOSTED]: Date | null;
    [EndretUtbetalingAndelFeltnavn.BEGRUNNELSE]: string;
}

export const useEndretUtbetalingAndel = (endretUtbetalingAndel: IRestEndretUtbetalingAndel, lukkSkjema: () => void) => {
    const queryClient = useQueryClient();
    const behandling = useBehandling();

    const personer = endretUtbetalingAndel.personIdenter.map(ident => ({
        value: ident,
        label: lagPersonLabel(ident, behandling.personer),
    }));

    const form = useForm<EndretUtbetalingAndelFormValues>({
        values: {
            [EndretUtbetalingAndelFeltnavn.PERSONER]: personer,
            [EndretUtbetalingAndelFeltnavn.FOM]: isoStringTilDateEllerUndefined(endretUtbetalingAndel.fom) ?? null,
            [EndretUtbetalingAndelFeltnavn.TOM]: isoStringTilDateEllerUndefined(endretUtbetalingAndel.tom) ?? null,
            [EndretUtbetalingAndelFeltnavn.UTBETALING]: prosentTilUtbetaling(endretUtbetalingAndel.prosent) ?? null,
            [EndretUtbetalingAndelFeltnavn.ÅRSAK]: endretUtbetalingAndel.årsak ?? null,
            [EndretUtbetalingAndelFeltnavn.SØKNADSTIDSPUNKT]:
                isoStringTilDateEllerUndefined(endretUtbetalingAndel.søknadstidspunkt) ?? null,
            [EndretUtbetalingAndelFeltnavn.AVTALETIDSPUNKT_DELT_BOSTED]:
                isoStringTilDateEllerUndefined(endretUtbetalingAndel.avtaletidspunktDeltBosted) ?? null,
            [EndretUtbetalingAndelFeltnavn.BEGRUNNELSE]: endretUtbetalingAndel.begrunnelse ?? '',
        },
    });

    const { control, reset, setError } = form;

    useOnFormSubmitSuccessful(control, reset);

    const { mutateAsync: oppdaterEndretUtbetalingAndel } = useOppdaterEndretUtbetalingAndel(endretUtbetalingAndel, {
        onSuccess: (behandling: IBehandling) => {
            lukkSkjema();
            queryClient.setQueryData(queryKeys.behandling(behandling), behandling);
            queryClient.invalidateQueries({ queryKey: queryKeys.endretUtbetalingAndeler(behandling.behandlingId) });
        },
    });

    const onSubmit: SubmitHandler<EndretUtbetalingAndelFormValues> = async (
        values: EndretUtbetalingAndelFormValues
    ) => {
        try {
            await oppdaterEndretUtbetalingAndel({
                id: endretUtbetalingAndel.id,
                personIdenter: values.personer.map(person => person.value),
                prosent: utbetalingTilProsent(values.utbetaling) || undefined,
                fom: values.fom ? dateTilIsoMånedStringEllerUndefined(values.fom) : undefined,
                tom: values.tom ? dateTilIsoMånedStringEllerUndefined(values.tom) : undefined,
                årsak: values.årsak || undefined,
                begrunnelse: values.begrunnelse,
                søknadstidspunkt: dateTilIsoDatoStringEllerUndefined(values.søknadstidspunkt),
                avtaletidspunktDeltBosted: dateTilIsoDatoStringEllerUndefined(values.avtaletidspunktDeltBosted),
                erTilknyttetAndeler: endretUtbetalingAndel.erTilknyttetAndeler,
            });
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Ukjent feil oppstod.';
            setError('root', { message });
        }
    };

    return {
        form,
        onSubmit,
    };
};
