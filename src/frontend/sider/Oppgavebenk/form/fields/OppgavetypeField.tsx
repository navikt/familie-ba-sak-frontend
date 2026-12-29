import { Select } from '@navikt/ds-react';
import { oppgaveTypeFilter } from '@typer/oppgave';
import type { ChangeEvent } from 'react';
import { useController } from 'react-hook-form';
import { Filter } from '../../filter';
import type { Filterverdier } from '../../filterverdier';
import { useLagreFilterverdi } from './useLagreFilterverdi';

export function OppgavetypeField() {
    const { field, fieldState } = useController<Filterverdier>({ name: Filter.OPPGAVETYPE });

    const lagreFilterverdi = useLagreFilterverdi();

    function onChange(event: ChangeEvent<HTMLSelectElement>) {
        field.onChange(event);
        lagreFilterverdi(Filter.OPPGAVETYPE, event.target.value);
    }

    return (
        <Select {...field} label={'Oppgavetype'} error={fieldState.error?.message} onChange={onChange}>
            {Object.values(oppgaveTypeFilter).map(par => (
                <option key={par.id} value={par.id}>
                    {par.navn}
                </option>
            ))}
        </Select>
    );
}
