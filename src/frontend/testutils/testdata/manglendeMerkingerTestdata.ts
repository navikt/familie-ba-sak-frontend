import type { ManglendeFinnmarkSvalbardMerking, ManglendeMerkinger } from '@typer/ManglendeFinnmarkSvalbardMerking';

export function lagManglendeFinnmarkSvalbardMerking(
    manglendeFinnmarkSvalbardMerking?: Partial<ManglendeFinnmarkSvalbardMerking>
): ManglendeFinnmarkSvalbardMerking {
    return {
        ident: '12345678910',
        manglendeFinnmarkSvalbardMerkingPerioder: [{ fom: '2025-10-01', tom: '2025-12-31' }],
        ...manglendeFinnmarkSvalbardMerking,
    };
}

export function lagManglendeMerkinger(manglendeMerkinger?: Partial<ManglendeMerkinger>): ManglendeMerkinger {
    return {
        manglendeSvalbardmerking: [],
        manglendeFinnmarkmerking: null,
        ...manglendeMerkinger,
    };
}

export * as ManglendeMerkingerTestdata from './manglendeMerkingerTestdata';
