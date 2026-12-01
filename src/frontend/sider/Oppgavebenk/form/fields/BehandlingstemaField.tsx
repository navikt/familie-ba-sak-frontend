import { Select } from '@navikt/ds-react';
import { behandlingstemaFilter } from '@typer/oppgave';
import type { ChangeEvent } from 'react';
import { useController } from 'react-hook-form';
import { Filter } from '../../filter';
import type { Filterverdier } from '../../filterverdier';
import { useLagreFilterverdi } from './useLagreFilterverdi';

export function BehandlingstemaField() {
    const { field, fieldState } = useController<Filterverdier>({ name: Filter.BEHANDLINGSTEMA });

    const lagreFilterverdi = useLagreFilterverdi();

    function onChange(event: ChangeEvent<HTMLSelectElement>) {
        field.onChange(event);
        lagreFilterverdi(Filter.BEHANDLINGSTEMA, event.target.value);
    }

    return (
        <Select {...field} label={'Behandlingstema'} error={fieldState.error?.message} onChange={onChange}>
            {Object.values(behandlingstemaFilter).map(par => (
                <option key={par.id} value={par.id}>
                    {par.navn}
                </option>
            ))}
        </Select>
    );
}
