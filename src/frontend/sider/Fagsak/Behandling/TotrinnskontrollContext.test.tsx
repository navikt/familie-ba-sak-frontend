import { renderHook } from '@testing-library/react';
import { lagTotrinnskontroll } from '@testutils/testdata/totrinnskontrollTestdata';
import type { ITotrinnskontroll } from '@typer/totrinnskontroll';
import type { PropsWithChildren } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { TotrinnskontrollProvider, useTotrinnskontroll } from './TotrinnskontrollContext';

interface WrapperProps extends PropsWithChildren {
    totrinnskontroll: ITotrinnskontroll | null;
}

function Wrapper({ totrinnskontroll, children }: WrapperProps) {
    return <TotrinnskontrollProvider totrinnskontroll={totrinnskontroll}>{children}</TotrinnskontrollProvider>;
}

describe('TotrinnskontrollContext', () => {
    test('skal returnere totrinnskontrollen fra provideren', () => {
        // Arrange
        const totrinnskontroll = lagTotrinnskontroll();

        // Act
        const { result } = renderHook(() => useTotrinnskontroll(), {
            wrapper: ({ children }) => <Wrapper totrinnskontroll={totrinnskontroll}>{children}</Wrapper>,
        });

        // Assert
        expect(result.current).toBe(totrinnskontroll);
    });

    test('skal returnere null når behandlingen ikke har totrinnskontroll', () => {
        // Act
        const { result } = renderHook(() => useTotrinnskontroll(), {
            wrapper: ({ children }) => <Wrapper totrinnskontroll={null}>{children}</Wrapper>,
        });

        // Assert
        expect(result.current).toBeNull();
    });

    test('skal kaste feil når hooken brukes utenfor TotrinnskontrollProvider', () => {
        // Arrange
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        // Act & assert
        expect(() => renderHook(() => useTotrinnskontroll())).toThrow(
            'useTotrinnskontroll må brukes innenfor en TotrinnskontrollProvider'
        );

        // Cleanup
        consoleSpy.mockRestore();
    });
});
