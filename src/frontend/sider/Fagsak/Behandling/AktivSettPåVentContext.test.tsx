import { renderHook } from '@testing-library/react';
import { lagSettPåVent } from '@testutils/testdata/settPåVentTestdata';
import type { ISettPåVent } from '@typer/behandling';
import type { PropsWithChildren } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { AktivSettPåVentProvider, useAktivSettPåVent } from './AktivSettPåVentContext';

interface WrapperProps extends PropsWithChildren {
    aktivSettPåVent: ISettPåVent | null;
}

function Wrapper({ aktivSettPåVent, children }: WrapperProps) {
    return <AktivSettPåVentProvider aktivSettPåVent={aktivSettPåVent}>{children}</AktivSettPåVentProvider>;
}

describe('AktivSettPåVentContext', () => {
    test('skal returnere aktiv sett på vent fra provideren', () => {
        // Arrange
        const aktivSettPåVent = lagSettPåVent();

        // Act
        const { result } = renderHook(() => useAktivSettPåVent(), {
            wrapper: ({ children }) => <Wrapper aktivSettPåVent={aktivSettPåVent}>{children}</Wrapper>,
        });

        // Assert
        expect(result.current).toBe(aktivSettPåVent);
    });

    test('skal returnere null når behandlingen ikke er satt på vent', () => {
        // Act
        const { result } = renderHook(() => useAktivSettPåVent(), {
            wrapper: ({ children }) => <Wrapper aktivSettPåVent={null}>{children}</Wrapper>,
        });

        // Assert
        expect(result.current).toBeNull();
    });

    test('skal kaste feil når hooken brukes utenfor AktivSettPåVentProvider', () => {
        // Arrange
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        // Act & Assert
        expect(() => renderHook(() => useAktivSettPåVent())).toThrow(
            'useAktivSettPåVent må brukes innenfor en AktivSettPåVentProvider'
        );

        // Cleanup
        consoleSpy.mockRestore();
    });
});
