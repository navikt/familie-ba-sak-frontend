import { setDefaultOptions } from 'date-fns';
import { nb } from 'date-fns/locale';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';

import '@testing-library/jest-dom/vitest';

import { server } from '@testutils/mocks/node';

beforeAll(() => {
    server.listen({ onUnhandledFrame: 'error' });
});

beforeEach(() => {
    setDefaultOptions({ locale: nb });
});

afterEach(() => {
    vi.useRealTimers();
    server.resetHandlers();
});

afterAll(() => {
    server.close();
});
