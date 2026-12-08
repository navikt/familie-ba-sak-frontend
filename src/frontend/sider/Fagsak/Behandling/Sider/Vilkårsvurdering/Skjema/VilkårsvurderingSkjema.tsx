import { useFagsak } from '@hooks/useFagsak';
import { useOppsett } from '@hooks/useOppsett';
import { FagsakType } from '@typer/fagsak';

import { VilkårsvurderingSkjemaEnsligMindreårig } from './VilkårsvurderingSkjemaEnsligMindreårig';
import { VilkårsvurderingSkjemaInstitusjon } from './VilkårsvurderingSkjemaInstitusjon';
import { VilkårsvurderingSkjemaNormal } from './VilkårsvurderingSkjemaNormal';
import { VilkårsvurderingSkjemaNyttOppsett } from './VilkårsvurderingSkjemaNyttOppsett';

export function VilkårsvurderingSkjema() {
    const fagsak = useFagsak();
    const { erNyttOppsett } = useOppsett();

    const samhandlerOrgnr = fagsak.institusjon?.orgNummer;

    // Institusjon og enslig mindreårig beholder dagens skjema, men i konsept 2 og 3 tegnes vilkårene som vilkårskort
    // (GeneriskVilkår), og personmenyen vises
    if (fagsak.fagsakType === FagsakType.NORMAL || fagsak.fagsakType === FagsakType.SKJERMET_BARN) {
        return erNyttOppsett ? <VilkårsvurderingSkjemaNyttOppsett /> : <VilkårsvurderingSkjemaNormal />;
    }

    if (fagsak.fagsakType === FagsakType.INSTITUSJON && samhandlerOrgnr) {
        return <VilkårsvurderingSkjemaInstitusjon />;
    }

    if (fagsak.fagsakType === FagsakType.BARN_ENSLIG_MINDREÅRIG) {
        return <VilkårsvurderingSkjemaEnsligMindreårig />;
    }

    return null;
}
