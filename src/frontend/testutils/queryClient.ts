import { QueryClient } from '@tanstack/react-query';

import { registrerQueryClientLyttere } from '../queryClient';

export function lagQueryClient() {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: 0,
                gcTime: Number.POSITIVE_INFINITY,
            },
            mutations: {
                retry: 0,
                gcTime: Number.POSITIVE_INFINITY,
            },
        },
    });

    registrerQueryClientLyttere(queryClient);

    return queryClient;
}
