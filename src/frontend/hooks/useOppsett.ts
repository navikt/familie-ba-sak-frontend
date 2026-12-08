import { Konsept, useKonseptContext } from '@context/KonseptContext';

/**
 * Alt som skiller UI-konseptene. Komponentene spør etter egenskapen de trenger, aldri etter konseptet.
 *
 * Filer som bare finnes for konsept 2 og 3: Stegvelger/, Personmeny/, Oppgavemeny/, Personkort, Vilkårskort,
 * Kortramme, KompaktRegisteropplysning, KompaktVisningContext, Historikktidslinje, Dokumenter,
 * Behandlingshandlinger, Stegtittel og filene som heter *NyttOppsett.
 */
interface Oppsett {
    /**
     * Konsept 2 og 3. Brukes i mains filer der en verdi eller en del av treet er annerledes:
     * - oppsettet: BehandlingOppsett (personlinjen med handlinger, stegene øverst), Personlinje(ramme);
     * - stegene: luft og tittel (useStegpadding og Stegtittel i Stegtittel.tsx);
     * - høyremenyen: bredde, behandlingskort, faner, Dokumenter-fanen og historikk som tidslinje;
     * - vilkårsvurderingen: bredde, personkort (KompaktVisningContext for registeropplysningene), vilkårskort,
     *   vilkårstabellen, periodefeltet og skjemarammen. Institusjon og enslig mindreårig får også vilkårskortene.
     */
    erNyttOppsett: boolean;
    /** Venstremenyen på vilkårsvurderingen i konsept 2 og 3. Dagens løsning har stegene i venstremenyen på alle sider. */
    venstremeny: 'personer' | 'oppgaver' | undefined;
    /** Varselet om at behandlingen er satt på vent: på hvert steg, eller én gang øverst i behandlingen */
    påVentVarsel: 'steg' | 'topp';
    /** Om høyremenyen har knappen som skjuler den */
    kanSkjuleHøyremeny: boolean;
    /** Ikonet i «Vurdert av» i vilkårstabellen: klokke, eller tannhjul/person for automatisk/manuell vurdering */
    vurdertAvIkon: 'klokke' | 'tannhjulEllerPerson';
}

const oppsett: Record<Konsept, Oppsett> = {
    [Konsept.DAGENS]: {
        erNyttOppsett: false,
        venstremeny: undefined,
        påVentVarsel: 'steg',
        kanSkjuleHøyremeny: true,
        vurdertAvIkon: 'tannhjulEllerPerson',
    },
    [Konsept.KONSEPT_2]: {
        erNyttOppsett: true,
        venstremeny: 'personer',
        påVentVarsel: 'steg',
        kanSkjuleHøyremeny: false,
        vurdertAvIkon: 'klokke',
    },
    [Konsept.KONSEPT_3]: {
        erNyttOppsett: true,
        venstremeny: 'oppgaver',
        påVentVarsel: 'topp',
        kanSkjuleHøyremeny: true,
        vurdertAvIkon: 'tannhjulEllerPerson',
    },
};

export function useOppsett(): Oppsett {
    return oppsett[useKonseptContext()];
}
