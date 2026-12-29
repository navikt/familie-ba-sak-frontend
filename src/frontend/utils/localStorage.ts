import type { Filter } from '@sider/Oppgavebenk/filter';

export const LocalStorageKeyFactory = {
    oppgavefilter: (field: Filter) => `nav.barnetrygd.oppgavefilter.${field}` as const,
    oppgavesortering: () => 'nav.barnetrygd.oppgavetabell.sortering' as const,
};

export type LocalStorageKey = ReturnType<(typeof LocalStorageKeyFactory)[keyof typeof LocalStorageKeyFactory]>;

export interface LocalStorage {
    get: (key: LocalStorageKey) => string | null;
    set: (key: LocalStorageKey, value: string) => void;
    remove: (key: LocalStorageKey) => void;
}

export const LocalStorage: LocalStorage = {
    get: key => localStorage.getItem(key),
    set: (key, value) => localStorage.setItem(key, value),
    remove: key => localStorage.removeItem(key),
};
