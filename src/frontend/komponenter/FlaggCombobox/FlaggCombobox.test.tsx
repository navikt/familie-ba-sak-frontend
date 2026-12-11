import { fireEvent } from '@testing-library/dom';
import { useState } from 'react';
import { beforeEach, vi } from 'vitest';
import { render } from '../../testutils/testrender';
import { FlaggCombobox, type FlaggComboboxOption } from './FlaggCombobox';

const valutaOptions: FlaggComboboxOption[] = [
    { value: 'SEK', label: 'SEK - Svensk krone', regionCode: 'SE' },
    { value: 'DKK', label: 'DKK - Dansk krone', regionCode: 'DK' },
    { value: 'EUR', label: 'EUR - Euro', regionCode: 'EU' },
];

const regionOptions: FlaggComboboxOption[] = [
    { value: 'NO', label: 'Norge', regionCode: 'NO' },
    { value: 'SE', label: 'Sverige', regionCode: 'SE' },
    { value: 'DK', label: 'Danmark', regionCode: 'DK' },
];

interface SingleComboboxWrapperProps {
    label: string;
    options: FlaggComboboxOption[];
    onChangeMock: (newVal: string | null) => void;
}

interface MultiComboboxWrapperProps {
    label: string;
    options: FlaggComboboxOption[];
    initialValue: string[];
    onChangeMock: (newVals: string[]) => void;
}

function SingleComboboxWrapper({ label, options, onChangeMock }: SingleComboboxWrapperProps) {
    const [val, setVal] = useState<string | null>(null);
    return (
        <FlaggCombobox
            label={label}
            options={options}
            value={val}
            onChange={(newVal: string | null) => {
                setVal(newVal);
                onChangeMock(newVal);
            }}
            isMulti={false}
        />
    );
}

function MultiComboboxWrapper({ label, options, initialValue, onChangeMock }: MultiComboboxWrapperProps) {
    const [vals, setVals] = useState<string[]>(initialValue);
    return (
        <FlaggCombobox
            label={label}
            options={options}
            value={vals}
            onChange={(newVals: string[]) => {
                setVals(newVals);
                onChangeMock(newVals);
            }}
            isMulti={true}
        />
    );
}

describe('FlaggCombobox', () => {
    // Virtualiseringen trenger målinger som jsdom ikke har.
    beforeEach(() => {
        vi.stubGlobal(
            'ResizeObserver',
            class ResizeObserver {
                observe() {}
                unobserve() {}
                disconnect() {}
            }
        );

        vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(500);
        vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(300);
        vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(500);
        vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(300);
        vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
            width: 300,
            height: 500,
            top: 0,
            left: 0,
            bottom: 500,
            right: 300,
            x: 0,
            y: 0,
            toJSON: () => {},
        });
    });

    it('should be possible to select a single currency and see it in the input', async () => {
        const onChangeMock = vi.fn();

        const { user, screen } = render(
            <SingleComboboxWrapper label={'Velg valuta'} options={valutaOptions} onChangeMock={onChangeMock} />
        );

        const input = screen.getByRole('combobox', { name: 'Velg valuta' });
        await user.click(input);

        const option = await screen.findByRole('option', { name: 'SEK - Svensk krone' });
        await user.click(option);

        expect(onChangeMock).toHaveBeenCalledTimes(1);
        expect(onChangeMock).toHaveBeenCalledWith('SEK');

        expect(input).toHaveValue('SEK - Svensk krone');
    });

    it('should be possible to select multiple currencies and see them as chips', async () => {
        const onChangeMock = vi.fn();

        const { user, screen } = render(
            <MultiComboboxWrapper
                label={'Velg valutaer'}
                options={valutaOptions}
                initialValue={['SEK']}
                onChangeMock={onChangeMock}
            />
        );

        const input = screen.getByRole('combobox', { name: 'Velg valutaer' });

        expect(screen.getAllByText('SEK - Svensk krone')[0]).toBeInTheDocument();

        await user.click(input);

        const option = await screen.findByRole('option', { name: /DKK - Dansk krone/i });
        fireEvent.click(option);

        expect(onChangeMock).toHaveBeenCalledTimes(1);
        expect(onChangeMock).toHaveBeenCalledWith(['SEK', 'DKK']);

        expect(screen.getAllByText('SEK - Svensk krone')[0]).toBeInTheDocument();
        expect(screen.getAllByText('DKK - Dansk krone')[0]).toBeInTheDocument();

        expect(screen.getByRole('button', { name: 'Fjern SEK - Svensk krone' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Fjern DKK - Dansk krone' })).toBeInTheDocument();

        expect(input).toHaveValue('');
    });

    it('should be possible to select a single region and see it in the input', async () => {
        const onChangeMock = vi.fn();

        const { user, screen } = render(
            <SingleComboboxWrapper label={'Velg land'} options={regionOptions} onChangeMock={onChangeMock} />
        );

        const input = screen.getByRole('combobox', { name: 'Velg land' });
        await user.click(input);

        const option = await screen.findByRole('option', { name: 'Sverige' });
        await user.click(option);

        expect(onChangeMock).toHaveBeenCalledTimes(1);
        expect(onChangeMock).toHaveBeenCalledWith('SE');

        expect(input).toHaveValue('Sverige');
    });

    it('should be possible to select multiple regions and see them as chips', async () => {
        const onChangeMock = vi.fn();

        const { user, screen } = render(
            <MultiComboboxWrapper
                label={'Velg land (flere)'}
                options={regionOptions}
                initialValue={['NO']}
                onChangeMock={onChangeMock}
            />
        );

        const input = screen.getByRole('combobox', { name: 'Velg land (flere)' });

        expect(screen.getAllByText('Norge')[0]).toBeInTheDocument();

        await user.click(input);

        const option = await screen.findByRole('option', { name: /Sverige/i });
        fireEvent.click(option);

        expect(onChangeMock).toHaveBeenCalledTimes(1);
        expect(onChangeMock).toHaveBeenCalledWith(['NO', 'SE']);

        expect(screen.getAllByText('Norge')[0]).toBeInTheDocument();
        expect(screen.getAllByText('Sverige')[0]).toBeInTheDocument();

        expect(screen.getByRole('button', { name: 'Fjern Norge' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Fjern Sverige' })).toBeInTheDocument();

        expect(input).toHaveValue('');
    });
});
