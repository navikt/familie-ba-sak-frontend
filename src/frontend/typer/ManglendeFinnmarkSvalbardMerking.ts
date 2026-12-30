export interface ManglendeFinnmarkSvalbardMerking {
    ident: string;
    manglendeFinnmarkSvalbardMerkingPerioder: ManglendeFinnmarkSvalbardMerkingPeriode[];
}

export interface ManglendeFinnmarkSvalbardMerkingPeriode {
    fom?: string;
    tom?: string;
}

export interface ManglendeMerkinger {
    manglendeSvalbardmerking: ManglendeFinnmarkSvalbardMerking[];
    manglendeFinnmarkmerking: ManglendeFinnmarkSvalbardMerking | null;
}
