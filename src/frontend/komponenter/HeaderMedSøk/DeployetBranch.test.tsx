import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { lagQueryClient } from '@testutils/queryClient';
import { type PropsWithChildren, useState } from 'react';
import { describe, expect, test, vi } from 'vitest';

import { DeployetBranch } from './DeployetBranch';

const { erPreprodMock, hentFrontendVersjonsinfoMock, hentBackendVersjonsinfoMock } = vi.hoisted(() => ({
    erPreprodMock: vi.fn(),
    hentFrontendVersjonsinfoMock: vi.fn(),
    hentBackendVersjonsinfoMock: vi.fn(),
}));

vi.mock('@utils/miljø', () => ({ erPreprod: erPreprodMock }));

vi.mock('@api/hentVersjonsinfo', () => ({
    hentFrontendVersjonsinfo: hentFrontendVersjonsinfoMock,
    hentBackendVersjonsinfo: hentBackendVersjonsinfoMock,
}));

function Wrapper({ children }: PropsWithChildren) {
    const [queryClient] = useState(lagQueryClient);
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('DeployetBranch', () => {
    test('viser ingenting utenfor preprod', () => {
        // Arrange
        erPreprodMock.mockReturnValue(false);

        // Act
        const { container } = render(<DeployetBranch />, { wrapper: Wrapper });

        // Assert
        expect(container).toBeEmptyDOMElement();
        expect(hentFrontendVersjonsinfoMock).not.toHaveBeenCalled();
        expect(hentBackendVersjonsinfoMock).not.toHaveBeenCalled();
    });

    test('viser deployet branch for frontend og backend i preprod', async () => {
        // Arrange
        erPreprodMock.mockReturnValue(true);
        hentFrontendVersjonsinfoMock.mockResolvedValue({ branch: 'min-frontend-branch', versjon: 'fe:1' });
        hentBackendVersjonsinfoMock.mockResolvedValue({ branch: 'min-backend-branch', versjon: 'be:1' });

        // Act
        render(<DeployetBranch />, { wrapper: Wrapper });

        // Assert
        expect(await screen.findByText('Frontend: min-frontend-branch')).toBeInTheDocument();
        expect(await screen.findByText('Backend: min-backend-branch')).toBeInTheDocument();
    });

    test('viser ingenting mens versjonsinfo hentes', () => {
        // Arrange
        erPreprodMock.mockReturnValue(true);
        hentFrontendVersjonsinfoMock.mockReturnValue(new Promise(() => {}));
        hentBackendVersjonsinfoMock.mockReturnValue(new Promise(() => {}));

        // Act
        const { container } = render(<DeployetBranch />, { wrapper: Wrapper });

        // Assert
        expect(container).toBeEmptyDOMElement();
    });

    test('viser ukjent når henting av versjonsinfo feiler', async () => {
        // Arrange
        erPreprodMock.mockReturnValue(true);
        hentFrontendVersjonsinfoMock.mockResolvedValue({ branch: 'min-frontend-branch', versjon: 'fe:1' });
        hentBackendVersjonsinfoMock.mockRejectedValue(new Error('Backend er nede'));

        // Act
        render(<DeployetBranch />, { wrapper: Wrapper });

        // Assert
        expect(await screen.findByText('Frontend: min-frontend-branch')).toBeInTheDocument();
        expect(await screen.findByText('Backend: ukjent')).toBeInTheDocument();
    });
});
