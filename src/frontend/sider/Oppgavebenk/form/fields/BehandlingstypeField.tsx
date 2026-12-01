import { Select } from '@navikt/ds-react';
import { behandlingstypeFilter } from '@typer/oppgave';
import type { ChangeEvent } from 'react';
import { useController } from 'react-hook-form';
import { Filter } from '../../filter';
import type { Filterverdier } from '../../filterverdier';
import { useLagreFilterverdi } from './useLagreFilterverdi';

export function BehandlingstypeField() {
    const { field, fieldState } = useController<Filterverdier>({ name: Filter.BEHANDLINGSTYPE });

    const lagreFilterverdi = useLagreFilterverdi();

    function onChange(event: ChangeEvent<HTMLSelectElement>) {
        field.onChange(event);
        lagreFilterverdi(Filter.BEHANDLINGSTYPE, event.target.value);
    }

    return (
        <Select {...field} label={'Behandlingstype'} error={fieldState.error?.message} onChange={onChange}>
            {Object.values(behandlingstypeFilter).map(par => (
                <option key={par.id} value={par.id}>
                    {par.navn}
                </option>
            ))}
        </Select>
    );
}
