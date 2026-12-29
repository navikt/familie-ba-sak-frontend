import { useSaksbehandler } from '@hooks/useSaksbehandler';
import { Select } from '@navikt/ds-react';
import { saksbehandlerFilter } from '@typer/oppgave';
import type { ChangeEvent } from 'react';
import { useController } from 'react-hook-form';
import { Filter } from '../../filter';
import type { Filterverdier } from '../../filterverdier';
import { useLagreFilterverdi } from './useLagreFilterverdi';

export function SaksbehandlerField() {
    const saksbehandler = useSaksbehandler();

    const { field, fieldState } = useController<Filterverdier>({ name: Filter.SAKSBEHANDLER });

    const lagreFilterverdi = useLagreFilterverdi();

    function onChange(event: ChangeEvent<HTMLSelectElement>) {
        field.onChange(event);
        lagreFilterverdi(Filter.SAKSBEHANDLER, event.target.value);
    }

    return (
        <Select {...field} label={'Saksbehandler'} error={fieldState.error?.message} onChange={onChange}>
            {Object.values(saksbehandlerFilter(saksbehandler)).map(par => (
                <option key={par.id} value={par.id}>
                    {par.navn}
                </option>
            ))}
        </Select>
    );
}
