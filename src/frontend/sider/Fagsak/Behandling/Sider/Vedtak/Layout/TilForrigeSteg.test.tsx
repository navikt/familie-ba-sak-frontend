import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { TilForrigeSteg } from './TilForrigeSteg';

const { useBehandlingIdMock, useFagsakIdMock, useNavigateMock } = vi.hoisted(() => ({
    useBehandlingIdMock: vi.fn(),
    useFagsakIdMock: vi.fn(),
    useNavigateMock: vi.fn(),
}));

vi.mock('@hooks/useBehandlingId', () => ({ useBehandlingId: useBehandlingIdMock }));
vi.mock('@hooks/useFagsakId', () => ({ useFagsakId: useFagsakIdMock }));
vi.mock('react-router', () => ({ useNavigate: () => useNavigateMock }));

beforeEach(() => {
    vi.clearAllMocks();
    useFagsakIdMock.mockReturnValue(FAGSAK_ID);
    useBehandlingIdMock.mockReturnValue(BEHANDLING_ID);
});

describe('TilForrigeSteg', () => {
    test('skal rendre knapp med tekst "Forrige steg"', () => {
        // Act
        render(<TilForrigeSteg />);

        // Assert
        expect(screen.getByRole('button', { name: 'Forrige steg' })).toBeInTheDocument();
    });

    test('skal navigere til simulering-siden for fagsak og behandling når knappen klikkes', async () => {
        // Arrange
        render(<TilForrigeSteg />);

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Forrige steg' }));

        // Assert
        expect(useNavigateMock).toHaveBeenCalledWith(`/fagsak/${FAGSAK_ID}/${BEHANDLING_ID}/simulering`);
    });
});
