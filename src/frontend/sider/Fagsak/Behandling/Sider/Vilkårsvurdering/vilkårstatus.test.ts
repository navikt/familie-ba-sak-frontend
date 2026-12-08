import { describe, expect, test } from 'vitest';

import { samleVilkårstatuser, Vilkårstatus } from './vilkårstatus';

describe('samleVilkårstatuser', () => {
    test('skal være ikke vurdert så lenge et vilkår ikke er vurdert, også når et annet ikke er oppfylt', () => {
        const status = samleVilkårstatuser([Vilkårstatus.IKKE_OPPFYLT, Vilkårstatus.IKKE_VURDERT]);

        expect(status).toBe(Vilkårstatus.IKKE_VURDERT);
    });

    test('skal være ikke oppfylt når alle vilkår er vurdert og minst ett ikke er oppfylt', () => {
        const status = samleVilkårstatuser([
            Vilkårstatus.OPPFYLT,
            Vilkårstatus.DELVIS_OPPFYLT,
            Vilkårstatus.IKKE_OPPFYLT,
        ]);

        expect(status).toBe(Vilkårstatus.IKKE_OPPFYLT);
    });

    test('skal være delvis oppfylt når minst ett vilkår er delvis oppfylt og ingen er ikke oppfylt', () => {
        const status = samleVilkårstatuser([Vilkårstatus.OPPFYLT, Vilkårstatus.DELVIS_OPPFYLT]);

        expect(status).toBe(Vilkårstatus.DELVIS_OPPFYLT);
    });

    test('skal være oppfylt når alle vilkår er oppfylt', () => {
        const status = samleVilkårstatuser([Vilkårstatus.OPPFYLT, Vilkårstatus.OPPFYLT]);

        expect(status).toBe(Vilkårstatus.OPPFYLT);
    });
});
