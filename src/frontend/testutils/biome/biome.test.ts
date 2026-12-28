import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

interface BiomeRapport {
    diagnostics: {
        category: string;
        location: { start: { line: number } };
    }[];
}

const prosjektrot = resolve(import.meta.dirname, '../../../..');
let mappe: string;

beforeAll(() => {
    mappe = mkdtempSync(join(tmpdir(), 'biome-regler-'));
});

afterAll(() => {
    if (mappe) {
        rmSync(mappe, { recursive: true, force: true });
    }
});

function finnFeillinjer(regel: string, linjer: string[]) {
    const konfigurasjon = join(mappe, `${regel}.json`);
    const testfil = join(mappe, `${regel}.test.ts`);
    writeFileSync(konfigurasjon, JSON.stringify({ plugins: [join(prosjektrot, `biome/${regel}.grit`)] }));
    writeFileSync(testfil, linjer.join('\n'));

    const resultat = spawnSync(
        process.execPath,
        [
            join(prosjektrot, 'node_modules/@biomejs/biome/bin/biome'),
            'lint',
            testfil,
            '--config-path',
            konfigurasjon,
            '--reporter=json',
            '--max-diagnostics=100',
        ],
        { encoding: 'utf8', timeout: 10_000 }
    );

    expect(resultat.error).toBeUndefined();

    let rapport: BiomeRapport;
    try {
        rapport = JSON.parse(resultat.stdout);
    } catch {
        throw new Error(
            `Biome ga ikke en JSON-rapport (status ${resultat.status}):\n${resultat.stderr}${resultat.stdout}`
        );
    }
    return rapport.diagnostics
        .filter(diagnose => diagnose.category === 'plugin')
        .map(diagnose => diagnose.location.start.line)
        .toSorted((a, b) => a - b);
}

function linjenumre(antall: number) {
    return Array.from({ length: antall }, (_, indeks) => indeks + 1);
}

describe('ingenDirekteGlobalTilordning', () => {
    test('skal avvise globale mutasjoner', () => {
        const linjer = [
            "URL.createObjectURL = () => 'leaked';",
            "URL['createObjectURL'] = () => 'leaked';",
            "window['ResizeObserver'] = class {};",
            'window.ResizeObserver = class {};',
            "globalThis['ResizeObserver'] = class {};",
            "HTMLElement.prototype['focus'] = () => {};",
            'Object.assign(window, { leakedFlag: true });',
            'Object.assign(window, { leakedFlag: true }, { anotherFlag: true });',
            "Object.assign(URL, { createObjectURL: () => 'leaked' });",
            'Object.assign(HTMLElement.prototype, { leakedFlag: true });',
            "Object.defineProperty(URL, 'createObjectURL', { value: () => 'leaked' });",
            "Object.defineProperty(window['document'], 'leakedFlag', { value: true });",
            'Object.defineProperties(window, { leakedFlag: { value: true } });',
            "Reflect.set(globalThis, 'leakedFlag', true);",
            "Reflect.defineProperty(window, 'leakedFlag', { value: true });",
            "Reflect.deleteProperty(window, 'leakedFlag');",
            'delete window.leakedFlag;',
            "delete globalThis['leakedFlag'];",
            "process.env.NODE_ENV = 'leaked';",
            "process.env['TZ'] = 'UTC';",
            'delete process.env.TZ;',
            'process.env = {};',
            'delete process.env;',
            'console.error = () => {};',
            "window.location.href = 'http://leaked';",
            "location.hash = '#leaked';",
            "history.scrollRestoration = 'manual';",
            'localStorage.getItem = () => null;',
            'Object.assign(sessionStorage, { setItem: () => {} });',
        ];

        expect(finnFeillinjer('ingenDirekteGlobalTilordning', linjer)).toEqual(linjenumre(linjer.length));
    });

    test('skal tillate lokale mutasjoner og Vitest-mocker', () => {
        const linjer = [
            "import { vi } from 'vitest';",
            'const lokal = { verdi: 0 };',
            'lokal.verdi = 1;',
            'Object.assign(lokal, { verdi: 2 });',
            "Object.defineProperty(lokal, 'verdi', { value: 3 });",
            'const windowConfig = {};',
            'Object.assign(windowConfig, { verdi: 1 });',
            "Object.defineProperty(windowConfig, 'verdi', { value: 2 });",
            'delete lokal.verdi;',
            "Reflect.set(lokal, 'verdi', 3);",
            "Reflect.get(globalThis, 'verdi');",
            "vi.stubEnv('TZ', 'UTC');",
            "vi.stubGlobal('ResizeObserver', class {});",
            "vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');",
        ];

        expect(finnFeillinjer('ingenDirekteGlobalTilordning', linjer)).toEqual([]);
    });
});

describe('mockerIBeforeEach', () => {
    test('skal avvise spioner, stubber og falske timere i modulen, describe og beforeAll', () => {
        const linjer = [
            "vi.spyOn(window, 'alert');",
            "vi.stubGlobal('X', 1);",
            "vi.stubEnv('TZ', 'UTC');",
            "beforeAll(() => { vi.spyOn(console, 'error'); });",
            "describe('a', () => { vi.spyOn(console, 'error'); });",
            "describe('a', () => { beforeAll(() => { vi.stubGlobal('X', 1); }); });",
            "describe.each([1])('a %s', () => { vi.stubEnv('TZ', 'UTC'); });",
            "describe('a', () => { const spion = vi.spyOn(console, 'error'); });",
            "beforeAll(() => { const spion = vi.spyOn(console, 'error'); });",
            "afterAll(() => { vi.spyOn(console, 'error'); });",
            "describe.skip('a', () => { vi.spyOn(console, 'error'); });",
            "describe('a', () => { afterAll(() => { vi.spyOn(console, 'error'); }); });",
            "describe('a', () => { const hjelpere = { spion: vi.spyOn(console, 'error') }; });",
            'vi.useFakeTimers();',
            "beforeAll(() => { vi.setSystemTime(new Date('2025-01-01')); });",
            "describe('a', () => { vi.useFakeTimers({ toFake: ['Date'] }); });",
            "afterEach(() => { vi.stubGlobal('X', 1); });",
            "describe('a', () => { afterEach(() => { vi.spyOn(console, 'error'); }); });",
        ];

        expect(finnFeillinjer('mockerIBeforeEach', linjer)).toEqual(linjenumre(linjer.length));
    });

    test('skal tillate spioner, stubber og falske timere i beforeEach, tester og hjelpefunksjoner', () => {
        const linjer = [
            "beforeEach(() => { vi.spyOn(console, 'error'); });",
            "test('a', () => { vi.stubEnv('TZ', 'UTC'); });",
            "it('a', () => { vi.spyOn(console, 'error'); });",
            "test.each([1])('a %s', () => { vi.spyOn(console, 'error'); });",
            "describe('a', () => { test.skip('b', () => { vi.spyOn(console, 'error'); }); });",
            "describe('a', () => { it.only('b', () => { vi.spyOn(console, 'error'); }); });",
            "describe('a', () => { test.for([1])('b %s', () => { vi.spyOn(console, 'error'); }); });",
            "describe('a', () => { it.each([1])('b %s', () => { vi.spyOn(console, 'error'); }); });",
            "describe.each([1])('a %s', () => { test('b', () => { vi.spyOn(console, 'error'); }); });",
            "describe('a', () => { const item = () => vi.spyOn(console, 'error'); });",
            "describe('a', () => { const hjelpere = { lagSpion: () => vi.spyOn(console, 'error') }; });",
            "describe('a', () => { const hjelpere = { lagSpion() { return vi.spyOn(console, 'error'); } }; });",
            "describe('a', () => { class Hjelper { lag() { return vi.spyOn(console, 'error'); } } });",
            "describe('a', () => { beforeEach(() => { vi.spyOn(console, 'error'); }); });",
            "describe('a', () => { test('b', () => { vi.spyOn(console, 'error'); }); });",
            "export function mockAlert() { return vi.spyOn(window, 'alert'); }",
            "export const mockConfirm = () => vi.spyOn(window, 'confirm');",
            "describe('a', () => { const lagSpion = () => vi.spyOn(window, 'alert'); });",
            "describe('a', () => { function lagSpion() { return vi.spyOn(window, 'alert'); } });",
            "beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2025-01-01')); });",
            "test('a', () => { vi.useFakeTimers(); });",
            'vi.fn();',
        ];

        expect(finnFeillinjer('mockerIBeforeEach', linjer)).toEqual([]);
    });
});

describe('ingenGjenopprettingIAfterEach', () => {
    test('skal avvise gjenoppretting av mocker, stubber og timere i afterEach', () => {
        const linjer = [
            'afterEach(() => { vi.restoreAllMocks(); });',
            'afterEach(() => { vi.resetAllMocks(); });',
            'afterEach(() => { vi.useRealTimers(); });',
            'afterEach(() => { vi.unstubAllGlobals(); });',
            'afterEach(() => { vi.unstubAllEnvs(); });',
            "describe('a', () => { afterEach(() => { vi.restoreAllMocks(); }); });",
            'afterEach(vi.restoreAllMocks);',
            'afterEach(() => { spy.mockRestore(); });',
            'afterEach(() => { vi.mocked(fn).mockReset(); });',
        ];

        expect(finnFeillinjer('ingenGjenopprettingIAfterEach', linjer)).toEqual(linjenumre(linjer.length));
    });

    test('skal tillate gjenoppretting utenfor afterEach og andre kall i afterEach', () => {
        const linjer = [
            'beforeEach(() => { vi.resetAllMocks(); });',
            "test('a', () => { vi.useRealTimers(); });",
            'afterAll(() => { vi.restoreAllMocks(); });',
            'afterEach(() => { vi.clearAllMocks(); });',
            'afterEach(() => { spy.mockClear(); });',
            "test('a', () => { spy.mockRestore(); });",
        ];

        expect(finnFeillinjer('ingenGjenopprettingIAfterEach', linjer)).toEqual([]);
    });
});
