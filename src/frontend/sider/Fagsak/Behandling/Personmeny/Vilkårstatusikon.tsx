import {
    CheckmarkCircleFillIcon,
    CheckmarkCircleIcon,
    CircleIcon,
    XMarkOctagonFillIcon,
    XMarkOctagonIcon,
} from '@navikt/aksel-icons';

import { Vilkårstatus, vilkårstatusVisningsnavn } from '@sider/Fagsak/Behandling/Sider/Vilkårsvurdering/vilkårstatus';
import Styles from './Personmeny.module.css';

interface Props {
    status: Vilkårstatus;
    variant: 'person' | 'vilkår';
}

const fargeklasse: Record<Vilkårstatus, string> = {
    [Vilkårstatus.IKKE_VURDERT]: Styles.ikonIkkeVurdert,
    [Vilkårstatus.OPPFYLT]: Styles.ikonOppfylt,
    [Vilkårstatus.DELVIS_OPPFYLT]: Styles.ikonIkkeEllerDelvisOppfylt,
    [Vilkårstatus.IKKE_OPPFYLT]: Styles.ikonIkkeEllerDelvisOppfylt,
};

/** Oppfylt og ikke oppfylt vises med omriss for vilkår og fylt ikon for personens samlede status. */
export function Vilkårstatusikon({ status, variant }: Props) {
    const erPerson = variant === 'person';
    const ikonProps = { title: vilkårstatusVisningsnavn[status], className: fargeklasse[status], fontSize: '1rem' };

    switch (status) {
        case Vilkårstatus.OPPFYLT:
            return erPerson ? <CheckmarkCircleFillIcon {...ikonProps} /> : <CheckmarkCircleIcon {...ikonProps} />;
        case Vilkårstatus.IKKE_OPPFYLT:
            return erPerson ? <XMarkOctagonFillIcon {...ikonProps} /> : <XMarkOctagonIcon {...ikonProps} />;
        case Vilkårstatus.DELVIS_OPPFYLT:
        case Vilkårstatus.IKKE_VURDERT:
            return <CircleIcon {...ikonProps} />;
    }
}
