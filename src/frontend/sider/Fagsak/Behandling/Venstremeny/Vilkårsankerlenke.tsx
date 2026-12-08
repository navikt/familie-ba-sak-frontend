import { useBehandling } from '@hooks/useBehandling';
import { useFagsakId } from '@hooks/useFagsakId';
import classNames from 'classnames';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { erSidenAktiv, sider } from '../Sider/sider';

interface Props {
    anker: string;
    className: string;
    /** Legges på når behandlingen ikke har kommet til vilkårsvurderingen, og lenken bare er tekst. */
    inaktivClassName: string;
    children: ReactNode;
}

/** Lenke fra venstremenyen til en person eller et vilkår i vilkårsvurderingen. */
export function Vilkårsankerlenke({ anker, className, inaktivClassName, children }: Props) {
    const fagsakId = useFagsakId();
    const behandling = useBehandling();

    if (!erSidenAktiv(sider.VILKÅRSVURDERING, behandling)) {
        return <span className={classNames(className, inaktivClassName)}>{children}</span>;
    }

    return (
        <Link
            to={`/fagsak/${fagsakId}/${behandling.behandlingId}/${sider.VILKÅRSVURDERING.href}#${anker}`}
            className={className}
            draggable={false}
        >
            {children}
        </Link>
    );
}
